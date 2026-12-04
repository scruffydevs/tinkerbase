// Three made-up children for the website demo. Nothing here is a real person.
import { rulesReader } from "./extract.ts";
import { ingest } from "./ingest.ts";
import { deriveProfile, type ChildProfile } from "./profile.ts";
import { MemoryStore } from "./store.ts";

export type DemoChild = { id: string; name: string; age: number; color: string; profile: ChildProfile; notes: string[]; places: string[]; people: string[] };

export const DEMO_CHILDREN: DemoChild[] = [
  {
    id: "aarav", name: "Aarav", age: 11, color: "bg-sun",
    profile: { preferredName: "Aarav", ageBand: "10 to 12", school: "Example Public School", city: "Bengaluru", parentName: "Sunita (parent)", language: "English and Kannada", likes: ["cricket stats"], learningStyle: "pictures and diagrams", pace: "slow and steady", safety: ["very loud noises"] },
    notes: ["I love music."],
    places: ["Bengaluru", "Example Public School"], people: ["Aarav", "Sunita"],
  },
  {
    id: "meera", name: "Meera", age: 13, color: "bg-own",
    profile: { preferredName: "Meera", ageBand: "12 to 14", school: "Example Girls' School", city: "Pune", parentName: "Anil (parent)", language: "English and Marathi", likes: ["space"], goals: ["a robot that explores"], learningStyle: "step by step examples" },
    notes: ["I'm good at coding. I find wiring really confusing."],
    places: ["Pune", "Example Girls' School"], people: ["Meera", "Anil"],
  },
  {
    id: "kabir", name: "Kabir", age: 10, color: "bg-pink",
    profile: { preferredName: "Kabir", ageBand: "10 to 12", school: "Example Convent School", city: "Chennai", parentName: "Priya (parent)", language: "English and Tamil", likes: ["magic tricks"], dislikes: ["reading long instructions"], learningStyle: "short steps" },
    notes: ["I love colours."],
    places: ["Chennai", "Example Convent School"], people: ["Kabir", "Priya"],
  },
];

/** Fixed time for the starting data, so nothing reads the clock while a page is being rendered. */
export const SEED_TIME = new Date("2026-12-01T09:00:00Z");
export const seedClock = () => SEED_TIME;

/** A store with the three example children already set up. */
export function seedStore(now: () => Date = seedClock): MemoryStore {
  const store = new MemoryStore(undefined, now);
  for (const c of DEMO_CHILDREN) {
    deriveProfile(store, c.id, c.profile);
    for (const note of c.notes) ingest(store, c.id, rulesReader(note), { speaker: "parent", actor: "parent note", sourceTable: "parent_note" });
  }
  return store;
}
