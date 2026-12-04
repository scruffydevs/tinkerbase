// The context a mentor is given. Not just "what matches" but what matches AND is trusted, current and has proved useful.
// The ranking adapts to each child and their parents (ported from Memora):
//   score = match x trust x recency x use x feedback
//   match     how well the memory fits the question
//   trust     the memory's confidence: higher when a parent confirmed it or it was mentioned again
//   recency   events and observations fade with age; facts, preferences and routines do not
//   use       memories that keep being used rise slightly
//   feedback  "helpful" and "confirmed" lift a memory, "unhelpful" lowers it; "wrong" removes it
import type { Hit, MemoryStore } from "./store.ts";
import { tokens } from "./text.ts";

const HALF_LIFE_DAYS: Record<string, number> = { event: 30, observation: 45 };
/** How to help this child is always worth having, whatever was asked. */
export const ESSENTIAL = ["learning_style", "safety", "pace", "likes"];
const DAY = 864e5;
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

export type ContextMemory = {
  id: number; text: string; kind: string; predicate: string; tier: number; confidence: number;
  useCount: number; score: number | null; why: string[]; layer: "file" | "memory";
};

/** One memory's score and the reasons for it, in plain words. */
export function adaptiveScore(row: Hit, { maxRank, words, now }: { maxRank: number; words: string[]; now: number }) {
  const why: string[] = [];
  const hit = words.filter((w) => tokens(row.text).includes(w));
  const match = words.length ? (maxRank > 0 ? clamp(row.score / maxRank, 0.15, 1) : 0.5) : 0.5;
  if (hit.length) why.push(`matches ${hit.slice(0, 4).join(", ")}`);

  const fb = row.feedback;
  const trust = row.confidence;
  if (fb.confirmed > 0) why.push("confirmed by a parent");
  else if (trust >= 0.95) why.push("well supported");
  else if (trust < 0.6) why.push("low trust");

  const age = Math.max(0, (now - new Date(row.validFrom).getTime()) / DAY);
  const hl = HALF_LIFE_DAYS[row.kind];
  const recency = hl ? Math.max(0.25, 0.5 ** (age / hl)) : 1;
  if (hl) why.push(age < 2 ? "from today" : `${Math.round(age)} days old, fades with age`);

  const used = row.useCount;
  const use = 1 + 0.05 * Math.min(used, 6);
  if (used) why.push(`used ${used} time${used === 1 ? "" : "s"}`);

  const up = fb.helpful + 2 * fb.confirmed;
  const down = fb.unhelpful;
  const feedback = clamp(1 + 0.15 * up - 0.3 * down, 0.3, 1.6);
  if (down) why.push(`marked unhelpful ${down} time${down === 1 ? "" : "s"}`);
  if (fb.helpful > 0) why.push(`marked helpful ${fb.helpful} time${fb.helpful === 1 ? "" : "s"}`);

  return { score: Math.round(match * trust * recency * use * feedback * 10000) / 10000, why };
}

export type Context = {
  now: string; query: string; words: string[]; matched: number;
  memories: ContextMemory[]; essentials: ContextMemory[]; budgetChars: number; dropped: number;
};

/** The memories to hand a mentor for this question. `forModel` leaves out Tier 0 (never sent to a model). */
export function buildContext(
  store: MemoryStore,
  childId: string,
  { query = "", now = store.now(), limit = 8, forModel = true, budgetChars = 1800, essentials = 4 }: {
    query?: string; now?: Date; limit?: number; forModel?: boolean; budgetChars?: number; essentials?: number;
  } = {},
): Context {
  const at = new Date(now).getTime();
  const words = tokens(query);
  const rows = words.length ? store.search(childId, { query, limit: 40, forModel }) : [];
  const maxRank = Math.max(0, ...rows.map((r) => r.score));

  const ranked = rows
    .map((r) => ({ r, ...adaptiveScore(r, { maxRank, words, now: at }) }))
    .sort((a, b) => b.score - a.score || b.r.confidence - a.r.confidence);

  const memories: ContextMemory[] = [];
  let used = 0;
  let dropped = 0;
  for (const x of ranked) {
    if (memories.length >= limit || (memories.length && used + x.r.text.length > budgetChars)) {
      dropped++;
      continue;
    }
    used += x.r.text.length;
    memories.push({ id: x.r.id, text: x.r.text, kind: x.r.kind, predicate: x.r.predicate, tier: x.r.tier, confidence: x.r.confidence, useCount: x.r.useCount, score: x.score, why: x.why, layer: x.r.layer });
  }

  const have = new Set(memories.map((m) => m.id));
  const base = store.search(childId, { query: "", limit: 80, forModel }).filter((r) => ESSENTIAL.includes(r.predicate) && !have.has(r.id));
  const essential: ContextMemory[] = base
    .sort((a, b) => b.confidence - a.confidence)
    .slice(0, essentials)
    .map((r) => ({ id: r.id, text: r.text, kind: r.kind, predicate: r.predicate, tier: r.tier, confidence: r.confidence, useCount: r.useCount, score: null, why: ["always included"], layer: r.layer }));

  return { now: new Date(at).toISOString(), query, words, matched: rows.length, memories, essentials: essential, budgetChars, dropped };
}
