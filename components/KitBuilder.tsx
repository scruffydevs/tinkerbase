"use client";

import { useMemo, useState } from "react";
import { PARTS, PART_ORDER, PROJECTS, type PartId } from "@/lib/parts";
import { IsoScene, type SceneItem } from "./IsoScene";
import { PartIcon } from "./PartIcon";

// Interactive: pick a project and tick what you already own. The 3D box rebuilds to show only what would ship.

const PRESETS: { label: string; owned: PartId[] }[] = [
  { label: "Nothing yet", owned: [] },
  { label: "A starter kit", owned: ["nano", "breadboard", "wires", "led", "resistor"] },
  { label: "After a few months", owned: ["nano", "breadboard", "wires", "led", "resistor", "ldr", "ultrasonic", "driver", "motor", "battery"] },
];

export function KitBuilder() {
  const [projectId, setProjectId] = useState("obstacle");
  const [owned, setOwned] = useState<Set<PartId>>(new Set(PRESETS[1].owned));

  const project = PROJECTS.find((p) => p.id === projectId) ?? PROJECTS[0];
  const needs = Object.entries(project.needs) as [PartId, number][];
  const ships = needs.filter(([id]) => !owned.has(id));
  const reused = needs.filter(([id]) => owned.has(id));
  const shipsCount = ships.reduce((s, [, n]) => s + n, 0);
  const totalCount = needs.reduce((s, [, n]) => s + n, 0);
  const size = shipsCount === 0 ? "Nothing to ship" : shipsCount <= 3 ? "Small box" : shipsCount <= 6 ? "Medium box" : "Large box";

  const items: SceneItem[] = useMemo(() => {
    const ownedList = PART_ORDER.filter((id) => owned.has(id));
    const shipList = ships.map(([id]) => id);
    return PART_ORDER.map((id) => {
      const labIndex = ownedList.indexOf(id);
      const shipIndex = shipList.indexOf(id);
      if (labIndex >= 0)
        return { key: id, part: id, zone: "lab", slot: labIndex, state: project.needs[id] ? "reused" : "idle", qty: project.needs[id] } as SceneItem;
      if (shipIndex >= 0) return { key: id, part: id, zone: "box", slot: shipIndex, state: "new", qty: project.needs[id] } as SceneItem;
      return { key: id, part: id, zone: "hidden", slot: 4, state: "new" } as SceneItem;
    });
  }, [owned, ships, project]);

  function toggle(id: PartId) {
    setOwned((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  return (
    <section id="builder" className="bg-surface">
      <div className="mx-auto max-w-6xl px-5 py-24">
        <div className="max-w-2xl">
          <p className="eyebrow font-semibold text-ship">Try it</p>
          <h2 className="mt-3 text-4xl font-semibold tracking-tight sm:text-5xl">Build your child&apos;s next box</h2>
          <p className="mt-4 text-lg leading-relaxed text-muted">
            Choose a project and tell us what you already have at home. The box rebuilds itself with only the parts that are
            missing.
          </p>
        </div>

        <div className="mt-12 grid gap-8 lg:grid-cols-[0.9fr_1.1fr]">
          <div className="flex flex-col gap-8">
            <fieldset>
              <legend className="text-sm font-semibold">1. Pick a project</legend>
              <div className="mt-3 grid grid-cols-2 gap-2">
                {PROJECTS.map((p) => {
                  const active = p.id === projectId;
                  return (
                    <label
                      key={p.id}
                      className={`cursor-pointer rounded-xl border px-3.5 py-3 transition-colors ${
                        active ? "border-ink bg-ink text-white" : "border-line bg-bg hover:border-ink/40"
                      }`}
                    >
                      <input
                        type="radio"
                        name="project"
                        value={p.id}
                        checked={active}
                        onChange={() => setProjectId(p.id)}
                        className="sr-only"
                      />
                      <span className="block text-sm font-semibold leading-tight">{p.name}</span>
                      <span className={`mt-1 block text-xs ${active ? "text-white/65" : "text-muted"}`}>
                        {p.level} &middot; {p.blurb}
                      </span>
                    </label>
                  );
                })}
              </div>
            </fieldset>

            <fieldset>
              <div className="flex flex-wrap items-end justify-between gap-2">
                <legend className="text-sm font-semibold">2. What do you already have?</legend>
                <div className="flex flex-wrap gap-1.5">
                  {PRESETS.map((preset) => (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() => setOwned(new Set(preset.owned))}
                      className="rounded-full border border-line px-2.5 py-1 text-xs font-medium text-muted hover:border-ink/40 hover:text-ink"
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                {PART_ORDER.map((id) => {
                  const has = owned.has(id);
                  const needed = Boolean(project.needs[id]);
                  return (
                    <label
                      key={id}
                      className={`flex cursor-pointer items-center gap-2 rounded-full border py-1.5 pl-2 pr-3 text-sm transition-colors ${
                        has ? "border-own bg-own-tint text-ink" : "border-line bg-bg text-muted hover:border-ink/40"
                      } ${needed ? "" : "opacity-70"}`}
                    >
                      <input type="checkbox" checked={has} onChange={() => toggle(id)} className="sr-only" />
                      <PartIcon id={id} className={`h-5 w-5 ${has ? "text-own" : ""}`} />
                      {PARTS[id].name}
                      {has && <span aria-hidden className="text-own">&#10003;</span>}
                    </label>
                  );
                })}
              </div>
            </fieldset>
          </div>

          <div className="rounded-3xl border border-line bg-bg p-4 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-sm text-muted">{project.name}</p>
                <p className="text-2xl font-semibold tracking-tight" aria-live="polite">
                  {shipsCount === 0 ? "You have everything" : `${shipsCount} of ${totalCount} parts ship`}
                </p>
              </div>
              <span
                className={`rounded-full px-3 py-1 font-mono text-xs font-semibold ${
                  shipsCount === 0 ? "bg-own-tint text-own" : "bg-ship-tint text-ship"
                }`}
              >
                {size}
              </span>
            </div>

            <IsoScene
              items={items}
              labLabel="At home"
              boxLabel="Your box"
              ariaLabel={`${ships.length} part types ship for the ${project.name}; ${reused.length} come from what you already have.`}
            />

            <div className="grid gap-4 border-t border-line pt-4 text-sm sm:grid-cols-2">
              <div>
                <p className="font-semibold text-ship">In the box</p>
                <ul className="mt-1.5 space-y-1 text-muted">
                  {ships.length === 0 && <li>Nothing. Start building today.</li>}
                  {ships.map(([id, n]) => (
                    <li key={id}>
                      {n > 1 ? `${n} × ` : ""}
                      {PARTS[id].name}
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <p className="font-semibold text-own">Skipped, you have it</p>
                <ul className="mt-1.5 space-y-1 text-muted">
                  {reused.length === 0 && <li>None yet</li>}
                  {reused.map(([id]) => (
                    <li key={id}>{PARTS[id].name}</li>
                  ))}
                </ul>
              </div>
            </div>
            <p className="mt-4 text-xs text-muted">
              Example projects and parts. For simplicity, a part you tick counts as having enough of it.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
