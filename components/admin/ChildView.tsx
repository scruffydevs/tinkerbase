"use client";

import { useState } from "react";
import { fmtDate, fmtDateTime, pct, plural } from "@/lib/admin/format";
import { sumParts, type AdminChild, type LogType } from "@/lib/admin/data";
import { MemoryStore, type Memory } from "@/lib/memory";
import { PARTS, PROJECTS, type PartId } from "@/lib/parts";
import { PartIcon } from "../PartIcon";
import { AVATAR_COLORS, Avatar, Badge, Bar, Empty, Panel, STATUS_TONE, Stat, TierBadge } from "./ui";
import { WebGraph } from "./WebGraph";

export type Act = (fn: (s: MemoryStore) => void) => void;
export type ChildTab = "file" | "family" | "inventory" | "boxes" | "web" | "memory" | "chats" | "data";

const TABS: [ChildTab, string][] = [
  ["file", "Child file"], ["family", "Family and consent"], ["inventory", "Inventory"], ["boxes", "Boxes"],
  ["web", "Web"], ["memory", "Memory"], ["chats", "Chats"], ["data", "Data and log"],
];

const FIELD_LABEL: Record<string, string> = {
  preferred_name: "Name", age_band: "Age group", school: "School", city: "City", parent_contact: "Parent or guardian", language: "Languages",
  learning_style: "How they learn", pace: "Pace", likes: "Likes", dislikes: "Dislikes", goal: "Wants to build", safety: "Nervous about",
};
const projectName = (id: string) => PROJECTS.find((p) => p.id === id)?.name ?? id;

function sourceLabel(m: Memory): string {
  if (m.sources.every((s) => s.table === "profile")) return "Parent's file";
  if (m.speaker === "child") return m.feedback.confirmed ? "Child's chat, parent confirmed" : "Child's chat";
  return "Parent's note";
}

function PartChips({ parts, tone }: { parts: Partial<Record<PartId, number>>; tone: string }) {
  const entries = Object.entries(parts) as [PartId, number][];
  if (!entries.length) return <span className="text-xs text-muted">none</span>;
  return (
    <span className="flex flex-wrap gap-1.5">
      {entries.map(([id, n]) => (
        <span key={id} className={`inline-flex items-center gap-1 rounded-full border-2 border-ink px-2 py-0.5 text-xs font-semibold ${tone}`}>
          <PartIcon id={id} className="h-3.5 w-3.5" />
          {n > 1 ? `${n} × ` : ""}{PARTS[id].name}
        </span>
      ))}
    </span>
  );
}

/* ------------------------------ tabs ------------------------------ */

function FileTab({ child, store }: { child: AdminChild; store: MemoryStore }) {
  const rows = store.search(child.id, { status: "active", limit: 200 }).filter((m) => m.layer === "file");
  const order = Object.keys(FIELD_LABEL);
  rows.sort((a, b) => order.indexOf(a.predicate) - order.indexOf(b.predicate));
  return (
    <Panel title="Child file" aside="Raw facts the parent entered. Not something the mentor learned.">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[560px] text-left text-sm">
          <thead>
            <tr className="border-b-2 border-ink/10 text-[11px] font-bold uppercase tracking-wider text-muted">
              <th className="py-2 pr-3">Field</th><th className="pr-3">Value</th><th className="pr-3">Privacy</th><th>Since</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((m) => (
              <tr key={m.id} className="border-b border-ink/10">
                <td className="py-2 pr-3 font-semibold">{FIELD_LABEL[m.predicate] ?? m.predicate}</td>
                <td className="pr-3">{m.text.replace(/^(Likes to be called|Age group:|Goes to|Lives in|Parent or guardian:|Speaks|Learns best with|Pace:|Likes|Dislikes|Wants to build|Is nervous about)\s*/i, "")}</td>
                <td className="pr-3"><TierBadge tier={m.tier} /></td>
                <td className="text-xs text-muted">{fmtDate(m.validFrom)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-3 text-xs text-muted">Tier 0 details are kept in the vault. They are never included in anything sent to an AI model.</p>
    </Panel>
  );
}

function FamilyTab({ child }: { child: AdminChild }) {
  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <Panel title="Parent or guardian">
        <dl className="grid grid-cols-[120px_1fr] gap-y-2 text-sm">
          <dt className="text-muted">Name</dt><dd className="font-semibold">{child.parentName}</dd>
          <dt className="text-muted">Email</dt><dd>{child.parentEmail}</dd>
          <dt className="text-muted">Languages</dt><dd>{child.language}</dd>
          <dt className="text-muted">City</dt><dd>{child.city}</dd>
          <dt className="text-muted">Joined</dt><dd>{fmtDate(child.joinedAt)}</dd>
          <dt className="text-muted">Plan</dt><dd><Badge tone={STATUS_TONE[child.status]}>{child.status}</Badge></dd>
        </dl>
        <p className="mt-3"><TierBadge tier={0} /></p>
      </Panel>
      <Panel title="Consent" aside="Recorded when the parent signed up">
        <ul className="space-y-2.5 text-sm">
          {([
            ["Parent or guardian agrees to the mentor learning from chats", child.consent.parentConsent],
            ["Learning notes may be stored", child.consent.learningNotes],
            ["Email updates", child.consent.emailUpdates],
          ] as const).map(([l, on]) => (
            <li key={l} className="flex items-start gap-2.5">
              <span className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border-2 border-ink text-xs font-extrabold ${on ? "bg-own text-white" : "bg-paper"}`}>{on ? "✓" : ""}</span>
              {l}
            </li>
          ))}
        </ul>
        <p className="mt-3 text-xs text-muted">Recorded {fmtDateTime(child.consent.at)} by {child.consent.by}.</p>
      </Panel>
      <Panel title="What the platform may do with this child's data" className="lg:col-span-2">
        <ul className="grid gap-2 text-sm sm:grid-cols-2">
          {[
            "Keep name, school and city private. They are never sent to an AI model.",
            "Mask names and places before any text reaches a model.",
            "Use a memory only after a parent has confirmed it.",
            "Let the parent see, change or forget anything the mentor learned.",
            "Collect details about parents, not children's contact details.",
            "Keep every change in an activity log.",
          ].map((t) => (
            <li key={t} className="flex gap-2"><span className="text-own">&#10003;</span>{t}</li>
          ))}
        </ul>
      </Panel>
    </div>
  );
}

function InventoryTab({ child }: { child: AdminChild }) {
  const entries = (Object.entries(child.inventory) as [PartId, number][]).filter(([, n]) => n > 0);
  const firstBox = (id: PartId) => child.boxes.find((b) => (b.ships[id] ?? 0) > 0 && b.state === "delivered")?.month;
  const buildable = PROJECTS.filter((p) => (Object.entries(p.needs) as [PartId, number][]).every(([id, n]) => (child.inventory[id] ?? 0) >= n));
  const next = child.boxes.find((b) => b.state !== "delivered");
  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Stat label="Parts in the lab" value={sumParts(child.inventory)} />
        <Stat label="Kinds of part" value={entries.length} />
        <Stat label="Projects ready" value={buildable.length} tone="bg-own-tint" />
        <Stat label="Lost or broken" value={child.lost.length} tone={child.lost.length ? "bg-ship-tint" : "bg-white"} />
      </div>
      <Panel title="In the lab now" aside="Built from delivered boxes. Nothing is typed by the family.">
        {entries.length === 0 ? <Empty>No box has arrived yet.</Empty> : (
          <ul className="grid grid-cols-1 gap-3 min-[480px]:grid-cols-2 md:grid-cols-3 xl:grid-cols-4">
            {entries.map(([id, n]) => (
              <li key={id} className="flex items-center gap-3 rounded-xl border-2 border-ink bg-paper px-3 py-2.5">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border-2 border-ink bg-white"><PartIcon id={id} className="h-7 w-7" /></span>
                <span className="min-w-0">
                  <span className="block truncate text-sm font-bold">{PARTS[id].name}</span>
                  <span className="text-xs text-muted">{n} in lab · from box {firstBox(id) ?? "–"}</span>
                </span>
              </li>
            ))}
          </ul>
        )}
      </Panel>
      <div className="grid gap-5 lg:grid-cols-2">
        <Panel title="Ready to build today">
          {buildable.length === 0 ? <Empty>Nothing complete yet.</Empty> : (
            <ul className="flex flex-wrap gap-2">{buildable.map((p) => <li key={p.id}><Badge tone="green">{p.name}</Badge></li>)}</ul>
          )}
        </Panel>
        <Panel title="Lost or broken" aside="Reported by the parent">
          {child.lost.length === 0 ? <Empty>No reports.</Empty> : (
            <ul className="space-y-2 text-sm">
              {child.lost.map((l) => (
                <li key={l.part + l.at}><strong>{PARTS[l.part].name}</strong> · {fmtDate(l.at)} · by {l.reportedBy}<br /><span className="text-xs text-muted">Replaced in the next box that needs it.</span></li>
              ))}
            </ul>
          )}
        </Panel>
      </div>
      {next && (
        <Panel title={`Next box: month ${next.month}`} aside={`${next.state === "in_transit" ? "In transit" : "Planned"} · ships ${fmtDate(next.shippedAt)}`}>
          <p className="text-sm text-muted">For {next.projectIds.map(projectName).join(" and ")}. Only what the lab doesn&apos;t have ships.</p>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <div><p className="mb-1 text-xs font-bold uppercase tracking-wider text-ship">Ships</p><PartChips parts={next.ships} tone="bg-ship-tint" /></div>
            <div><p className="mb-1 text-xs font-bold uppercase tracking-wider text-own">Already in the lab</p><PartChips parts={next.reused} tone="bg-own-tint" /></div>
          </div>
        </Panel>
      )}
    </div>
  );
}

function BoxesTab({ child }: { child: AdminChild }) {
  return (
    <Panel title="Box history" aside="Each box holds only what that month's projects need and the lab didn't have">
      <ol className="space-y-3">
        {child.boxes.map((b) => {
          const s = sumParts(b.ships);
          const r = sumParts(b.reused);
          return (
            <li key={b.month} className="rounded-xl border-2 border-ink bg-paper p-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-display font-extrabold">Month {b.month}: {b.projectIds.map(projectName).join(" + ")}</p>
                <span className="flex items-center gap-2">
                  {b.replaces.length > 0 && <Badge tone="orange">replacement: {b.replaces.map((p) => PARTS[p].name).join(", ")}</Badge>}
                  <Badge tone={b.state === "delivered" ? "green" : b.state === "in_transit" ? "yellow" : "grey"}>{b.state.replace("_", " ")}</Badge>
                </span>
              </div>
              <p className="mt-0.5 text-xs text-muted">Ships {fmtDate(b.shippedAt)}{b.state === "delivered" ? ` · delivered ${fmtDate(b.deliveredAt)}` : ""}</p>
              <div className="mt-2 flex h-3 overflow-hidden rounded-full border-2 border-ink bg-white" aria-label={`${s} shipped, ${r} reused`}>
                <span className="bg-ship" style={{ width: `${(s / Math.max(1, s + r)) * 100}%` }} />
                <span className="bg-own" style={{ width: `${(r / Math.max(1, s + r)) * 100}%` }} />
              </div>
              <div className="mt-2 grid gap-2 sm:grid-cols-2">
                <div><p className="mb-1 text-[11px] font-bold uppercase tracking-wider text-ship">Shipped · {plural(s, "part")}</p><PartChips parts={b.ships} tone="bg-ship-tint" /></div>
                <div><p className="mb-1 text-[11px] font-bold uppercase tracking-wider text-own">Reused · {plural(r, "part")}</p><PartChips parts={b.reused} tone="bg-own-tint" /></div>
              </div>
            </li>
          );
        })}
      </ol>
    </Panel>
  );
}

function MemoryRow({ m, store, act }: { m: Memory; store: MemoryStore; act: Act }) {
  const chain = store.history(m.id);
  const events = store.state.events.filter((e) => chain.some((c) => c.id === e.memoryId));
  return (
    <li className="rounded-xl border-2 border-ink bg-paper">
      <details className="group [&_summary::-webkit-details-marker]:hidden">
        <summary className="flex cursor-pointer list-none flex-wrap items-center gap-x-3 gap-y-1.5 px-3 py-2.5">
          <span className="min-w-0 flex-1 font-semibold leading-snug">{m.text}</span>
          <Badge tone="grey">{m.kind}</Badge>
          <TierBadge tier={m.tier} />
          <span className="flex items-center gap-1.5 text-[11px] text-muted"><Bar value={m.confidence} label={`Trust ${pct(m.confidence)}`} />{pct(m.confidence)}</span>
        </summary>
        <div className="space-y-2 border-t-2 border-ink/10 px-3 py-2.5 text-xs">
          <p className="text-muted">
            <strong className="text-ink">{m.predicate}</strong> · {sourceLabel(m)} · created by {m.createdBy} · since {fmtDate(m.validFrom)}
            {m.useCount > 0 && ` · used ${m.useCount} time${m.useCount === 1 ? "" : "s"}`}
            {(m.feedback.helpful || m.feedback.unhelpful || m.feedback.confirmed) ? ` · feedback: ${m.feedback.confirmed} confirmed, ${m.feedback.helpful} helpful, ${m.feedback.unhelpful} not` : ""}
          </p>
          {chain.length > 1 && <p className="text-muted">Versions: {chain.map((c) => `“${c.text}” (${c.status})`).join(" → ")}</p>}
          <details>
            <summary className="cursor-pointer font-semibold">Event history ({events.length})</summary>
            <ul className="mt-1 space-y-0.5 text-muted">
              {events.map((e) => <li key={e.id}>{fmtDateTime(e.at)} · {e.action} · {e.actor}{e.detail ? ` · ${e.detail}` : ""}</li>)}
            </ul>
          </details>
          {m.status === "active" && (
            <div className="flex flex-wrap gap-1.5 pt-1">
              <button type="button" onClick={() => act((s) => s.feedback(m.id, "helpful", "admin (demo)"))} className="rounded-md border-2 border-ink bg-white px-2 py-0.5 font-bold hover:bg-own-tint">&#128077; Helpful</button>
              <button type="button" onClick={() => act((s) => s.feedback(m.id, "unhelpful", "admin (demo)"))} className="rounded-md border-2 border-ink bg-white px-2 py-0.5 font-bold hover:bg-ship-tint">&#128078; Not helpful</button>
              <button type="button" onClick={() => act((s) => s.feedback(m.id, "wrong", "admin (demo)"))} className="rounded-md border-2 border-ink bg-white px-2 py-0.5 font-bold hover:bg-ship hover:text-white">Forget</button>
            </div>
          )}
        </div>
      </details>
    </li>
  );
}

function MemoryTab({ child, store, act }: { child: AdminChild; store: MemoryStore; act: Act }) {
  const candidates = store.candidates(child.id);
  const active = store.search(child.id, { status: "active", limit: 200 }).filter((m) => m.layer === "memory");
  const old = store.state.memories.filter((m) => m.childId === child.id && ["superseded", "rejected", "retracted"].includes(m.status));
  return (
    <div className="space-y-5">
      <Panel title={`Waiting for a parent (${candidates.length})`} aside="What the child said. Not used by the mentor until confirmed.">
        {candidates.length === 0 ? <Empty>Nothing waiting.</Empty> : (
          <ul className="space-y-2">
            {candidates.map((c) => (
              <li key={c.id} className="rounded-xl border-2 border-ink bg-sun-tint p-3">
                <p className="font-semibold">{c.text}</p>
                <p className="text-xs text-muted">Said by the child · proposed {fmtDateTime(c.validFrom)} · trust {pct(c.confidence)}</p>
                {c.conflictText && <p className="mt-0.5 text-xs font-semibold text-ship">Conflicts with: “{c.conflictText}”. A parent decides.</p>}
                <div className="mt-2 flex gap-2">
                  <button type="button" onClick={() => act((s) => s.confirm(c.id, "admin (demo, for the parent)"))} className="btn btn-primary !px-3 !py-1.5 !text-sm">Confirm (as the parent)</button>
                  <button type="button" onClick={() => act((s) => s.reject(c.id, "admin (demo, for the parent)"))} className="btn btn-white !px-3 !py-1.5 !text-sm">Reject</button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Panel>
      <Panel title={`What the mentor learned (${active.length})`} aside="Click a memory for its sources and history">
        {active.length === 0 ? <Empty>Nothing learned yet.</Empty> : <ul className="space-y-2">{active.map((m) => <MemoryRow key={m.id} m={m} store={store} act={act} />)}</ul>}
      </Panel>
      <Panel title={`Replaced, rejected and forgotten (${old.length})`}>
        {old.length === 0 ? <Empty>None.</Empty> : (
          <ul className="space-y-1.5 text-sm">
            {old.map((m) => (
              <li key={m.id} className="flex flex-wrap items-center gap-2">
                <Badge tone={m.status === "rejected" ? "orange" : "grey"}>{m.status}</Badge>
                <span className={m.status === "retracted" ? "text-muted" : ""}>{m.text}</span>
                <span className="text-xs text-muted">{fmtDate(m.validTo ?? m.validFrom)}</span>
              </li>
            ))}
          </ul>
        )}
      </Panel>
    </div>
  );
}

function ChatsTab({ child, store }: { child: AdminChild; store: MemoryStore }) {
  const label: Record<string, string> = { added: "remembered", candidate: "waiting for a parent", reinforced: "now more sure", known: "already known", conflict: "conflict: parent decides", duplicate: "already waiting", rejected_before: "parent said no before" };
  return (
    <Panel title="Chats with the mentor" aside="What the engine did with each line is shown underneath">
      <ol className="space-y-4">
        {child.chats.map((l) => (
          <li key={l.id} className={`flex flex-col ${l.who === "child" ? "items-end" : "items-start"}`}>
            <p className="mb-0.5 text-[10px] font-bold uppercase tracking-wider text-muted">{l.who === "child" ? child.name : "Mentor"} · {fmtDateTime(l.at)}</p>
            <p className={`max-w-[85%] rounded-2xl border-2 border-ink px-3.5 py-2 text-sm leading-snug ${l.who === "child" ? "rounded-br-sm bg-sun" : "rounded-bl-sm bg-volt-tint"}`}>{l.text}</p>
            {l.noticed && l.noticed.length > 0 && (
              <ul className="mt-1 flex max-w-[85%] flex-wrap justify-end gap-1.5">
                {l.noticed.map((n, i) => <li key={i}><Badge tone={n.action === "candidate" || n.action === "conflict" ? "yellow" : "green"}>{n.text} · {label[n.action]}</Badge></li>)}
              </ul>
            )}
            {l.usedMemoryIds && l.usedMemoryIds.length > 0 && (
              <ul className="mt-1 flex max-w-[85%] flex-wrap gap-1.5">
                <li className="text-[11px] text-muted">used:</li>
                {l.usedMemoryIds.map((id) => <li key={id}><Badge tone="green">{store.get(id)?.text ?? "(forgotten)"}</Badge></li>)}
              </ul>
            )}
          </li>
        ))}
      </ol>
    </Panel>
  );
}

const LOG_TONE: Record<string, "green" | "orange" | "blue" | "yellow" | "grey" | "pink"> = { account: "grey", consent: "green", chat: "blue", memory: "yellow", parent: "pink", box: "orange", inventory: "green" };

function DataTab({ child, store }: { child: AdminChild; store: MemoryStore }) {
  const [filter, setFilter] = useState<LogType | "all">("all");
  const mem = store.state.memories.filter((m) => m.childId === child.id);
  const file = mem.filter((m) => m.status === "active" && m.sources.every((s) => s.table === "profile"));
  const learned = mem.filter((m) => m.status === "active" && !m.sources.every((s) => s.table === "profile"));
  const waiting = mem.filter((m) => m.status === "candidate");
  const childLines = child.chats.filter((c) => c.who === "child").length;
  const mentorLines = child.chats.filter((c) => c.who === "mentor").length;
  const delivered = child.boxes.filter((b) => b.state === "delivered").length;

  const rows: { what: string; from: string; tier: 0 | 1 | 2; ai: string; n: string }[] = [
    { what: "Parent account and consent", from: "Sign-up form", tier: 0, ai: "Never", n: "3 fields" },
    { what: "Child file: name, school, city, family", from: "Parent entered", tier: 0, ai: "Never", n: `${file.filter((m) => m.tier === 0).length} items` },
    { what: "Child file: how they learn, likes, pace", from: "Parent entered", tier: 1, ai: "Masked", n: `${file.filter((m) => m.tier === 1).length} items` },
    { what: "Messages the child typed", from: "Mentor chat", tier: 1, ai: "Masked", n: plural(childLines, "message") },
    { what: "Mentor answers", from: "Generated by rules or a model", tier: 1, ai: "Not applicable", n: plural(mentorLines, "answer") },
    { what: "Learned memories (confirmed)", from: "Chat, confirmed by a parent", tier: 1, ai: "Masked", n: `${learned.length} items` },
    { what: "Memories waiting for a parent", from: "Chat, not yet confirmed", tier: 1, ai: "Never until confirmed", n: `${waiting.length} items` },
    { what: "Boxes and inventory", from: "Shipping and delivery records", tier: 2, ai: "Parts list only", n: `${delivered} boxes · ${sumParts(child.inventory)} parts` },
    { what: "Activity log", from: "Every change the platform makes", tier: 1, ai: "Never", n: `${child.log.length} entries` },
  ];
  const types: (LogType | "all")[] = ["all", "account", "consent", "chat", "memory", "parent", "box", "inventory"];
  const log = [...child.log].filter((l) => filter === "all" || l.type === filter).reverse();

  return (
    <div className="space-y-5">
      <Panel title="Data collected about this child" aside="What is stored, where it comes from, and what an AI can see">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead>
              <tr className="border-b-2 border-ink/10 text-[11px] font-bold uppercase tracking-wider text-muted">
                <th className="py-2 pr-3">Data</th><th className="pr-3">Comes from</th><th className="pr-3">Privacy</th><th className="pr-3">Sent to an AI?</th><th>Amount</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.what} className="border-b border-ink/10">
                  <td className="py-2 pr-3 font-semibold">{r.what}</td>
                  <td className="pr-3 text-muted">{r.from}</td>
                  <td className="pr-3"><TierBadge tier={r.tier} /></td>
                  <td className="pr-3">{r.ai}</td>
                  <td className="tabular-nums">{r.n}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>
      <Panel title={`Activity log (${child.log.length})`} aside="Newest first">
        <div className="mb-3 flex flex-wrap gap-1.5">
          {types.map((t) => (
            <button key={t} type="button" onClick={() => setFilter(t)} className={`rounded-full border-2 border-ink px-3 py-0.5 text-xs font-bold ${filter === t ? "bg-ink text-white" : "bg-white hover:bg-sun-tint"}`}>{t}</button>
          ))}
        </div>
        <ul className="space-y-2">
          {log.map((e) => (
            <li key={e.id} className="flex items-start gap-2.5 text-sm">
              <Badge tone={LOG_TONE[e.type]}>{e.type}</Badge>
              <span className="min-w-0 flex-1">
                <span className="font-semibold">{e.title}</span>
                {e.detail && <span className="block break-words text-xs text-muted">{e.detail}</span>}
              </span>
              {e.tier !== undefined && <TierBadge tier={e.tier} />}
              <span className="shrink-0 text-[11px] text-muted">{fmtDateTime(e.at)}</span>
            </li>
          ))}
        </ul>
      </Panel>
    </div>
  );
}

/* ------------------------------ page ------------------------------ */

function exportChild(child: AdminChild, store: MemoryStore) {
  const out = {
    exportedFor: "admin demo (synthetic data)",
    child: { id: child.id, name: child.name, age: child.age, city: child.city, school: child.school, status: child.status },
    parent: { name: child.parentName, email: child.parentEmail, consent: child.consent },
    profile: child.profile, inventory: child.inventory, lost: child.lost, boxes: child.boxes,
    memories: store.state.memories.filter((m) => m.childId === child.id),
    memoryEvents: store.state.events.filter((e) => store.get(e.memoryId)?.childId === child.id),
    chats: child.chats, activityLog: child.log,
  };
  const url = URL.createObjectURL(new Blob([JSON.stringify(out, null, 2)], { type: "application/json" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = `tinkerbase-${child.id}-data.json`;
  a.click();
  URL.revokeObjectURL(url);
}

export function ChildView({ child, store, tab, onTab, act }: { child: AdminChild; store: MemoryStore; tab: ChildTab; onTab: (t: ChildTab) => void; act: Act }) {
  const waiting = store.state.memories.filter((m) => m.childId === child.id && m.status === "candidate").length;
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Avatar name={child.name} color={AVATAR_COLORS[child.id]} size="h-14 w-14 text-2xl" />
          <div>
            <h1 className="text-3xl font-extrabold leading-tight">{child.name}, {child.age}</h1>
            <p className="text-sm text-muted">
              {child.city} · joined {fmtDate(child.joinedAt)} · <Badge tone={STATUS_TONE[child.status]}>{child.status}</Badge>
              {waiting > 0 && <> · <Badge tone="orange">{waiting} waiting for a parent</Badge></>}
            </p>
          </div>
        </div>
        <button type="button" onClick={() => exportChild(child, store)} className="btn btn-white !px-4 !py-2 !text-sm">&#8681; Export all data (JSON)</button>
      </div>

      <div role="tablist" aria-label="Child sections" className="flex gap-1 overflow-x-auto border-b-2 border-ink/15">
        {TABS.map(([k, l]) => (
          <button key={k} type="button" role="tab" aria-selected={tab === k} onClick={() => onTab(k)}
            className={`-mb-0.5 whitespace-nowrap border-b-[3px] px-3.5 py-2 font-display text-sm font-bold transition-colors ${tab === k ? "border-ship text-ship" : "border-transparent text-muted hover:text-ink"}`}>
            {l}
          </button>
        ))}
      </div>

      {tab === "file" && <FileTab child={child} store={store} />}
      {tab === "family" && <FamilyTab child={child} />}
      {tab === "inventory" && <InventoryTab child={child} />}
      {tab === "boxes" && <BoxesTab child={child} />}
      {tab === "web" && <WebGraph child={child} store={store} />}
      {tab === "memory" && <MemoryTab child={child} store={store} act={act} />}
      {tab === "chats" && <ChatsTab child={child} store={store} />}
      {tab === "data" && <DataTab child={child} store={store} />}
    </div>
  );
}
