// Reading what was said into memories (the idea behind Mem0, kept inside our own engine, as in Memora):
//   1. read       a reader turns one note into a few short statements, each checked against the words
//   2. reconcile  each statement is compared with what we already know: new, already known, or in conflict
//   3. write      a parent's words become memories; a child's words become candidates for a parent to confirm
import type { Candidate } from "./extract.ts";
import { OPPOSITE, type Source, type Speaker } from "./model.ts";
import type { MemoryStore } from "./store.ts";
import { jaccard, tokens } from "./text.ts";

export type Decision = { action: "add" | "reinforce" | "duplicate" | "rejected_before" | "conflict"; target: { id: number; text: string } | null };

/** Compare one statement with everything already known about the child. */
export function decide(store: MemoryStore, childId: string, cand: Candidate): Decision {
  const rows = store.state.memories.filter((m) => m.childId === childId && ["active", "candidate", "rejected"].includes(m.status));
  const t = tokens(cand.text);
  // "Dislikes tea" next to "Likes tea" has the same content words, so the opposite is checked first.
  const opposite = OPPOSITE[cand.predicate];
  if (opposite) {
    const hit = rows.find((r) => r.status === "active" && r.predicate === opposite && jaccard(t, tokens(r.text)) >= 0.5);
    if (hit) return { action: "conflict", target: hit };
  }
  let same: { r: (typeof rows)[number]; s: number } | null = null;
  for (const r of rows) {
    if (opposite && r.predicate === opposite) continue;
    const s = jaccard(t, tokens(r.text));
    if (s >= 0.75 && (!same || s > same.s)) same = { r, s };
  }
  if (same) {
    const action = same.r.status === "active" ? "reinforce" : same.r.status === "candidate" ? "duplicate" : "rejected_before";
    return { action, target: same.r };
  }
  return { action: "add", target: null };
}

export type IngestItem = { action: "added" | "candidate" | "reinforced" | "known" | "conflict" | "duplicate" | "rejected_before"; text: string; id?: number };
export type IngestResult = { added: number; candidates: number; reinforced: number; duplicates: number; items: IngestItem[] };

/**
 * Write what was decided. `speaker` is who said it: a child's words always wait for a parent;
 * a parent's words become memories straight away.
 */
export function ingest(
  store: MemoryStore,
  childId: string,
  found: Candidate[],
  { speaker = "parent", actor = "mentor reader", sourceTable = "chat", sourceId = null }: { speaker?: Speaker; actor?: string; sourceTable?: Source["table"]; sourceId?: number | null } = {},
): IngestResult {
  const result: IngestResult = { added: 0, candidates: 0, reinforced: 0, duplicates: 0, items: [] };
  const childSaid = speaker === "child";
  const source: Source = { table: sourceTable, id: sourceId, tier: 1, note: childSaid ? "said by the child" : null };

  for (const c of found) {
    const base = { childId, kind: c.kind, predicate: c.predicate, text: c.text, tier: 1, createdBy: actor, sources: [source] };
    const d = decide(store, childId, c);

    if (d.action === "duplicate" || d.action === "rejected_before") {
      result.duplicates++;
      result.items.push({ action: d.action, text: c.text });
      continue;
    }
    if (d.action === "reinforce") {
      if (childSaid) {
        result.duplicates++;
        result.items.push({ action: "known", text: c.text }); // a child repeating a fact adds no trust
      } else if (d.target) {
        store.reinforce(d.target.id, actor, source);
        result.reinforced++;
        result.items.push({ action: "reinforced", text: c.text, id: d.target.id });
      }
      continue;
    }
    if (d.action === "conflict" && d.target) {
      const row = store.addCandidate({ ...base, confidence: childSaid ? 0.4 : 0.6 }, { note: `conflicts with #${d.target.id}`, speaker });
      result.candidates++;
      result.items.push({ action: "conflict", text: c.text, id: row.id });
      continue;
    }
    if (childSaid) {
      const row = store.addCandidate({ ...base, confidence: 0.4 }, { speaker: "child" });
      result.candidates++;
      result.items.push({ action: "candidate", text: c.text, id: row.id });
    } else {
      const row = store.add({ ...base, confidence: 0.75, speaker });
      result.added++;
      result.items.push({ action: "added", text: c.text, id: row.id });
    }
  }
  return result;
}
