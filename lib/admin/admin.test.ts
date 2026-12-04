// Run with: node --test lib/admin/admin.test.ts
import assert from "node:assert/strict";
import test from "node:test";
import { MemoryStore } from "../memory/index.ts";
import { buildAdminData, overviewStats, sumParts } from "./data.ts";

const data = buildAdminData();
const child = (id: string) => data.children.find((c) => c.id === id)!;

test("the data is deterministic", () => {
  assert.deepEqual(buildAdminData().children.map((c) => c.log.length), data.children.map((c) => c.log.length));
});

test("a box only ships what the lab does not already have", () => {
  const aarav = child("aarav");
  const lab: Record<string, number> = {};
  for (const b of aarav.boxes.filter((x) => x.state === "delivered")) {
    for (const [part, n] of Object.entries(b.ships)) lab[part] = (lab[part] ?? 0) + (n ?? 0);
  }
  assert.deepEqual(lab, Object.fromEntries(Object.entries(aarav.inventory).filter(([, n]) => (n ?? 0) > 0)));
  // the second box (distance alarm) reuses the board, breadboard and wires from the first
  assert.ok(aarav.boxes[1].reused.nano && aarav.boxes[1].reused.breadboard);
  assert.ok(!aarav.boxes[1].ships.nano);
});

test("a part reported lost is replaced in the next box that needs it", () => {
  const meera = child("meera");
  assert.equal(meera.lost[0].part, "motor");
  assert.ok(meera.boxes[3].replaces.includes("motor"));
  assert.ok((meera.boxes[3].ships.motor ?? 0) >= 1);
});

test("everything a child said first waits for a parent, and memories are never used before confirmation", () => {
  const store = MemoryStore.from(data.memory);
  const waiting = store.candidates("aarav").map((c) => c.text);
  assert.ok(waiting.includes("Likes painting"));
  // a pending conflict: the child says they dislike something the file says they like
  assert.ok(store.candidates("aarav").some((c) => c.conflictText === "Likes cricket stats"));
  assert.ok(!store.search("aarav", { status: "active", limit: 200 }).some((m) => m.text === "Likes painting"));
});

test("the rejected, superseded and pending states all appear", () => {
  const s = overviewStats(data);
  assert.ok(s.memories.rejected >= 1 && s.memories.superseded >= 1 && s.memories.candidate >= 5);
  assert.equal(child("ananya").status, "active");
  assert.equal(child("rohan").status, "trial");
  assert.equal(child("zoya").status, "paused");
});

test("private details never appear among what a model could see", () => {
  const store = MemoryStore.from(data.memory);
  for (const c of data.children) {
    const forModel = store.search(c.id, { status: "active", limit: 500, forModel: true });
    assert.ok(forModel.every((m) => m.tier !== 0));
    const text = forModel.map((m) => m.text).join(" ");
    for (const secret of [c.school, c.city, c.parentName]) assert.ok(!text.includes(secret), `${secret} reachable for ${c.name}`);
  }
});

test("the activity log is in time order and covers each stage", () => {
  for (const c of data.children) {
    const times = c.log.map((l) => l.at);
    assert.deepEqual([...times].sort(), times);
    const types = new Set(c.log.map((l) => l.type));
    for (const t of ["account", "consent", "chat", "box"]) assert.ok(types.has(t as never), `${c.name} missing ${t}`);
  }
  assert.ok(sumParts(child("aarav").inventory) > 10);
});
