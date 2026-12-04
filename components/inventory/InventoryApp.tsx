"use client";

import Link from "next/link";
import { CATEGORIES, PARTS } from "@/lib/catalog";
import { PROJECTS, analyseProject } from "@/lib/projects";
import { useLab } from "@/lib/useLab";
import { Stat } from "../Stat";
import { PartRow } from "./PartRow";

const count = (n: number, noun: string) => `${n} ${noun}${n === 1 ? "" : "s"}`;

// Part id -> number of projects in the library that use it.
const USED_IN: Record<string, number> = {};
for (const project of PROJECTS) {
  for (const id of Object.keys(project.needs)) USED_IN[id] = (USED_IN[id] ?? 0) + 1;
}

export function InventoryApp() {
  const { boxes, inventory, reportLost } = useLab();

  const pieces = Object.values(inventory).reduce((sum, n) => sum + n, 0);
  const kinds = Object.keys(inventory).length;

  const groups = CATEGORIES.map((category) => ({
    category,
    parts: PARTS.filter((p) => p.category === category.id && (inventory[p.id] ?? 0) > 0),
  })).filter((g) => g.parts.length > 0);
  const stillToCome = CATEGORIES.filter((c) => !groups.some((g) => g.category.id === c.id));

  const arrivedIn = (partId: string) => boxes.filter((b) => (b.items[partId] ?? 0) > 0).map((b) => b.month);

  const buildNow = PROJECTS.map((p) => analyseProject(p, inventory)).filter((a) => a.buildable);

  return (
    <div className="mt-4 flex flex-col gap-8">
      <section aria-label="Overview">
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          <Stat label="Your lab" value={`${pieces} ${pieces === 1 ? "part" : "parts"}`} note={`${kinds} different`} />
          <Stat label="Boxes arrived" value={String(boxes.length)} note="See them on the Subscription page" />
          <Stat
            label="Ready to build"
            value={`${buildNow.length} ${buildNow.length === 1 ? "project" : "projects"}`}
            note={buildNow.length ? buildNow.map((a) => a.project.name).slice(0, 2).join(", ") : "Arrives with box 1"}
          />
        </div>
      </section>

      <section aria-label="In your lab now">
        <h2 className="font-display text-xl font-semibold">In your lab now</h2>
        <p className="mt-0.5 max-w-2xl text-sm text-muted">
          Broke or lost something? Tap <strong>Lost?</strong> on its row, and if an upcoming project still needs it, we&apos;ll
          add a replacement to your next box.
        </p>

        {pieces === 0 ? (
          <div className="mt-4 rounded-2xl border-2 border-dashed border-teal bg-teal-tint p-5 text-teal-dark">
            <p className="font-bold">Your lab is empty until your first box arrives.</p>
            <p className="mt-1 text-sm">
              Use the demo button on the{" "}
              <Link href="/subscription" className="font-bold underline">
                Subscription
              </Link>{" "}
              page to see the lab fill up.
            </p>
          </div>
        ) : (
          <>
            <div className="mt-4 grid items-start gap-3 md:grid-cols-2 xl:grid-cols-4">
              {groups.map(({ category, parts }) => (
                <div key={category.id} className="rounded-2xl border-2 border-line bg-card px-4 pb-2 pt-3">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="flex items-center gap-2 font-display text-base font-semibold">
                      <span aria-hidden className={`h-3 w-3 rounded-sm ${category.tone}`} />
                      {category.name}
                    </h3>
                    <span className="text-xs tabular-nums text-muted">
                      {count(parts.reduce((sum, p) => sum + (inventory[p.id] ?? 0), 0), "part")}
                    </span>
                  </div>
                  <ul className="mt-1 divide-y divide-line">
                    {parts.map((part) => (
                      <PartRow
                        key={part.id}
                        part={part}
                        category={category}
                        qty={inventory[part.id] ?? 0}
                        arrivedIn={arrivedIn(part.id)}
                        usedIn={USED_IN[part.id] ?? 0}
                        onReport={() => reportLost(part.id)}
                      />
                    ))}
                  </ul>
                </div>
              ))}
            </div>
            {stillToCome.length > 0 && (
              <p className="mt-3 text-sm text-muted">
                <strong className="text-ink">Still to come:</strong> {stillToCome.map((c) => c.name).join(", ")}.
              </p>
            )}
          </>
        )}
      </section>
    </div>
  );
}
