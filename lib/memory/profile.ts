// The child file: raw facts a parent entered. The engine turns each field into a short statement so a mentor can use it,
// but it is not something the mentor learned (layer "file"). Ported from Memora's deriveProfile.
import type { Kind } from "./model.ts";
import type { MemoryStore } from "./store.ts";

export type ChildProfile = {
  preferredName?: string;
  ageBand?: string;
  school?: string;
  city?: string;
  parentName?: string;
  language?: string;
  likes?: string[];
  dislikes?: string[];
  goals?: string[];
  learningStyle?: string;
  pace?: string;
  safety?: string[];
};

type Wanted = { predicate: string; kind: Kind; text: string; tier: 0 | 1; single: boolean };

/** Tier 0: identity and where they are. Tier 1: how they learn and what they like (masked before any model sees it). */
export function profileStatements(p: ChildProfile): Wanted[] {
  const out: Wanted[] = [];
  const one = (predicate: string, kind: Kind, text: string | false | undefined, tier: 0 | 1) => {
    if (text && String(text).trim()) out.push({ predicate, kind, text: String(text).trim(), tier, single: true });
  };
  const each = (predicate: string, kind: Kind, tags: string[] | undefined, make: (t: string) => string) => {
    for (const t of tags ?? []) if (String(t).trim()) out.push({ predicate, kind, text: make(String(t).trim()), tier: 1, single: false });
  };
  one("preferred_name", "fact", p.preferredName && `Likes to be called ${p.preferredName}`, 0);
  one("age_band", "fact", p.ageBand && `Age group: ${p.ageBand}`, 1);
  one("school", "fact", p.school && `Goes to ${p.school}`, 0);
  one("city", "fact", p.city && `Lives in ${p.city}`, 0);
  one("parent_contact", "fact", p.parentName && `Parent or guardian: ${p.parentName}`, 0);
  one("language", "fact", p.language && `Speaks ${p.language}`, 1);
  one("learning_style", "preference", p.learningStyle && `Learns best with ${p.learningStyle}`, 1);
  one("pace", "preference", p.pace && `Pace: ${p.pace}`, 1);
  each("likes", "preference", p.likes, (t) => `Likes ${t}`);
  each("dislikes", "preference", p.dislikes, (t) => `Dislikes ${t}`);
  each("goal", "fact", p.goals, (t) => `Wants to build ${t}`);
  each("safety", "observation", p.safety, (t) => `Is nervous about ${t}`);
  return out;
}

const norm = (s: string) => s.trim().toLowerCase().replace(/\s+/g, " ");

/**
 * Compare what the profile says now with the active profile memories, then add, supersede or close the difference.
 * Memories learned from chats are never touched.
 */
export function deriveProfile(store: MemoryStore, childId: string, profile: ChildProfile, actor = "profile rules") {
  const res = { created: 0, superseded: 0, closed: 0, unchanged: 0 };
  const wanted = profileStatements(profile);
  const profileOnly = (m: { sources: { table: string }[] }) => m.sources.length > 0 && m.sources.every((s) => s.table === "profile");
  const current = store.state.memories.filter((m) => m.childId === childId && m.status === "active" && profileOnly(m));
  const source = { table: "profile" as const, id: null, tier: 1 as const, note: null };

  for (const w of wanted) {
    const same = current.filter((m) => m.predicate === w.predicate);
    if (same.some((m) => norm(m.text) === norm(w.text))) { res.unchanged++; continue; }
    const input = { childId, kind: w.kind, predicate: w.predicate, text: w.text, tier: w.tier, confidence: 1, createdBy: actor, sources: [{ ...source, tier: w.tier }] };
    if (w.single && same[0]) {
      store.supersede(same[0].id, { text: w.text }, actor);
      res.superseded++;
    } else {
      store.add({ ...input, speaker: "parent" });
      res.created++;
    }
  }
  // Tags a parent removed from the profile are closed, not erased.
  for (const m of current) {
    if (!wanted.some((w) => w.predicate === m.predicate && norm(w.text) === norm(m.text)) && !wanted.some((w) => w.single && w.predicate === m.predicate)) {
      if (store.close(m.id, actor, "removed from the child file")) res.closed++;
    }
  }
  return res;
}
