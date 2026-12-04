"use client";

import { fmtDate, fmtDateTime, pct } from "@/lib/admin/format";
import { overviewStats, sumParts, type AdminData } from "@/lib/admin/data";
import type { MemoryStore } from "@/lib/memory";
import { AVATAR_COLORS, Avatar, Badge, Panel, STATUS_TONE, Stat } from "./ui";

const LOG_TONE: Record<string, "green" | "orange" | "blue" | "yellow" | "grey" | "pink"> = {
  account: "grey", consent: "green", chat: "blue", memory: "yellow", parent: "pink", box: "orange", inventory: "green",
};

export function Overview({ data, store, onOpenChild }: { data: AdminData; store: MemoryStore; onOpenChild: (id: string) => void }) {
  const stats = overviewStats({ ...data, memory: store.toJSON() });
  const pending = store.state.memories.filter((m) => m.status === "candidate").length;
  const recent = data.children
    .flatMap((c) => c.log.map((l) => ({ ...l, child: c })))
    .sort((a, b) => (a.at < b.at ? 1 : -1))
    .slice(0, 12);
  const tierMax = Math.max(1, stats.tiers[0], stats.tiers[1], stats.tiers[2]);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-3xl font-extrabold">Overview</h1>
        <p className="text-sm text-muted">Everything the platform collects and does for each child. Synthetic data, as of {fmtDate(data.generatedAt)}.</p>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat label="Children" value={stats.children} note={`${stats.byStatus.active} active · ${stats.byStatus.trial} trial · ${stats.byStatus.paused} paused`} />
        <Stat label="Boxes delivered" value={stats.boxesDelivered} note={`${stats.partsShipped} parts shipped`} tone="bg-ship-tint" />
        <Stat label="Parts reused" value={pct(stats.reuseRate)} note={`${stats.partsReused} parts not sent twice`} tone="bg-own-tint" />
        <Stat label="Waiting for a parent" value={pending} note="memories to confirm" tone="bg-sun-tint" />
        <Stat label="Active memories" value={stats.memories.active} note={`${pct(stats.avgConfidence)} average trust`} />
        <Stat label="Chat lines" value={stats.chatLines} note="child and mentor" />
        <Stat label="Activity entries" value={stats.logEntries} note="every change is logged" />
        <Stat label="Private details" value={stats.tiers[0]} note="Tier 0, never sent to an AI" tone="bg-ink text-white" />
      </div>

      <Panel title="Children" aside="Click a row to open the file">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead>
              <tr className="border-b-2 border-ink/10 text-[11px] font-bold uppercase tracking-wider text-muted">
                <th className="py-2 pr-3">Child</th>
                <th className="pr-3">Status</th>
                <th className="pr-3">Boxes</th>
                <th className="pr-3">Parts in lab</th>
                <th className="pr-3">Memories</th>
                <th className="pr-3">To review</th>
                <th className="pr-3">Last active</th>
              </tr>
            </thead>
            <tbody>
              {data.children.map((c) => {
                const mem = store.state.memories.filter((m) => m.childId === c.id);
                const active = mem.filter((m) => m.status === "active" && m.tier !== 0).length;
                const wait = mem.filter((m) => m.status === "candidate").length;
                return (
                  <tr key={c.id} onClick={() => onOpenChild(c.id)} className="cursor-pointer border-b border-ink/10 hover:bg-sun-tint/60">
                    <td className="py-2.5 pr-3">
                      <button type="button" onClick={() => onOpenChild(c.id)} className="flex items-center gap-2.5 text-left font-semibold">
                        <Avatar name={c.name} color={AVATAR_COLORS[c.id]} />
                        <span>
                          {c.name}, {c.age}
                          <span className="block text-xs font-normal text-muted">{c.city}</span>
                        </span>
                      </button>
                    </td>
                    <td className="pr-3"><Badge tone={STATUS_TONE[c.status]}>{c.status}</Badge></td>
                    <td className="pr-3 tabular-nums">{c.boxes.filter((b) => b.state === "delivered").length} of {c.boxes.length}</td>
                    <td className="pr-3 tabular-nums">{sumParts(c.inventory)}</td>
                    <td className="pr-3 tabular-nums">{active}</td>
                    <td className="pr-3">{wait ? <Badge tone="orange">{wait} waiting</Badge> : <span className="text-muted">–</span>}</td>
                    <td className="pr-3 text-xs text-muted">{fmtDate(c.lastActive)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Panel>

      <div className="grid gap-5 lg:grid-cols-2">
        <Panel title="Memory engine" aside="across all children">
          <p className="text-xs font-bold uppercase tracking-wider text-muted">By state</p>
          <div className="mt-2 grid grid-cols-5 gap-2 text-center">
            {([["active", "Active", "bg-own-tint"], ["candidate", "Waiting", "bg-sun-tint"], ["superseded", "Replaced", "bg-paper-deep"], ["rejected", "Rejected", "bg-ship-tint"], ["retracted", "Forgotten", "bg-paper-deep"]] as const).map(([k, l, tone]) => (
              <div key={k} className={`rounded-lg border-2 border-ink px-1 py-2 ${tone}`}>
                <p className="font-display text-xl font-extrabold tabular-nums">{stats.memories[k]}</p>
                <p className="text-[10px] font-bold uppercase tracking-wide text-muted">{l}</p>
              </div>
            ))}
          </div>
          <p className="mt-4 text-xs font-bold uppercase tracking-wider text-muted">Active memories by privacy tier</p>
          <ul className="mt-2 space-y-1.5 text-sm">
            {([[0, "Tier 0 · private (never sent to an AI)", "bg-ink"], [1, "Tier 1 · masked before a model", "bg-volt"], [2, "Tier 2 · open", "bg-paper-deep"]] as const).map(([k, l, tone]) => (
              <li key={k} className="flex items-center gap-3">
                <span className="w-56 shrink-0">{l}</span>
                <span className="h-3 flex-1 overflow-hidden rounded-full border border-ink bg-paper">
                  <span className={`block h-full ${tone}`} style={{ width: `${(stats.tiers[k] / tierMax) * 100}%` }} />
                </span>
                <span className="w-8 text-right tabular-nums">{stats.tiers[k]}</span>
              </li>
            ))}
          </ul>
        </Panel>

        <Panel title="Recent activity" aside="latest across all children">
          <ul className="space-y-2.5">
            {recent.map((e) => (
              <li key={`${e.child.id}-${e.id}`} className="flex items-start gap-2.5 text-sm">
                <Badge tone={LOG_TONE[e.type]}>{e.type}</Badge>
                <span className="min-w-0 flex-1">
                  <button type="button" onClick={() => onOpenChild(e.child.id)} className="font-semibold hover:underline">{e.child.name}</button>
                  <span className="text-muted"> · {e.title.length > 90 ? `${e.title.slice(0, 90)}…` : e.title}</span>
                </span>
                <span className="shrink-0 text-[11px] text-muted">{fmtDateTime(e.at)}</span>
              </li>
            ))}
          </ul>
        </Panel>
      </div>
    </div>
  );
}
