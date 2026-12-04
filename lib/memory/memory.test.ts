// Run with: node --test lib/memory/memory.test.ts
import assert from "node:assert/strict";
import test from "node:test";
import { MemoryStore, MemoryError, buildContext, buildPrompt, createGate, decide, demoReply, deriveProfile, ingest, modelReader, rulesReader, inheritTier, layerOf } from "./index.ts";

const CHILD = "c1";
const clock = (start = "2026-12-04T10:00:00Z") => {
  let t = new Date(start).getTime();
  const now = () => new Date(t);
  now.advanceDays = (d: number) => { t += d * 864e5; };
  return now;
};
const fresh = () => { const now = clock(); return { store: new MemoryStore(undefined, now), now }; };
const src = [{ table: "chat" as const, tier: 1 as const }];
const base = { childId: CHILD, kind: "preference" as const, predicate: "likes", createdBy: "test", sources: src };

test("a memory with no source, or a bad kind, is refused", () => {
  const { store } = fresh();
  assert.throws(() => store.add({ ...base, text: "Likes music", sources: [] }), (e: MemoryError) => e.code === "sources_required");
  assert.throws(() => store.add({ ...base, text: "Likes music", kind: "nope" as never }), (e: MemoryError) => e.code === "bad_kind");
  assert.throws(() => store.add({ ...base, text: "x", sources: [{ table: "manual" }] }), (e: MemoryError) => e.code === "reason_required");
});

test("a memory is never looser than its strictest source", () => {
  assert.equal(inheritTier(2, [{ table: "chat", id: null, tier: 1, note: null }, { table: "profile", id: null, tier: 0, note: null }]), 0);
  assert.equal(layerOf([{ table: "profile", id: null, tier: 1, note: null }]), "file");
  assert.equal(layerOf([{ table: "profile", id: null, tier: 1, note: null }, { table: "chat", id: null, tier: 1, note: null }]), "memory");
});

test("rules reader turns a child's words into grounded statements", () => {
  const out = rulesReader("I love music. I don't like reading long instructions. I want to build a robot that avoids walls! I find wiring really confusing.");
  const texts = out.map((c) => c.text);
  assert.ok(texts.includes("Likes music"), texts.join("|"));
  assert.ok(texts.some((t) => /^Dislikes reading long instructions/.test(t)), texts.join("|"));
  assert.ok(texts.some((t) => /^Wants to build robot that avoids walls/i.test(t)), texts.join("|"));
  assert.ok(texts.some((t) => /^Finds wiring hard/.test(t)), texts.join("|"));
  assert.deepEqual(rulesReader("hello there, how are you today?"), []);
});

test("a child's words wait for a parent; a parent's words become memories", () => {
  const { store } = fresh();
  const r = ingest(store, CHILD, rulesReader("I love music."), { speaker: "child" });
  assert.equal(r.candidates, 1);
  assert.equal(store.search(CHILD).length, 0, "candidates are not used");
  assert.equal(store.candidates(CHILD).length, 1);
  const p = ingest(store, CHILD, rulesReader("I love painting."), { speaker: "parent" });
  assert.equal(p.added, 1);
  assert.equal(store.search(CHILD).length, 1);
});

test("a parent confirms or rejects; a rejected idea is not suggested again", () => {
  const { store } = fresh();
  const [cand] = (ingest(store, CHILD, rulesReader("I love cricket."), { speaker: "child" }), store.candidates(CHILD));
  store.confirm(cand.id, "parent");
  assert.equal(store.search(CHILD).length, 1);
  assert.ok(store.get(cand.id)!.confidence >= 0.9);

  ingest(store, CHILD, rulesReader("I love slime."), { speaker: "child" });
  const slime = store.candidates(CHILD)[0];
  store.reject(slime.id, "parent");
  const again = ingest(store, CHILD, rulesReader("I love slime."), { speaker: "child" });
  assert.equal(again.candidates, 0);
  assert.equal(again.items[0].action, "rejected_before");
});

test("likes then dislikes of the same thing is a conflict for the parent to settle", () => {
  const { store } = fresh();
  ingest(store, CHILD, rulesReader("I love tea."), { speaker: "parent" });
  const r = ingest(store, CHILD, rulesReader("I don't like tea."), { speaker: "child" });
  assert.equal(r.items[0].action, "conflict");
  const cand = store.candidates(CHILD)[0];
  assert.equal(cand.conflictText, "Likes tea");
  assert.equal(decide(store, CHILD, { text: "Dislikes tea", kind: "preference", predicate: "dislikes" }).action, "conflict");
});

test("hearing the same thing from a parent again raises trust; from the child it does not", () => {
  const { store } = fresh();
  ingest(store, CHILD, rulesReader("I love music."), { speaker: "parent" });
  const before = store.search(CHILD)[0].confidence;
  const again = ingest(store, CHILD, rulesReader("I love music."), { speaker: "parent" });
  assert.equal(again.reinforced, 1);
  assert.ok(store.search(CHILD)[0].confidence > before);
  const kid = ingest(store, CHILD, rulesReader("I love music."), { speaker: "child" });
  assert.equal(kid.duplicates, 1);
});

test("supersede keeps history; retract forgets the words", () => {
  const { store } = fresh();
  const a = store.add({ ...base, text: "Pace: fast" });
  const b = store.supersede(a.id, { text: "Pace: slow and steady" }, "parent");
  assert.equal(store.get(a.id)!.status, "superseded");
  assert.deepEqual(store.history(b.id).map((m) => m.text), ["Pace: fast", "Pace: slow and steady"]);
  store.retract(b.id, "parent");
  assert.equal(store.get(b.id)!.text, "(forgotten)");
  assert.equal(store.search(CHILD).length, 0);
});

test("the profile becomes the child file; changing it supersedes, removing closes", () => {
  const { store } = fresh();
  deriveProfile(store, CHILD, { preferredName: "Aarav", city: "Bengaluru", likes: ["cricket", "music"], learningStyle: "pictures" });
  const all = store.search(CHILD, { limit: 50 });
  assert.equal(all.every((m) => m.layer === "file"), true);
  assert.equal(all.length, 5);
  const r = deriveProfile(store, CHILD, { preferredName: "Aarav", city: "Mysuru", likes: ["cricket"], learningStyle: "pictures" });
  assert.equal(r.superseded, 1);
  assert.equal(r.closed, 1);
  assert.ok(store.search(CHILD, { limit: 50 }).some((m) => m.text === "Lives in Mysuru"));
  assert.ok(!store.search(CHILD, { limit: 50 }).some((m) => m.text === "Likes music"));
});

test("Tier 0 and candidates never reach a model", () => {
  const { store } = fresh();
  deriveProfile(store, CHILD, { preferredName: "Aarav", school: "Greenfield School", city: "Bengaluru", parentName: "Sunita Rao", likes: ["music"] });
  ingest(store, CHILD, rulesReader("I love secret music."), { speaker: "child" }); // candidate
  const p = buildPrompt(store, CHILD, "what music project can I build", { people: ["Aarav", "Sunita Rao"], places: ["Bengaluru", "Greenfield School"] });
  const text = `${p.system}\n${p.user}`;
  for (const secret of ["Aarav", "Sunita", "Greenfield", "Bengaluru", "secret"]) assert.ok(!text.includes(secret), `${secret} leaked`);
  assert.ok(/Likes music/.test(text));
});

test("the gate masks names, places, emails, phones and dates", () => {
  const g = createGate({ people: ["Aarav Rao"], places: ["Mysuru"] });
  const out = g.mask("Aarav from Mysuru, mail a@b.com, call +91 98765 43210 on 4 Dec 2026");
  assert.ok(!/Aarav|Mysuru|a@b|98765|2026/.test(out), out);
  assert.equal(g.unmask("PERSON_1 lives in PLACE_1"), "Aarav Rao lives in Mysuru");
});

test("a model reader keeps only statements the words support", async () => {
  const fake = async () => JSON.stringify({ memories: [
    { text: "Likes space", kind: "preference", predicate: "likes" },
    { text: "Plays the violin professionally", kind: "fact", predicate: "trait" },
    { text: "Wants to build a rocket", kind: "fact", predicate: "goal" },
  ] });
  const out = await modelReader("I like space and I want to build a rocket", { callModel: fake });
  assert.deepEqual(out.map((c) => c.text), ["Likes space", "Wants to build a rocket"]);
  const bad = async () => "no json here";
  await assert.rejects(() => modelReader("x", { callModel: bad }));
});

test("ranking: unhelpful lowers, confirmed raises, old observations fade, essentials always come", () => {
  const { store, now } = fresh();
  const a = store.add({ ...base, text: "Likes music and drums" });
  const b = store.add({ ...base, text: "Likes music videos" });
  store.feedback(a.id, "unhelpful", "parent");
  store.feedback(a.id, "unhelpful", "parent");
  store.feedback(b.id, "confirmed", "parent");
  store.add({ ...base, kind: "preference", predicate: "learning_style", text: "Learns best with pictures" });
  const ctx = buildContext(store, CHILD, { query: "music" });
  assert.equal(ctx.memories[0].id, b.id);
  assert.ok(ctx.essentials.some((m) => m.predicate === "learning_style"));

  const obs = store.add({ ...base, kind: "observation", predicate: "struggle", text: "Finds wiring hard" });
  const fresh1 = buildContext(store, CHILD, { query: "wiring" }).memories.find((m) => m.id === obs.id)!.score!;
  now.advanceDays(90);
  const old = buildContext(store, CHILD, { query: "wiring" }).memories.find((m) => m.id === obs.id)!.score!;
  assert.ok(old < fresh1, `${old} < ${fresh1}`);
});

test("two children get different help from the same question", () => {
  const { store } = fresh();
  deriveProfile(store, "a", { likes: ["music"], learningStyle: "pictures" });
  deriveProfile(store, "b", { likes: ["magic potions"], learningStyle: "short steps" });
  const ra = demoReply(store, "a", "What should I build next?");
  const rb = demoReply(store, "b", "What should I build next?");
  assert.equal(ra.project?.id, "alarm");
  assert.equal(rb.project?.id, "chemistry");
  assert.ok(/blueprint/.test(ra.text));
  assert.ok(/small step/.test(rb.text));
  assert.ok(ra.used.length > 0 && store.get(ra.used[0].id)!.useCount === 1);
});

test("state survives a JSON round trip", () => {
  const { store } = fresh();
  ingest(store, CHILD, rulesReader("I love music."), { speaker: "parent" });
  const copy = MemoryStore.from(JSON.parse(JSON.stringify(store.toJSON())));
  assert.equal(copy.search(CHILD)[0].text, "Likes music");
  assert.equal(MemoryStore.from(null).state.memories.length, 0);
});
