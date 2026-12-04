"use client";

import { useMemo, useState, useSyncExternalStore, type FormEvent } from "react";
import { DEMO_CHILDREN, seedClock, seedStore } from "@/lib/memory/demo";
import { MemoryStore, buildPrompt, demoReply, rulesReader, ingest, type ContextMemory, type IngestItem } from "@/lib/memory";
import { Reveal } from "./Reveal";

// Interactive demo of the personal memory agent. Example children only; everything stays in this browser (localStorage).
// The mentor's replies come from fixed rules that really use the memories. No AI model is connected.

const KEY = "tinkerbase.memory.v1";
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

function subscribe(cb: () => void) {
  listeners.add(cb);
  window.addEventListener("storage", cb);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", cb);
  };
}
function snapshot() {
  try {
    return localStorage.getItem(KEY) ?? "";
  } catch {
    return "";
  }
}
// While rendering, the store uses a fixed clock (Next.js does not allow reading the time during a prerender). Anything that
// changes memory runs in a click handler, where the real clock is used.
const loadStore = (raw: string, now?: () => Date) => {
  if (!raw) return seedStore(now);
  try {
    return MemoryStore.from(JSON.parse(raw), now);
  } catch {
    return seedStore(now);
  }
};
function mutate(fn: (s: MemoryStore) => void) {
  const s = loadStore(snapshot(), () => new Date());
  fn(s);
  try {
    localStorage.setItem(KEY, JSON.stringify(s.toJSON()));
  } catch {
    /* storage blocked: the demo still works for this view */
  }
  emit();
}
function reset() {
  try {
    localStorage.removeItem(KEY);
  } catch {
    /* ignore */
  }
  emit();
}

const SAY = ["I love music", "I find wiring really confusing", "I want to build a robot", "I learn best with pictures", "I don't like reading long instructions"];
const ASK = ["What should I build next?", "I'm stuck, my wiring isn't working"];

const kindLabel: Record<string, string> = { fact: "fact", preference: "preference", routine: "routine", observation: "noticed", event: "happened" };

function sourceLabel(speaker: string, layer: string) {
  if (layer === "file") return "From the parent's file";
  if (speaker === "child") return "Said by the child, confirmed";
  return "Parent's note";
}

const itemText: Record<IngestItem["action"], string> = {
  added: "Remembered",
  candidate: "Waiting for a parent",
  reinforced: "Already knew, now more sure",
  known: "Already known",
  conflict: "Different from what we know: a parent decides",
  duplicate: "Already waiting",
  rejected_before: "A parent said no to this before",
};

export function MemoryDemo() {
  const raw = useSyncExternalStore(subscribe, snapshot, () => "");
  const store = useMemo(() => loadStore(raw, seedClock), [raw]);

  const [childId, setChildId] = useState(DEMO_CHILDREN[0].id);
  const child = DEMO_CHILDREN.find((c) => c.id === childId) ?? DEMO_CHILDREN[0];

  const [say, setSay] = useState("");
  const [ask, setAsk] = useState("");
  const [noticed, setNoticed] = useState<{ said: string; items: IngestItem[] } | null>(null);
  const [answer, setAnswer] = useState<{ q: string; text: string; used: ContextMemory[]; for: string } | null>(null);

  const candidates = store.candidates(childId);
  const active = store.search(childId, { status: "active", limit: 100 });
  const privateCount = active.filter((m) => m.tier === 0).length;
  const visible = active.filter((m) => m.tier !== 0);
  const file = visible.filter((m) => m.layer === "file");
  const learned = visible.filter((m) => m.layer === "memory");

  function pickChild(id: string) {
    setChildId(id);
    setNoticed(null);
    setAnswer(null);
  }

  function onSay(text: string) {
    const t = text.trim();
    if (!t) return;
    let items: IngestItem[] = [];
    mutate((s) => {
      items = ingest(s, childId, rulesReader(t), { speaker: "child", actor: "mentor reader" }).items;
    });
    setNoticed({ said: t, items });
    setSay("");
  }

  function onAsk(text: string) {
    const t = text.trim();
    if (!t) return;
    let result: ReturnType<typeof demoReply> | null = null;
    mutate((s) => {
      result = demoReply(s, childId, t);
    });
    const r = result as ReturnType<typeof demoReply> | null;
    if (r) setAnswer({ q: t, text: r.text, used: r.used, for: child.name });
    setAsk("");
  }

  const prompt = useMemo(
    () => buildPrompt(store, childId, answer?.q ?? "What should I build next?", { people: child.people, places: child.places }),
    [store, childId, child, answer],
  );

  return (
    <section id="memory" className="dots border-b-[2.5px] border-ink bg-sun-tint">
      <div className="mx-auto max-w-6xl px-5 py-24">
        <Reveal className="max-w-3xl">
          <span className="sticker bg-white">&#128161; Personal memory</span>
          <h2 className="mt-5 text-4xl font-extrabold leading-[1.05] sm:text-6xl">
            A mentor that remembers <span className="marker [--marker:var(--color-pink)]">your child</span>
          </h2>
          <p className="mt-5 text-lg leading-relaxed text-muted sm:text-xl">
            Every child gets their own memory: how they like to learn, what they love, where they get stuck. The mentor learns from
            what they say, and <strong>a parent confirms</strong> before anything is used. Try it with three example children.
          </p>
        </Reveal>

        <ol className="mt-10 grid gap-3 sm:grid-cols-4">
          {[
            ["1", "Child chats", "The mentor notices what they like and find hard."],
            ["2", "Parent confirms", "Nothing a child says is used until a parent says yes."],
            ["3", "Mentor adapts", "Help changes to fit that child: pictures, small steps, their interests."],
            ["4", "Kept private", "Names and school are masked, and some details never go to an AI."],
          ].map(([n, t, d]) => (
            <li key={n} className="card flex gap-3 bg-white p-4">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-[2.5px] border-ink bg-sun font-display font-extrabold">{n}</span>
              <span>
                <span className="block font-display font-extrabold">{t}</span>
                <span className="text-sm text-muted">{d}</span>
              </span>
            </li>
          ))}
        </ol>

        <div className="mt-10 flex flex-wrap items-center gap-3" role="tablist" aria-label="Example children">
          {DEMO_CHILDREN.map((c) => (
            <button
              key={c.id}
              type="button"
              role="tab"
              aria-selected={c.id === childId}
              onClick={() => pickChild(c.id)}
              className={`flex items-center gap-2.5 rounded-full border-[2.5px] border-ink py-1.5 pl-1.5 pr-4 font-display font-bold transition-all ${
                c.id === childId ? "translate-x-[2px] translate-y-[2px] bg-white shadow-[1px_1px_0_var(--color-ink)]" : "bg-paper shadow-[3px_3px_0_var(--color-ink)] hover:bg-white"
              }`}
            >
              <span className={`flex h-9 w-9 items-center justify-center rounded-full border-2 border-ink ${c.color}`}>{c.name[0]}</span>
              {c.name}, {c.age}
            </button>
          ))}
          <button type="button" onClick={reset} className="ml-auto text-sm font-semibold text-muted underline hover:text-ink">
            Reset all
          </button>
        </div>
        <p className="mt-2 text-xs text-muted">Example children, made up. Everything you type stays in your browser.</p>

        <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_1fr]">
          {/* Left: talk as the child, ask the mentor */}
          <div className="flex flex-col gap-5">
            <div className="card bg-white p-5">
              <h3 className="text-xl font-extrabold">Say something as {child.name}</h3>
              <p className="mt-1 text-sm text-muted">The mentor notices what they like, want and find hard.</p>
              <form
                className="mt-3 flex gap-2"
                onSubmit={(e: FormEvent) => {
                  e.preventDefault();
                  onSay(say);
                }}
              >
                <label htmlFor="mem-say" className="sr-only">
                  What {child.name} says
                </label>
                <input
                  id="mem-say"
                  value={say}
                  onChange={(e) => setSay(e.target.value)}
                  maxLength={160}
                  placeholder={`${child.name} says…`}
                  className="min-w-0 flex-1 rounded-full border-[2.5px] border-ink bg-paper px-4 py-2.5 focus:bg-sun-tint focus:outline-none"
                />
                <button type="submit" disabled={!say.trim()} className="btn btn-primary !px-4 !py-2.5 !text-base">
                  Say it
                </button>
              </form>
              <div className="mt-3 flex flex-wrap gap-2">
                {SAY.map((s) => (
                  <button key={s} type="button" onClick={() => onSay(s)} className="rounded-full border-2 border-ink bg-paper px-3 py-1 text-sm font-semibold hover:bg-sun">
                    {s}
                  </button>
                ))}
              </div>
              {noticed && (
                <div className="fade-up mt-4 rounded-xl border-2 border-ink bg-volt-tint p-3 text-sm" aria-live="polite" key={noticed.said + noticed.items.length}>
                  <p className="font-semibold">&ldquo;{noticed.said}&rdquo;</p>
                  {noticed.items.length === 0 ? (
                    <p className="mt-1 text-muted">Nothing worth remembering in that. Try &ldquo;I love&hellip;&rdquo; or &ldquo;I want to build&hellip;&rdquo;.</p>
                  ) : (
                    <ul className="mt-1 space-y-1">
                      {noticed.items.map((i, n) => (
                        <li key={n}>
                          <span className="font-display font-extrabold">{i.text}</span>
                          <span className="text-muted"> &middot; {itemText[i.action]}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )}
            </div>

            <div className="card bg-white p-5">
              <h3 className="text-xl font-extrabold">Ask the mentor</h3>
              <p className="mt-1 text-sm text-muted">Same question, different child, different help.</p>
              <form
                className="mt-3 flex gap-2"
                onSubmit={(e: FormEvent) => {
                  e.preventDefault();
                  onAsk(ask);
                }}
              >
                <label htmlFor="mem-ask" className="sr-only">
                  Ask the mentor
                </label>
                <input
                  id="mem-ask"
                  value={ask}
                  onChange={(e) => setAsk(e.target.value)}
                  maxLength={160}
                  placeholder="Ask the mentor…"
                  className="min-w-0 flex-1 rounded-full border-[2.5px] border-ink bg-paper px-4 py-2.5 focus:bg-sun-tint focus:outline-none"
                />
                <button type="submit" disabled={!ask.trim()} className="btn btn-sun !px-4 !py-2.5 !text-base">
                  Ask
                </button>
              </form>
              <div className="mt-3 flex flex-wrap gap-2">
                {ASK.map((s) => (
                  <button key={s} type="button" onClick={() => onAsk(s)} className="rounded-full border-2 border-ink bg-paper px-3 py-1 text-sm font-semibold hover:bg-sun">
                    {s}
                  </button>
                ))}
              </div>

              {answer && (
                <div key={answer.q + answer.text} className="fade-up mt-4 space-y-3" aria-live="polite">
                  <p className="ml-auto w-fit max-w-[90%] rounded-2xl rounded-br-sm border-2 border-ink bg-sun px-4 py-2 text-[0.95rem]">{answer.q}</p>
                  <div>
                    <p className="mb-1 text-[11px] font-extrabold uppercase tracking-wider text-own">Mentor, for {answer.for}</p>
                    <p className="w-fit max-w-[95%] rounded-2xl rounded-bl-sm border-2 border-ink bg-volt-tint px-4 py-2.5 text-[0.95rem] leading-snug">{answer.text}</p>
                  </div>
                  <div>
                    <p className="text-xs font-bold text-muted">Memories it used</p>
                    <ul className="mt-1 flex flex-wrap gap-1.5">
                      {answer.used.length === 0 && <li className="text-xs text-muted">None yet. Teach it something first.</li>}
                      {answer.used.map((m) => (
                        <li key={m.id} className="rounded-full border-2 border-ink bg-own-tint px-2.5 py-0.5 text-xs font-semibold">
                          {m.text}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}
            </div>

            <details className="card bg-ink p-5 text-white [&_summary::-webkit-details-marker]:hidden">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-3 font-display text-lg font-extrabold">
                &#128274; What an AI model would see
                <span aria-hidden className="text-sun">+</span>
              </summary>
              <p className="mt-3 text-sm text-white/75">
                Names and places are masked, and private details are left out completely. Only confirmed memories are included.
              </p>
              <pre className="mt-3 max-h-60 overflow-auto whitespace-pre-wrap rounded-xl bg-white/10 p-3 font-mono text-xs leading-relaxed">
                {prompt.system}
                {"\n\nChild asks: "}
                {prompt.user}
              </pre>
              <p className="mt-2 font-mono text-[11px] text-white/60">
                {prompt.notesUsed} notes sent &middot; {prompt.masked} masked &middot; {privateCount} private details withheld
              </p>
            </details>
          </div>

          {/* Right: the child's memory, and the parent's controls */}
          <div className="flex flex-col gap-5">
            <div className="card bg-white p-5">
              <h3 className="text-xl font-extrabold">A parent confirms</h3>
              <p className="mt-1 text-sm text-muted">What a child says waits here. Only confirmed memories are used.</p>
              <ul className="mt-3 space-y-2" aria-live="polite">
                {candidates.length === 0 && <li className="rounded-xl border-2 border-dashed border-ink/30 px-3 py-3 text-sm text-muted">Nothing waiting. Say something as the child.</li>}
                {candidates.map((c) => (
                  <li key={c.id} className="fade-up rounded-xl border-2 border-ink bg-sun-tint p-3">
                    <p className="font-display font-extrabold">{c.text}</p>
                    {c.conflictText && <p className="mt-0.5 text-xs font-semibold text-ship">Different from: &ldquo;{c.conflictText}&rdquo;</p>}
                    <div className="mt-2 flex gap-2">
                      <button type="button" onClick={() => mutate((s) => s.confirm(c.id, "parent"))} className="btn btn-primary !px-3 !py-1.5 !text-sm">
                        &#10003; Yes, remember
                      </button>
                      <button type="button" onClick={() => mutate((s) => s.reject(c.id, "parent"))} className="btn btn-white !px-3 !py-1.5 !text-sm">
                        Not right
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            </div>

            <div className="card bg-white p-5">
              <div className="flex items-baseline justify-between gap-2">
                <h3 className="text-xl font-extrabold">What the mentor knows about {child.name}</h3>
                <span className="font-mono text-xs text-muted">{visible.length} memories</span>
              </div>

              {([
                ["Learned from chats and notes", learned],
                ["From the parent's file", file],
              ] as const).map(([title, rows]) => (
                <div key={title} className="mt-4">
                  <p className="text-xs font-extrabold uppercase tracking-wider text-muted">{title}</p>
                  <ul className="mt-1.5 space-y-2">
                    {rows.length === 0 && <li className="text-sm text-muted">Nothing yet.</li>}
                    {rows.map((m) => (
                      <li key={m.id} className="rounded-xl border-2 border-ink bg-paper px-3 py-2">
                        <div className="flex items-start justify-between gap-2">
                          <p className="font-semibold leading-snug">{m.text}</p>
                          <span className="shrink-0 rounded-full border-2 border-ink bg-white px-2 text-[10px] font-extrabold uppercase">{kindLabel[m.kind]}</span>
                        </div>
                        <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1">
                          <span className="flex items-center gap-1.5 text-[11px] text-muted" title="How sure the mentor is">
                            <span className="h-1.5 w-16 overflow-hidden rounded-full border border-ink bg-white">
                              <span className="block h-full bg-own" style={{ width: `${Math.round(m.confidence * 100)}%` }} />
                            </span>
                            {sourceLabel(m.speaker, m.layer)}
                            {m.useCount > 0 && ` · used ${m.useCount}×`}
                          </span>
                          <span className="ml-auto flex gap-1">
                            <button type="button" aria-label={`Helpful: ${m.text}`} title="Helpful" onClick={() => mutate((s) => s.feedback(m.id, "helpful", "parent"))} className="rounded-md border-2 border-ink bg-white px-1.5 text-xs hover:bg-own-tint">
                              &#128077;
                            </button>
                            <button type="button" aria-label={`Not helpful: ${m.text}`} title="Not helpful" onClick={() => mutate((s) => s.feedback(m.id, "unhelpful", "parent"))} className="rounded-md border-2 border-ink bg-white px-1.5 text-xs hover:bg-ship-tint">
                              &#128078;
                            </button>
                            <button type="button" aria-label={`Forget: ${m.text}`} title="Forget this" onClick={() => mutate((s) => s.feedback(m.id, "wrong", "parent"))} className="rounded-md border-2 border-ink bg-white px-1.5 text-xs font-bold hover:bg-ship hover:text-white">
                              Forget
                            </button>
                          </span>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}

              <p className="mt-4 flex items-center gap-2 rounded-xl border-2 border-dashed border-ink/40 px-3 py-2 text-sm text-muted">
                <span aria-hidden>&#128274;</span>
                {privateCount} private details (name, school, city, parent) are kept in the vault and never shown to an AI.
              </p>
            </div>
          </div>
        </div>

        <p className="mt-6 text-sm text-muted">
          Demo: the mentor reads what a child says with simple rules and answers from what it remembers. No AI model is connected, and
          the real product will ask a parent before saving anything about a child.
        </p>
      </div>
    </section>
  );
}
