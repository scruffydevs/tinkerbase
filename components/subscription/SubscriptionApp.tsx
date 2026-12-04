"use client";

import { useMemo, useState } from "react";
import { shortName, type Inventory } from "@/lib/catalog";
import { BASE_PRICE, PATH, projectBoxes, projectsOf } from "@/lib/plan";
import { PROJECTS, analyseProject } from "@/lib/projects";
import { useLab } from "@/lib/useLab";
import { Stat, rupees } from "../Stat";

function CompactList({ items, empty }: { items: Inventory; empty: string }) {
  const entries = Object.entries(items);
  if (entries.length === 0) return <p className="mt-0.5 text-[11px] text-muted">{empty}</p>;
  return (
    <ul className="mt-0.5 flex flex-col text-[11px] leading-[1.4]">
      {entries.map(([id, qty]) => (
        <li key={id}>
          <span className="font-bold tabular-nums">{qty}&times;</span> {shortName(id)}
        </li>
      ))}
    </ul>
  );
}

export function SubscriptionApp() {
  const { boxes, inventory, receiveNextBox, reset } = useLab();
  const [confirmReset, setConfirmReset] = useState(false);

  const pieces = Object.values(inventory).reduce((sum, n) => sum + n, 0);
  const kinds = Object.keys(inventory).length;

  const projected = useMemo(() => projectBoxes(boxes.length, inventory), [boxes.length, inventory]);
  // Every month in order: boxes that arrived, then the planned ones.
  const allBoxes = [...boxes, ...projected];

  const buildNow = PROJECTS.map((p) => analyseProject(p, inventory)).filter((a) => a.buildable);

  const paid = boxes.reduce((sum, b) => sum + b.cost, 0);
  const standalone = boxes.reduce((sum, b) => sum + b.standaloneCost, 0);
  const saved = Math.max(0, standalone - paid);

  return (
    <div className="mt-4 flex flex-col gap-8">
      <section aria-label="Overview">
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
          <Stat label="Base plan" value={`${rupees(BASE_PRICE)}/mo`} note="Mentor, projects, reports" />
          <Stat label="Your lab" value={`${pieces} ${pieces === 1 ? "part" : "parts"}`} note={`${kinds} different`} />
          <Stat label="Boxes arrived" value={`${boxes.length} of ${PATH.length}`} note="Parts only, on top of base" />
          <Stat
            label="Ready to build"
            value={`${buildNow.length} ${buildNow.length === 1 ? "project" : "projects"}`}
            note={buildNow.length ? buildNow.map((a) => a.project.name).slice(0, 2).join(", ") : "Arrives with box 1"}
          />
          <Stat
            label="Reuse saves you"
            value={saved > 0 ? rupees(saved) : "–"}
            note={saved > 0 ? "vs buying each month's kit again" : "Grows as your lab does"}
          />
        </div>
      </section>

      <section aria-label="Your monthly boxes">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-xl font-semibold">Month by month</h2>
          <div className="flex items-center gap-3 text-xs text-muted">
            <span>
              <span className="mr-1 inline-block h-2.5 w-2.5 rounded-sm bg-brand align-middle" />
              Coming in the box
            </span>
            <span>
              <span className="mr-1 inline-block h-2.5 w-2.5 rounded-sm bg-teal align-middle" />
              Already yours
            </span>
            {confirmReset ? (
              <span>
                Reset demo?{" "}
                <button
                  type="button"
                  onClick={() => {
                    reset();
                    setConfirmReset(false);
                  }}
                  className="font-bold text-brand-dark underline"
                >
                  Yes
                </button>{" "}
                <button type="button" onClick={() => setConfirmReset(false)} className="font-bold underline">
                  No
                </button>
              </span>
            ) : (
              <button
                type="button"
                disabled={boxes.length === 0}
                onClick={() => setConfirmReset(true)}
                className="font-semibold underline disabled:cursor-not-allowed disabled:no-underline disabled:opacity-40"
              >
                Reset demo
              </button>
            )}
          </div>
        </div>

        <ol className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
          {PATH.map((m, i) => {
            const arrived = i < boxes.length;
            const isNext = i === boxes.length;
            const box = allBoxes[i];
            const prev = i > 0 ? allBoxes[i - 1] : null;
            const drop = prev && prev.cost > box.cost ? prev.cost - box.cost : 0;
            const projects = projectsOf(m);

            return (
              <li
                key={m.month}
                className={`flex flex-col rounded-xl border-2 bg-card p-3 ${
                  isNext ? "border-brand" : arrived ? "border-teal" : "border-line"
                }`}
              >
                <div className="flex items-start justify-between gap-1">
                  <div className="min-w-0">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-muted">Month {m.month}</p>
                    <h3 className="font-display text-base font-semibold leading-tight">{m.title}</h3>
                  </div>
                  <span
                    className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                      arrived ? "bg-teal text-white" : isNext ? "bg-brand text-white" : "bg-sun-tint text-sun-dark"
                    }`}
                  >
                    {arrived ? "Arrived" : isNext ? "Next" : "Planned"}
                  </span>
                </div>

                <p className="mt-1 text-[11px] leading-snug text-muted">{projects.map((p) => p.name).join(" · ")}</p>

                <div className="mt-2 rounded-lg border-l-4 border-brand bg-brand-tint/50 px-2 py-1.5">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-brand-dark">
                    {arrived ? "Arrived" : "Coming"}
                  </p>
                  <CompactList items={box.items} empty="Nothing new needed" />
                </div>

                <div className="mt-2 rounded-lg border-l-4 border-teal bg-teal-tint/50 px-2 py-1.5">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-teal-dark">
                    You {arrived ? "had" : "have"}
                    {box.reused > 0 && ` (${box.reused})`}
                  </p>
                  <CompactList items={box.reusedItems} empty={i === 0 ? "Nothing yet, this starts your lab" : "Nothing needed"} />
                </div>

                <div className="mt-auto pt-2">
                  <dl className="grid grid-cols-[1fr_auto] gap-x-2 text-[11px] text-muted">
                    <dt>Base plan</dt>
                    <dd className="text-right tabular-nums">{rupees(BASE_PRICE)}</dd>
                    <dt>Parts</dt>
                    <dd className="text-right tabular-nums">{rupees(box.cost)}</dd>
                  </dl>
                  <div className="mt-1 flex items-baseline justify-between border-t border-line pt-1">
                    <span className="text-[11px] font-bold">Total</span>
                    <span className="font-display text-xl font-semibold tabular-nums">{rupees(BASE_PRICE + box.cost)}</span>
                  </div>
                  <div className="mt-1 min-h-5">
                    {drop > 0 && (
                      <span className="inline-block rounded-full bg-teal px-2 py-0.5 text-[10px] font-bold text-white">
                        &darr; {rupees(drop)} vs Month {i}
                      </span>
                    )}
                  </div>
                  {isNext && (
                    <button
                      type="button"
                      onClick={receiveNextBox}
                      className="mt-1 w-full rounded-full bg-brand px-3 py-1.5 text-xs font-bold text-white hover:bg-brand-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal"
                    >
                      Demo: box arrives
                    </button>
                  )}
                </div>
              </li>
            );
          })}
        </ol>
        <p className="mt-2 text-[11px] text-muted">
          Prices are placeholders. The demo button stands in for a real delivery, when your lab updates by itself.
        </p>
      </section>
    </div>
  );
}
