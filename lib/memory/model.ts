// What a valid memory is. Everything that writes a memory goes through validateMemory. (Ported from Memora.)
// The "person" here is a child using TinkerBase; the people who confirm what the mentor learned are their parents.

export const KINDS = ["fact", "preference", "routine", "observation", "event"] as const;
export type Kind = (typeof KINDS)[number];

/** Many values per child, so a new value adds to the file instead of replacing it. */
export const PREDICATES = [
  "likes", "dislikes", "interest", "goal", "struggle", "strength", "learning_style", "pace", "built", "safety", "trait",
] as const;
export type Predicate = (typeof PREDICATES)[number];

/** Facts about the child that hold ONE current value: a new value supersedes the old one. Held in the child file. */
export const SINGLE_VALUED = ["preferred_name", "age_band", "school", "city", "parent_contact", "language"] as const;
export type FilePredicate = (typeof SINGLE_VALUED)[number];

export const OPPOSITE: Record<string, string> = { likes: "dislikes", dislikes: "likes", strength: "struggle", struggle: "strength" };

/** Where a memory came from. A memory with no source is refused. */
export type SourceTable = "profile" | "chat" | "build" | "parent_note" | "manual";
export const SOURCE_TABLES: SourceTable[] = ["profile", "chat", "build", "parent_note", "manual"];

/** 0 never leaves the vault, 1 is masked before a model sees it, 2 is sent as written. */
export type Tier = 0 | 1 | 2;

export type Status = "active" | "candidate" | "superseded" | "rejected" | "retracted";
export type Speaker = "parent" | "child" | "system";

export type Source = { table: SourceTable; id: number | null; tier: Tier; note: string | null };

export type Memory = {
  id: number;
  childId: string;
  kind: Kind;
  predicate: string;
  text: string;
  tier: Tier;
  confidence: number;
  status: Status;
  validFrom: string;
  validTo: string | null;
  supersedes: number | null;
  proposedSupersedes: number | null;
  createdBy: string;
  speaker: Speaker;
  reviewNote: string | null;
  sources: Source[];
  useCount: number;
  lastUsedAt: string | null;
  feedback: { helpful: number; unhelpful: number; confirmed: number };
};

export type MemoryInput = {
  childId: string;
  kind: Kind;
  predicate: string;
  text: string;
  tier?: number;
  confidence?: number;
  createdBy: string;
  sources: { table: SourceTable; id?: number | null; tier?: number; note?: string | null }[];
  validFrom?: string;
  supersedes?: number | null;
  speaker?: Speaker;
};

export class MemoryError extends Error {
  code: string;
  constructor(code: string) {
    super(code);
    this.code = code;
  }
}

const asTier = (v: unknown, fallback: Tier = 1): Tier => (v === 0 || v === 1 || v === 2 ? v : fallback);

export function validateMemory(m: MemoryInput) {
  if (!String(m.childId || "").trim()) throw new MemoryError("child_required");
  if (!KINDS.includes(m.kind)) throw new MemoryError("bad_kind");
  const predicate = String(m.predicate || "").trim().toLowerCase();
  if (!/^[a-z][a-z_]{1,39}$/.test(predicate)) throw new MemoryError("bad_predicate");
  const text = String(m.text ?? "").trim();
  if (!text || text.length > 400) throw new MemoryError("bad_text");
  const tier = m.tier == null ? 1 : Number(m.tier);
  if (![0, 1, 2].includes(tier)) throw new MemoryError("bad_tier");
  const confidence = m.confidence == null ? 0.9 : Number(m.confidence);
  if (!(confidence >= 0 && confidence <= 1)) throw new MemoryError("bad_confidence");
  const createdBy = String(m.createdBy || "").trim().slice(0, 120);
  if (!createdBy) throw new MemoryError("created_by_required");

  // Provenance is mandatory.
  const sources: Source[] = (Array.isArray(m.sources) ? m.sources : []).map((s) => {
    if (!SOURCE_TABLES.includes(s.table)) throw new MemoryError("bad_source");
    if (s.table === "manual" && !String(s.note || "").trim()) throw new MemoryError("reason_required");
    return { table: s.table, id: s.id == null ? null : Number(s.id), tier: asTier(s.tier), note: s.note ? String(s.note).slice(0, 300) : null };
  });
  if (!sources.length) throw new MemoryError("sources_required");

  return {
    childId: String(m.childId), kind: m.kind, predicate, text, tier: tier as Tier, confidence, createdBy, sources,
    validFrom: m.validFrom ?? null, supersedes: m.supersedes ?? null, speaker: m.speaker ?? "system",
  };
}

/** A memory is never less strict than its strictest source, so it takes the LOWEST tier number among them. */
export const inheritTier = (requested: Tier, sources: Source[]): Tier =>
  Math.min(requested, ...sources.map((s) => s.tier)) as Tier;

/** Child file (raw data a parent or the system recorded) versus memory (learned from what was said or built). */
export const layerOf = (sources: Source[]): "file" | "memory" =>
  sources.length > 0 && sources.every((s) => s.table === "profile") ? "file" : "memory";
