// Synthetic data for the admin dashboard. Every child, parent, school and message here is made up.
// The memories are produced by the real memory engine (lib/memory) from the scripted chats, so confidence scores, review
// states and the activity log are genuine engine output. Inventory and boxes are computed with the same "only ship what's
// new" rule the product is built on.
import { PROJECTS, type PartId } from "../parts.ts";
import {
  MemoryStore, demoReply, deriveProfile, ingest, rulesReader,
  type ChildProfile, type IngestItem, type StoreState,
} from "../memory/index.ts";

export const NOW = new Date("2026-12-04T12:00:00Z");
const DAY = 864e5;
const HOUR = 36e5;

export type Parts = Partial<Record<PartId, number>>;
export type Status = "active" | "trial" | "paused";

export type Box = {
  month: number;
  projectIds: string[];
  ships: Parts;
  reused: Parts;
  replaces: PartId[]; // parts shipped again because one was reported lost or broken
  shippedAt: string;
  deliveredAt: string;
  state: "delivered" | "in_transit" | "planned";
};

export type ChatLine = {
  id: string;
  at: string;
  who: "child" | "mentor" | "parent";
  text: string;
  noticed?: IngestItem[]; // what the memory engine did with this line
  usedMemoryIds?: number[]; // memories the mentor used to answer
  note?: string;
};

export type LogType = "account" | "consent" | "chat" | "memory" | "parent" | "box" | "inventory";
export type LogEntry = { id: string; at: string; type: LogType; title: string; detail?: string; tier?: 0 | 1 | 2 };

export type AdminChild = {
  id: string;
  name: string;
  age: number;
  city: string;
  school: string;
  parentName: string;
  parentEmail: string;
  language: string;
  joinedAt: string;
  status: Status;
  consent: { parentConsent: boolean; at: string; by: string; learningNotes: boolean; emailUpdates: boolean };
  profile: ChildProfile;
  boxes: Box[];
  inventory: Parts; // parts in the child's lab right now
  lost: { part: PartId; at: string; reportedBy: string }[];
  built: string[]; // projects finished
  inProgress: string[]; // projects in the box that is out now
  chats: ChatLine[];
  log: LogEntry[];
  lastActive: string;
};

export type AdminData = { generatedAt: string; children: AdminChild[]; memory: StoreState };

type Step =
  | { day: number; who: "child"; text: string; ask?: boolean }
  | { day: number; who: "review"; reject?: string[] }
  | { day: number; who: "edit"; predicate: string; text: string }; // a parent changes something in the child file

type Spec = {
  id: string; name: string; age: number; city: string; school: string; parentName: string; language: string;
  joined: string; status: Status; path: string[][]; profile: ChildProfile;
  lost?: { afterMonth: number; part: PartId }[];
  script: Step[];
  consent?: { learningNotes: boolean; emailUpdates: boolean };
};

const SPECS: Spec[] = [
  {
    id: "aarav", name: "Aarav", age: 11, city: "Bengaluru", school: "Example Public School", parentName: "Sunita Rao", language: "English and Kannada",
    joined: "2026-07-04", status: "active",
    path: [["traffic"], ["alarm"], ["solar"], ["obstacle"], ["hydraulic"], ["crane"]],
    profile: { preferredName: "Aarav", ageBand: "10 to 12", school: "Example Public School", city: "Bengaluru", parentName: "Sunita Rao", language: "English and Kannada", likes: ["cricket stats"], learningStyle: "pictures and diagrams", pace: "slow and steady", safety: ["very loud noises"] },
    script: [
      { day: 3, who: "child", text: "I love music." },
      { day: 5, who: "child", text: "I find wiring really confusing." },
      { day: 6, who: "review" },
      { day: 19, who: "child", text: "I finished the traffic light." },
      { day: 22, who: "child", text: "I'm stuck, my wiring isn't working", ask: true },
      { day: 35, who: "child", text: "I learn best with pictures." },
      { day: 50, who: "child", text: "I want to build a robot that avoids walls." },
      { day: 52, who: "review" },
      { day: 58, who: "child", text: "What should I build next?", ask: true },
      { day: 80, who: "child", text: "I'm good at coding." },
      { day: 81, who: "review" },
      { day: 100, who: "edit", predicate: "pace", text: "Pace: a bit faster now" },
      { day: 120, who: "child", text: "I don't like cricket stats." },
      { day: 132, who: "child", text: "I love painting." },
    ],
  },
  {
    id: "meera", name: "Meera", age: 13, city: "Pune", school: "Example Girls' School", parentName: "Anil Kulkarni", language: "English and Marathi",
    joined: "2026-08-03", status: "active",
    path: [["traffic"], ["solar", "crane"], ["alarm"], ["obstacle"], ["line"]],
    lost: [{ afterMonth: 2, part: "motor" }],
    profile: { preferredName: "Meera", ageBand: "12 to 14", school: "Example Girls' School", city: "Pune", parentName: "Anil Kulkarni", language: "English and Marathi", likes: ["space"], goals: ["a robot that explores"], learningStyle: "step by step examples" },
    script: [
      { day: 2, who: "child", text: "I'm good at coding." },
      { day: 4, who: "child", text: "I find wiring really confusing." },
      { day: 5, who: "child", text: "I love space." },
      { day: 6, who: "review" },
      { day: 30, who: "child", text: "I want to build a robot that explores." },
      { day: 31, who: "review" },
      { day: 45, who: "child", text: "What should I build next?", ask: true },
      { day: 70, who: "child", text: "I finished the solar fan." },
      { day: 95, who: "child", text: "I get confused by the motor driver." },
      { day: 96, who: "review" },
      { day: 98, who: "child", text: "I'm stuck, why does it spin in circles?", ask: true },
      { day: 118, who: "child", text: "I learn best with short videos." },
    ],
  },
  {
    id: "kabir", name: "Kabir", age: 10, city: "Chennai", school: "Example Convent School", parentName: "Priya Natarajan", language: "English and Tamil",
    joined: "2026-09-04", status: "active",
    path: [["chemistry"], ["solar"], ["traffic"], ["alarm"]],
    profile: { preferredName: "Kabir", ageBand: "10 to 12", school: "Example Convent School", city: "Chennai", parentName: "Priya Natarajan", language: "English and Tamil", likes: ["magic tricks"], dislikes: ["reading long instructions"], learningStyle: "short steps" },
    script: [
      { day: 2, who: "child", text: "I love colours." },
      { day: 3, who: "child", text: "I don't like reading long instructions." },
      { day: 4, who: "review" },
      { day: 20, who: "child", text: "I finished the colour-change chemistry." },
      { day: 21, who: "child", text: "What should I build next?", ask: true },
      { day: 40, who: "child", text: "I love magic tricks." },
      { day: 41, who: "review" },
      { day: 60, who: "child", text: "I get confused by the circuit diagram." },
      { day: 75, who: "child", text: "I want to build a car that drives itself." },
    ],
  },
  {
    id: "ananya", name: "Ananya", age: 12, city: "Hyderabad", school: "Example International School", parentName: "Deepa Reddy", language: "English and Telugu",
    joined: "2026-10-04", status: "active",
    path: [["traffic"], ["chemistry"], ["solar"]],
    profile: { preferredName: "Ananya", ageBand: "12 to 14", school: "Example International School", city: "Hyderabad", parentName: "Deepa Reddy", language: "English and Telugu", likes: ["drawing"], learningStyle: "pictures and diagrams" },
    script: [
      { day: 1, who: "child", text: "I love drawing." },
      { day: 2, who: "child", text: "I'm good at maths." },
      { day: 3, who: "review" },
      { day: 20, who: "child", text: "I want to build a robot dog." },
      { day: 30, who: "child", text: "What should I build next?", ask: true },
      { day: 31, who: "review", reject: ["robot dog"] },
    ],
    consent: { learningNotes: true, emailUpdates: false },
  },
  {
    id: "rohan", name: "Rohan", age: 14, city: "Delhi", school: "Example Boys' School", parentName: "Vikram Malhotra", language: "English and Hindi",
    joined: "2026-11-24", status: "trial",
    path: [["alarm"], ["obstacle"]],
    profile: { preferredName: "Rohan", ageBand: "12 to 14", school: "Example Boys' School", city: "Delhi", parentName: "Vikram Malhotra", language: "English and Hindi" },
    script: [
      { day: 1, who: "child", text: "I love cricket." },
      { day: 2, who: "child", text: "I'm good at coding." },
      { day: 3, who: "review" },
      { day: 6, who: "child", text: "What should I build next?", ask: true },
      { day: 8, who: "child", text: "I find soldering hard." },
    ],
  },
  {
    id: "zoya", name: "Zoya", age: 11, city: "Kochi", school: "Example Public School", parentName: "Nasreen Khan", language: "English and Malayalam",
    joined: "2026-08-24", status: "paused",
    path: [["chemistry"], ["hydraulic"], ["crane"], ["line"]],
    profile: { preferredName: "Zoya", ageBand: "10 to 12", school: "Example Public School", city: "Kochi", parentName: "Nasreen Khan", language: "English and Malayalam", likes: ["animals"], pace: "slow and steady" },
    script: [
      { day: 2, who: "child", text: "I love potions." },
      { day: 3, who: "child", text: "I don't like loud noises." },
      { day: 4, who: "review" },
      { day: 25, who: "child", text: "I finished the hydraulic arm." },
      { day: 50, who: "child", text: "I'm good at building things." },
      { day: 51, who: "review" },
      { day: 70, who: "child", text: "I find magnets hard." },
      { day: 88, who: "child", text: "I'm nervous about the electromagnet." },
    ],
    consent: { learningNotes: true, emailUpdates: true },
  },
];

const iso = (ms: number) => new Date(ms).toISOString();

/** Plan the boxes with the product's rule: each box holds only what this month's projects need and the lab doesn't have. */
function planBoxes(spec: Spec, joinedMs: number) {
  const projectById = new Map(PROJECTS.map((p) => [p.id, p]));
  const boxes: Box[] = [];
  const projected: Parts = {}; // lab after every box so far, delivered or not
  const now: Parts = {}; // lab right now
  const lostLog: { part: PartId; at: string; reportedBy: string }[] = [];
  let pendingLoss: PartId[] = [];

  spec.path.forEach((projectIds, i) => {
    const month = i + 1;
    const need: Parts = {};
    for (const pid of projectIds) {
      for (const [part, n] of Object.entries(projectById.get(pid)?.needs ?? {}) as [PartId, number][]) need[part] = Math.max(need[part] ?? 0, n);
    }
    const ships: Parts = {};
    const reused: Parts = {};
    const replaces: PartId[] = [];
    for (const [part, n] of Object.entries(need) as [PartId, number][]) {
      const have = projected[part] ?? 0;
      const ship = Math.max(0, n - have);
      const reuse = Math.min(have, n);
      if (ship) ships[part] = ship;
      if (reuse) reused[part] = reuse;
      if (ship && pendingLoss.includes(part)) replaces.push(part);
      projected[part] = have + ship;
    }
    pendingLoss = pendingLoss.filter((p) => !ships[p]); // stays flagged until the replacement ships

    const shippedMs = joinedMs + i * 30 * DAY + 2 * DAY;
    const deliveredMs = shippedMs + 4 * DAY;
    const state: Box["state"] = deliveredMs <= NOW.getTime() ? "delivered" : shippedMs <= NOW.getTime() ? "in_transit" : "planned";
    boxes.push({ month, projectIds, ships, reused, replaces, shippedAt: iso(shippedMs), deliveredAt: iso(deliveredMs), state });
    if (state === "delivered") for (const [part, n] of Object.entries(ships) as [PartId, number][]) now[part] = (now[part] ?? 0) + n;

    // a part is reported lost or broken after this box: the next box that needs it ships a replacement
    for (const l of spec.lost ?? []) {
      if (l.afterMonth === month && state === "delivered") {
        projected[l.part] = Math.max(0, (projected[l.part] ?? 0) - 1);
        now[l.part] = Math.max(0, (now[l.part] ?? 0) - 1);
        pendingLoss.push(l.part);
        lostLog.push({ part: l.part, at: iso(deliveredMs + 12 * DAY), reportedBy: spec.parentName });
      }
    }
  });
  return { boxes, inventory: now, lost: lostLog };
}

export function buildAdminData(): AdminData {
  let t = NOW.getTime();
  const store = new MemoryStore(undefined, () => new Date(t));
  const children: AdminChild[] = [];

  for (const spec of SPECS) {
    const joinedMs = new Date(`${spec.joined}T09:30:00Z`).getTime();
    t = joinedMs;
    deriveProfile(store, spec.id, spec.profile);

    const chats: ChatLine[] = [];
    let n = 0;
    for (const step of [...spec.script].sort((a, b) => a.day - b.day)) {
      t = joinedMs + step.day * DAY + 16 * HOUR + n * 60e3;
      n++;
      if (step.who === "child") {
        const res = ingest(store, spec.id, rulesReader(step.text), { speaker: "child", actor: "mentor reader", sourceTable: "chat" });
        chats.push({ id: `${spec.id}-c${n}`, at: iso(t), who: "child", text: step.text, noticed: res.items });
        if (step.ask) {
          t += 20e3;
          const reply = demoReply(store, spec.id, step.text);
          chats.push({ id: `${spec.id}-m${n}`, at: iso(t), who: "mentor", text: reply.text, usedMemoryIds: reply.used.map((m) => m.id) });
        }
      } else if (step.who === "edit") {
        const cur = store.search(spec.id, { status: "active", limit: 100 }).find((m) => m.predicate === step.predicate);
        if (cur) store.supersede(cur.id, { text: step.text }, spec.parentName);
      } else {
        // the parent reviews everything waiting, apart from anything they reject
        for (const c of [...store.candidates(spec.id)].reverse()) {
          if (step.reject?.some((r) => c.text.toLowerCase().includes(r.toLowerCase()))) store.reject(c.id, spec.parentName);
          else store.confirm(c.id, spec.parentName);
        }
      }
    }

    const { boxes, inventory, lost } = planBoxes(spec, joinedMs);
    const delivered = boxes.filter((b) => b.state === "delivered");
    const latest = delivered[delivered.length - 1];
    const built = delivered.slice(0, -1).flatMap((b) => b.projectIds);
    const inProgress = latest ? latest.projectIds : [];

    const child: AdminChild = {
      id: spec.id, name: spec.name, age: spec.age, city: spec.city, school: spec.school, parentName: spec.parentName,
      parentEmail: `parent.${spec.id}@example.com`, language: spec.language, joinedAt: iso(joinedMs), status: spec.status,
      consent: { parentConsent: true, at: iso(joinedMs + 5 * 60e3), by: spec.parentName, learningNotes: spec.consent?.learningNotes ?? true, emailUpdates: spec.consent?.emailUpdates ?? true },
      profile: spec.profile, boxes, inventory, lost, built, inProgress, chats, log: [], lastActive: iso(joinedMs),
    };
    children.push(child);
  }

  // The activity log is built last, from everything above, so memory events carry the memory's words.
  const snapshot = store.toJSON();
  const memText = (id: number) => store.get(id)?.text ?? "(unknown)";
  for (const c of children) {
    const log: LogEntry[] = [];
    const add = (e: Omit<LogEntry, "id">) => log.push({ ...e, id: `${c.id}-${log.length}` });
    add({ at: c.joinedAt, type: "account", title: "Parent signed up", detail: `${c.parentName} · ${c.parentEmail}`, tier: 0 });
    add({ at: c.consent.at, type: "consent", title: "Parental consent recorded", detail: `By ${c.consent.by}. Learning notes ${c.consent.learningNotes ? "allowed" : "off"}, email updates ${c.consent.emailUpdates ? "on" : "off"}.` });
    add({ at: c.joinedAt, type: "account", title: "Child file created", detail: "Name, school and city kept private (Tier 0); learning preferences entered by the parent (Tier 1).", tier: 0 });
    for (const b of c.boxes) {
      if (b.state !== "planned") add({ at: b.shippedAt, type: "box", title: `Box ${b.month} shipped`, detail: `${Object.values(b.ships).reduce((s, v) => s + (v ?? 0), 0)} new parts, ${Object.values(b.reused).reduce((s, v) => s + (v ?? 0), 0)} reused from the lab.` });
      if (b.state === "delivered") add({ at: b.deliveredAt, type: "inventory", title: `Box ${b.month} delivered, lab updated`, detail: "Inventory built itself from the box. Nothing typed by the family." });
    }
    for (const l of c.lost) add({ at: l.at, type: "inventory", title: `Part reported lost or broken: ${l.part}`, detail: `Reported by ${l.reportedBy}. The next box that needs it ships a replacement.` });
    for (const line of c.chats) {
      if (line.who === "child") add({ at: line.at, type: "chat", title: `Child said: "${line.text}"`, detail: line.noticed?.length ? line.noticed.map((i) => `${i.text} (${i.action})`).join("; ") : "Nothing worth remembering.", tier: 1 });
      else if (line.who === "mentor") add({ at: line.at, type: "chat", title: "Mentor answered", detail: line.text, tier: 1 });
    }
    for (const e of snapshot.events) {
      const m = store.get(e.memoryId);
      if (!m || m.childId !== c.id || e.action === "created" && m.sources.every((s) => s.table === "profile")) continue;
      const t1 = m.tier as 0 | 1 | 2;
      const text = memText(e.memoryId);
      if (e.action === "proposed") add({ at: e.at, type: "memory", title: "Mentor noticed", detail: `${text} (waiting for a parent)`, tier: t1 });
      else if (e.action === "created") add({ at: e.at, type: "memory", title: "Memory created", detail: text, tier: t1 });
      else if (e.action === "confirmed") add({ at: e.at, type: "parent", title: "Parent confirmed a memory", detail: text, tier: t1 });
      else if (e.action === "rejected") add({ at: e.at, type: "parent", title: "Parent said no", detail: text, tier: t1 });
      else if (e.action === "reinforced") add({ at: e.at, type: "memory", title: "Memory strengthened", detail: text, tier: t1 });
      else if (e.action === "superseded") add({ at: e.at, type: "parent", title: "Parent changed the child file", detail: `Replaced: ${text}`, tier: t1 });
    }
    log.sort((a, b) => (a.at < b.at ? -1 : a.at > b.at ? 1 : 0));
    c.log = log;
    c.lastActive = log[log.length - 1]?.at ?? c.joinedAt;
  }

  return { generatedAt: NOW.toISOString(), children, memory: snapshot };
}

// ---------- numbers shown on the overview ----------

export const sumParts = (p: Parts) => Object.values(p).reduce((s, v) => s + (v ?? 0), 0);

export function overviewStats(data: AdminData) {
  const store = MemoryStore.from(data.memory);
  const mem = store.state.memories;
  const delivered = data.children.flatMap((c) => c.boxes.filter((b) => b.state === "delivered"));
  const shipped = delivered.reduce((s, b) => s + sumParts(b.ships), 0);
  const reused = delivered.reduce((s, b) => s + sumParts(b.reused), 0);
  const byStatus = { active: 0, candidate: 0, superseded: 0, rejected: 0, retracted: 0 };
  const byTier = { 0: 0, 1: 0, 2: 0 };
  for (const m of mem) {
    byStatus[m.status] += 1;
    if (m.status === "active") byTier[m.tier] += 1;
  }
  const active = mem.filter((m) => m.status === "active");
  return {
    children: data.children.length,
    byStatus: {
      active: data.children.filter((c) => c.status === "active").length,
      trial: data.children.filter((c) => c.status === "trial").length,
      paused: data.children.filter((c) => c.status === "paused").length,
    },
    boxesDelivered: delivered.length,
    partsShipped: shipped,
    partsReused: reused,
    reuseRate: shipped + reused ? reused / (shipped + reused) : 0,
    memories: byStatus,
    tiers: byTier,
    avgConfidence: active.length ? active.reduce((s, m) => s + m.confidence, 0) / active.length : 0,
    chatLines: data.children.reduce((s, c) => s + c.chats.length, 0),
    logEntries: data.children.reduce((s, c) => s + c.log.length, 0),
  };
}
