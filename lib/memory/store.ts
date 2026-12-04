// The only code that writes memories. Every change leaves an event. State is plain data, so it can be kept in
// localStorage, a JSON file or a database table later without changing the rest of the engine.
import {
  MemoryError, inheritTier, layerOf, validateMemory,
  type Memory, type MemoryInput, type Source, type Status,
} from "./model.ts";
import { tokens } from "./text.ts";

export type MemoryEvent = { id: number; memoryId: number; action: string; actor: string; detail: string | null; at: string };
export type StoreState = { nextId: number; nextEventId: number; memories: Memory[]; events: MemoryEvent[] };
export type FeedbackSignal = "helpful" | "unhelpful" | "confirmed" | "wrong";

export type SearchOptions = { query?: string; limit?: number; status?: Status | "all"; forModel?: boolean; asOf?: string | Date | null };
export type Hit = Memory & { score: number; layer: "file" | "memory" };

const iso = (d: Date | string | number) => new Date(d).toISOString();

export class MemoryStore {
  state: StoreState;
  now: () => Date;

  constructor(state?: StoreState, now: () => Date = () => new Date()) {
    this.state = state ?? { nextId: 1, nextEventId: 1, memories: [], events: [] };
    this.now = now;
  }

  toJSON(): StoreState {
    return this.state;
  }

  static from(json: unknown, now?: () => Date): MemoryStore {
    const s = json as StoreState | null;
    if (!s || !Array.isArray(s.memories) || !Array.isArray(s.events)) return new MemoryStore(undefined, now);
    return new MemoryStore({ nextId: s.nextId || 1, nextEventId: s.nextEventId || 1, memories: s.memories, events: s.events }, now);
  }

  private event(memoryId: number, action: string, actor: string, detail: string | null = null) {
    this.state.events.push({ id: this.state.nextEventId++, memoryId, action, actor, detail, at: iso(this.now()) });
  }

  get(id: number): Memory | undefined {
    return this.state.memories.find((m) => m.id === id);
  }

  private insert(input: MemoryInput, status: Status, extra: Partial<Memory> = {}): Memory {
    const v = validateMemory(input);
    const tier = inheritTier(v.tier, v.sources);
    const row: Memory = {
      id: this.state.nextId++, childId: v.childId, kind: v.kind, predicate: v.predicate, text: v.text, tier,
      confidence: v.confidence, status, validFrom: v.validFrom ?? iso(this.now()), validTo: null,
      supersedes: v.supersedes, proposedSupersedes: null, createdBy: v.createdBy, speaker: v.speaker, reviewNote: null,
      sources: v.sources, useCount: 0, lastUsedAt: null, feedback: { helpful: 0, unhelpful: 0, confirmed: 0 }, ...extra,
    };
    this.state.memories.push(row);
    this.event(row.id, status === "candidate" ? "proposed" : "created", v.createdBy, v.supersedes ? `replaces #${v.supersedes}` : `${v.kind}/${v.predicate}`);
    return row;
  }

  add(input: MemoryInput): Memory {
    return this.insert(input, "active");
  }

  /** Something a child said waits here for a parent to confirm. It is never used by the mentor until then. */
  addCandidate(input: MemoryInput, opts: { note?: string; speaker?: Memory["speaker"]; supersedes?: number | null } = {}): Memory {
    return this.insert({ ...input, speaker: opts.speaker ?? input.speaker ?? "child" }, "candidate", {
      reviewNote: opts.note ?? null, proposedSupersedes: opts.supersedes ?? null,
    });
  }

  /** Replace a memory by a newer version. The old one is closed, not erased. */
  supersede(oldId: number, changes: { text?: string; tier?: number; confidence?: number }, actor: string): Memory {
    const old = this.get(oldId);
    if (!old || old.status !== "active") throw new MemoryError("not_active");
    old.status = "superseded";
    old.validTo = iso(this.now());
    this.event(old.id, "superseded", actor, "replaced by a newer version");
    return this.insert({
      childId: old.childId, kind: old.kind, predicate: old.predicate, text: changes.text ?? old.text,
      tier: changes.tier ?? old.tier, confidence: changes.confidence ?? old.confidence, createdBy: actor,
      sources: old.sources, supersedes: old.id, speaker: old.speaker,
    }, "active");
  }

  /** The memory is no longer true and nothing replaces it. History stays. */
  close(id: number, actor: string, reason: string): boolean {
    const m = this.get(id);
    if (!m || m.status !== "active") return false;
    m.status = "superseded";
    m.validTo = iso(this.now());
    this.event(id, "closed", actor, reason);
    return true;
  }

  /** "Forget this": removes the words, keeps a bare record that something was forgotten. */
  retract(id: number, actor: string): boolean {
    const m = this.get(id);
    if (!m || m.status === "retracted") return false;
    m.status = "retracted";
    m.validTo = m.validTo ?? iso(this.now());
    m.text = "(forgotten)";
    m.sources = m.sources.map((s) => ({ ...s, note: null }));
    this.event(id, "retracted", actor, null);
    return true;
  }

  /** A parent confirms what the mentor learned. */
  confirm(id: number, actor: string): Memory {
    const m = this.get(id);
    if (!m || m.status !== "candidate") throw new MemoryError("not_candidate");
    const target = m.proposedSupersedes != null ? this.get(m.proposedSupersedes) : undefined;
    if (target && target.status === "active") {
      target.status = "superseded";
      target.validTo = iso(this.now());
      this.event(target.id, "superseded", actor, `replaced by #${m.id}`);
      m.supersedes = target.id;
    }
    m.status = "active";
    m.confidence = Math.max(m.confidence, 0.9);
    m.proposedSupersedes = null;
    m.validFrom = iso(this.now());
    m.feedback.confirmed += 1;
    this.event(id, "confirmed", actor, null);
    return m;
  }

  /** A parent rejects it. It is remembered as rejected so the mentor doesn't suggest it again. */
  reject(id: number, actor: string): Memory {
    const m = this.get(id);
    if (!m || m.status !== "candidate") throw new MemoryError("not_candidate");
    m.status = "rejected";
    this.event(id, "rejected", actor, null);
    return m;
  }

  /** Another note says the same thing again: trust goes up a little. */
  reinforce(id: number, actor: string, source: Source): Memory | undefined {
    const m = this.get(id);
    if (!m || m.status !== "active") return undefined;
    m.confidence = Math.min(0.98, Math.round((m.confidence + (1 - m.confidence) * 0.3) * 100) / 100);
    if (!m.sources.some((s) => s.table === source.table && s.id === source.id)) m.sources.push(source);
    this.event(id, "reinforced", actor, source.table);
    return m;
  }

  feedback(id: number, signal: FeedbackSignal, actor: string): Memory | undefined {
    const m = this.get(id);
    if (!m) return undefined;
    if (signal === "wrong") {
      this.retract(id, actor);
      return m;
    }
    m.feedback[signal] += 1;
    if (signal === "confirmed") m.confidence = Math.max(m.confidence, 0.95);
    this.event(id, `feedback:${signal}`, actor, null);
    return m;
  }

  touchUsed(ids: number[]) {
    for (const id of ids) {
      const m = this.get(id);
      if (m) {
        m.useCount += 1;
        m.lastUsedAt = iso(this.now());
      }
    }
  }

  /** Statements waiting for a parent, newest first. */
  candidates(childId: string): (Memory & { replacesText: string | null; conflictText: string | null })[] {
    return this.state.memories
      .filter((m) => m.childId === childId && m.status === "candidate")
      .sort((a, b) => b.id - a.id)
      .map((m) => {
        const conflictId = /conflicts with #(\d+)/.exec(m.reviewNote || "")?.[1];
        const other = conflictId ? this.get(Number(conflictId)) : undefined;
        return {
          ...m,
          replacesText: m.proposedSupersedes != null ? this.get(m.proposedSupersedes)?.text ?? null : null,
          conflictText: other && other.status !== "retracted" ? other.text : null,
        };
      });
  }

  /** Every version of the same fact, oldest first. */
  history(id: number): Memory[] {
    const out: Memory[] = [];
    let cur = this.get(id);
    while (cur && cur.supersedes != null) cur = this.get(cur.supersedes);
    while (cur) {
      out.push(cur);
      const next: Memory | undefined = this.state.memories.find((m) => m.supersedes === cur!.id);
      cur = next;
    }
    return out;
  }

  /** Keyword search (meaning-based search can replace this later). `forModel` leaves out Tier 0. */
  search(childId: string, opts: SearchOptions = {}): Hit[] {
    const { query = "", limit = 20, status = "active", forModel = false, asOf = null } = opts;
    const words = tokens(query);
    let rows = this.state.memories.filter((m) => m.childId === childId);
    if (asOf) {
      const t = new Date(asOf).getTime();
      rows = rows.filter((m) => m.status !== "retracted" && new Date(m.validFrom).getTime() <= t && (!m.validTo || new Date(m.validTo).getTime() > t));
    } else if (status === "all") rows = rows.filter((m) => m.status !== "retracted");
    else rows = rows.filter((m) => m.status === status);
    if (forModel) rows = rows.filter((m) => m.tier === 1 || m.tier === 2);

    const hits: Hit[] = [];
    for (const m of rows) {
      let score = 0;
      if (words.length) {
        const t = new Set(tokens(m.text));
        const hit = words.filter((w) => t.has(w)).length;
        if (!hit) continue;
        score = hit / Math.sqrt(Math.max(1, t.size));
      }
      hits.push({ ...m, score, layer: layerOf(m.sources) });
    }
    return hits
      .sort((a, b) => b.score - a.score || b.confidence - a.confidence || (a.validFrom < b.validFrom ? 1 : -1))
      .slice(0, Math.min(limit, 200));
  }
}
