"use client";

import { useMemo, useState } from "react";
import { fmtDate, pct } from "@/lib/admin/format";
import type { AdminChild } from "@/lib/admin/data";
import { MemoryStore, projectFor } from "@/lib/memory";
import { PARTS, PROJECTS, type PartId } from "@/lib/parts";
import { Panel } from "./ui";

// The child's web: how what we know about them connects. Memories radiate from the child on the right; projects and the
// parts they use sit on the left. A dotted line joins an interest to the project it points at.

type Kind = "child" | "person" | "likes" | "caution" | "skill" | "pending" | "project" | "part";
type Node = { id: string; label: string; kind: Kind; x: number; y: number; r: number; anchor: "start" | "end" | "middle"; note?: string; dashed?: boolean; meta?: string[] };
type Edge = { a: string; b: string; tone: "line" | "interest" | "need" };

const COLOR: Record<Kind, { fill: string; stroke?: string }> = {
  child: { fill: "var(--color-ink)" },
  person: { fill: "var(--color-pink)" },
  likes: { fill: "var(--color-sun)" },
  caution: { fill: "var(--color-ship)" },
  skill: { fill: "var(--color-volt)" },
  pending: { fill: "var(--color-sun-tint)" },
  project: { fill: "var(--color-own)" },
  part: { fill: "#ffffff" },
};
const LEGEND: [Kind, string][] = [["likes", "Likes and goals"], ["caution", "Dislikes, struggles, worries"], ["skill", "Strengths and how they learn"], ["pending", "Waiting for a parent"], ["project", "Projects"], ["part", "Parts in the lab"]];

const W = 900;
const H = 660;
const CX = 450;
const CY = 330;
const at = (r: number, deg: number): [number, number] => [CX + r * Math.cos((deg * Math.PI) / 180), CY + r * Math.sin((deg * Math.PI) / 180)];
const cut = (s: string, n = 28) => (s.length > n ? `${s.slice(0, n - 1)}…` : s);
const spread = (i: number, n: number, from: number, to: number) => (n === 1 ? (from + to) / 2 : from + ((to - from) * i) / (n - 1));

const SHORT: [RegExp, string][] = [
  [/^Is curious about /i, "Curious: "], [/^Wants to build /i, "Goal: "], [/^Finds (.+) hard$/i, "Hard: $1"], [/^Gets stuck on /i, "Stuck: "],
  [/^Is good at /i, "Good at "], [/^Learns best with /i, "Learns: "], [/^Is nervous about /i, "Worried: "],
];
const shortLabel = (text: string) => cut(SHORT.reduce((t, [re, to]) => (re.test(t) ? t.replace(re, to) : t), text), 24);

function kindOf(predicate: string): Kind {
  if (["likes", "interest", "goal", "built"].includes(predicate)) return "likes";
  if (["dislikes", "struggle", "safety"].includes(predicate)) return "caution";
  return "skill";
}

function build(child: AdminChild, store: MemoryStore) {
  const nodes: Node[] = [];
  const edges: Edge[] = [];

  nodes.push({ id: "child", label: child.name, kind: "child", x: CX, y: CY, r: 36, anchor: "middle", meta: [`${child.age} years old`, child.city, "Everything below connects to this child."] });
  const [px, py] = at(120, -90);
  nodes.push({ id: "parent", label: `${child.parentName.split(" ")[0]} (parent)`, kind: "person", x: px, y: py, r: 20, anchor: "middle", meta: ["Parent or guardian", "Confirms what the mentor learns"] });
  edges.push({ a: "child", b: "parent", tone: "line" });

  // memories and candidates, on the right
  const mem = store.search(child.id, { status: "active", limit: 200 }).filter((m) => m.tier !== 0 && !["language", "age_band"].includes(m.predicate));
  const cand = store.candidates(child.id);
  const memNodes = [...mem.map((m) => ({ m, pending: false })), ...cand.map((m) => ({ m, pending: true }))];
  memNodes.forEach(({ m, pending }, i) => {
    const deg = spread(i, memNodes.length, -78, 78);
    const [x, y] = at(i % 2 ? 222 : 160, deg);
    const kind: Kind = pending ? "pending" : kindOf(m.predicate);
    nodes.push({
      id: `m${m.id}`, label: shortLabel(m.text),
      kind, x, y, r: 13, anchor: "start", dashed: pending,
      meta: [m.text, `${m.predicate} · ${pending ? "waiting for a parent" : "active"}`, `Trust ${pct(m.confidence)}`, m.sources.every((s) => s.table === "profile") ? "From the parent's file" : "From the child's chat"],
    });
    edges.push({ a: "child", b: `m${m.id}`, tone: "line" });
  });

  // projects and the parts they use, on the left
  const shown: { id: string; state: string }[] = [];
  child.boxes.forEach((b) => b.projectIds.forEach((p) => shown.push({ id: p, state: b.state === "delivered" ? (b === child.boxes.filter((x) => x.state === "delivered").at(-1) ? "in progress" : "built") : b.state === "in_transit" ? "arriving" : "planned" })));
  const unique = shown.filter((s, i) => shown.findIndex((x) => x.id === s.id) === i);
  unique.forEach((p, i) => {
    const proj = PROJECTS.find((x) => x.id === p.id);
    const [x, y] = at(185, spread(i, unique.length, 108, 252));
    nodes.push({ id: `p${p.id}`, label: proj?.name ?? p.id, kind: "project", x, y, r: 16, anchor: "end", dashed: p.state === "planned" || p.state === "arriving", meta: [proj?.name ?? p.id, `Project · ${p.state}`, proj?.blurb ?? ""] });
    edges.push({ a: "child", b: `p${p.id}`, tone: "line" });
  });

  const parts = (Object.entries(child.inventory) as [PartId, number][]).filter(([, n]) => n > 0);
  parts.forEach(([id, n], i) => {
    const [x, y] = at(290, spread(i, parts.length, 100, 260));
    const users = PROJECTS.filter((p) => p.needs[id] && unique.some((u) => u.id === p.id));
    nodes.push({ id: `t${id}`, label: `${PARTS[id].short}${n > 1 ? ` ×${n}` : ""}`, kind: "part", x, y, r: 11, anchor: "end", meta: [PARTS[id].name, `${n} in the lab`, users.length ? `Used by ${users.map((u) => u.name).join(", ")}` : "Not used by any project yet"] });
    for (const u of users) edges.push({ a: `p${u.id}`, b: `t${id}`, tone: "need" });
  });

  // interests point at the example project they suit
  for (const { m } of memNodes) {
    if (!["likes", "interest", "goal"].includes(m.predicate)) continue;
    const proj = projectFor(m.text);
    if (proj && nodes.some((n) => n.id === `p${proj.id}`)) edges.push({ a: `m${m.id}`, b: `p${proj.id}`, tone: "interest" });
  }
  return { nodes, edges };
}

export function WebGraph({ child, store }: { child: AdminChild; store: MemoryStore }) {
  const { nodes, edges } = useMemo(() => build(child, store), [child, store]);
  const [hover, setHover] = useState<string | null>(null);
  const [picked, setPicked] = useState<string>("child");
  const byId = useMemo(() => new Map(nodes.map((n) => [n.id, n])), [nodes]);
  const focus = hover ?? picked;
  // nothing is dimmed until a point other than the child is picked or hovered
  const dimming = focus !== "child";
  const linked = useMemo(() => {
    const s = new Set<string>([focus]);
    for (const e of edges) {
      if (e.a === focus) s.add(e.b);
      if (e.b === focus) s.add(e.a);
    }
    return s;
  }, [edges, focus]);
  const sel = byId.get(picked) ?? nodes[0];
  const pickedLinks = useMemo(() => {
    const s = new Set<string>();
    for (const e of edges) {
      if (e.a === picked) s.add(e.b);
      if (e.b === picked) s.add(e.a);
    }
    return [...s];
  }, [edges, picked]);

  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_280px]">
      <Panel title={`${child.name}'s web`} aside={`${nodes.length} points · ${edges.length} connections`}>
        <div className="mb-3 flex flex-wrap gap-x-4 gap-y-1.5 text-xs">
          {LEGEND.map(([k, l]) => (
            <span key={k} className="flex items-center gap-1.5">
              <span className="h-3 w-3 rounded-full border-2 border-ink" style={{ background: COLOR[k].fill, borderStyle: k === "pending" ? "dashed" : "solid" }} />
              {l}
            </span>
          ))}
        </div>
        <div className="overflow-x-auto rounded-xl border-2 border-ink bg-paper">
          <svg viewBox={`0 0 ${W} ${H}`} className="min-w-[660px]" role="img" aria-label={`Web of what we know about ${child.name}: interests, struggles, projects and parts, and how they connect.`} fontSize="11">
            {[110, 160, 222, 290].map((r) => <circle key={r} cx={CX} cy={CY} r={r} fill="none" stroke="var(--color-ink)" strokeOpacity="0.06" strokeDasharray="3 6" />)}
            {edges.map((e, i) => {
              const a = byId.get(e.a);
              const b = byId.get(e.b);
              if (!a || !b) return null;
              const on = e.a === focus || e.b === focus;
              const dim = dimming && (!linked.has(e.a) || !linked.has(e.b));
              const stroke = e.tone === "interest" ? "var(--color-ship)" : "var(--color-ink)";
              const d = e.tone === "interest" ? `M${a.x} ${a.y} Q${(a.x + b.x) / 2 + (a.y > b.y ? 40 : -40)} ${(a.y + b.y) / 2 - 30} ${b.x} ${b.y}` : `M${a.x} ${a.y}L${b.x} ${b.y}`;
              return <path key={i} d={d} fill="none" stroke={stroke} strokeWidth={on ? 2.4 : 1} strokeOpacity={dim ? 0.07 : on && dimming ? 0.9 : 0.3} strokeDasharray={e.tone === "interest" ? "5 5" : undefined} />;
            })}
            {nodes.map((n) => {
              const dim = dimming && !linked.has(n.id);
              const dx = n.anchor === "start" ? n.r + 6 : n.anchor === "end" ? -(n.r + 6) : 0;
              return (
                <g key={n.id} opacity={dim ? 0.25 : 1} className="cursor-pointer" tabIndex={0} role="button" aria-label={n.label}
                  onMouseEnter={() => setHover(n.id)} onMouseLeave={() => setHover(null)} onClick={() => setPicked(n.id)} onFocus={() => setPicked(n.id)}
                  onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") setPicked(n.id); }}>
                  <circle cx={n.x} cy={n.y} r={n.r + (n.id === picked ? 4 : 0)} fill={COLOR[n.kind].fill} stroke="var(--color-ink)" strokeWidth={n.id === picked ? 3.5 : 2.5} strokeDasharray={n.dashed ? "4 3" : undefined} />
                  {n.kind === "child" && <text x={n.x} y={n.y + 5} textAnchor="middle" fill="#fff" fontSize="14" fontWeight="800">{n.label}</text>}
                  {n.kind !== "child" && (
                    <text x={n.x + dx} y={n.kind === "person" ? n.y + n.r + 14 : n.y + 4} textAnchor={n.anchor} fill="var(--color-ink)" fontWeight={n.kind === "project" || n.kind === "person" ? 700 : 500} paintOrder="stroke" stroke="var(--color-paper)" strokeWidth="3">{n.label}</text>
                  )}
                </g>
              );
            })}
          </svg>
        </div>
        <p className="mt-2 text-xs text-muted">Hover to see what a point connects to. Click one for details. Dotted orange lines link an interest to the project it suits.</p>
      </Panel>

      <Panel title="Details">
        {sel && (
          <div className="space-y-2 text-sm">
            <p className="font-display text-lg font-extrabold leading-tight">{sel.meta?.[0] ?? sel.label}</p>
            {(sel.meta ?? []).slice(1).map((m) => <p key={m} className="text-muted">{m}</p>)}
            <p className="pt-1 text-xs font-bold uppercase tracking-wider text-muted">Connected to</p>
            <ul className="flex flex-wrap gap-1.5">
              {pickedLinks.map((id) => <li key={id}><button type="button" onClick={() => setPicked(id)} className="rounded-full border-2 border-ink bg-paper px-2 py-0.5 text-xs font-semibold hover:bg-sun-tint">{byId.get(id)?.label}</button></li>)}
              {pickedLinks.length === 0 && <li className="text-xs text-muted">Nothing else yet.</li>}
            </ul>
            <p className="pt-2 text-[11px] text-muted">As of {fmtDate(new Date("2026-12-04").toISOString())}</p>
          </div>
        )}
      </Panel>
    </div>
  );
}
