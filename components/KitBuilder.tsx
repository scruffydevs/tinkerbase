"use client";

import { useMemo, useState } from "react";
import { PARTS, PART_ORDER, PROJECTS, type PartId } from "@/lib/parts";
import { IsoScene, type SceneItem } from "./IsoScene";
import { PartIcon } from "./PartIcon";
import { ProjectArt } from "./ProjectArt";

// Interactive: pick a project and tick what you already own. The 3D box rebuilds to show only what would ship.

const PRESETS: { label: string; owned: PartId[] }[] = [
  { label: "Nothing yet", owned: [] },
  { label: "A starter kit", owned: ["nano", "breadboard", "wires", "led", "resistor"] },
  { label: "After a few months", owned: ["nano", "breadboard", "wires", "led", "resistor", "battery", "motor", "ultrasonic", "driver", "solar", "gears"] },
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
    <section id="builder" className="grid-paper border-b-[2.5px] border-ink bg-volt-tint">
      <div className="mx-auto max-w-6xl px-5 py-24">
        <div className="max-w-2xl">
          <span className="sticker bg-sun">Try it yourself</span>
          <h2 className="mt-5 text-4xl font-extrabold leading-[1.05] sm:text-6xl">
            Build your <span className="marker [--marker:var(--color-pink)]">next box</span>
          </h2>
          <p className="mt-4 text-lg leading-relaxed text-muted">
            Choose a project and tell us what you already have at home. The box rebuilds itself with only the parts that are
            missing.
          </p>
        </div>

        <div className="mt-12 grid gap-8 lg:grid-cols-[0.9fr_1.1fr]">
          <div className="flex flex-col gap-8">
            <fieldset>
              <legend className="font-display text-lg font-extrabold">1. Pick a project</legend>
              <div className="mt-3 grid grid-cols-2 gap-3">
                {PROJECTS.map((p) => {
                  const active = p.id === projectId;
                  return (
                    <label
                      key={p.id}
                      className={`cursor-pointer rounded-2xl border-[2.5px] border-ink px-3.5 py-3 transition-all ${
                        active
                          ? "translate-x-[2px] translate-y-[2px] bg-sun shadow-[1px_1px_0_var(--color-ink)]"
                          : "bg-white shadow-[3px_3px_0_var(--color-ink)] hover:bg-sun-tint"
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
                      <span className="block font-display text-[0.95rem] font-bold leading-tight">{p.name}</span>
                      <span className="mt-1 block text-xs text-muted">
                        {p.category} &middot; {p.blurb}
                      </span>
                    </label>
                  );
                })}
              </div>
            </fieldset>

            <fieldset>
              <div className="flex flex-wrap items-end justify-between gap-2">
                <legend className="font-display text-lg font-extrabold">2. What do you already have?</legend>
                <div className="flex flex-wrap gap-1.5">
                  {PRESETS.map((preset) => (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() => setOwned(new Set(preset.owned))}
                      className="rounded-full border-2 border-ink bg-white px-2.5 py-1 text-xs font-bold hover:bg-sun"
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
                      className={`flex cursor-pointer items-center gap-2 rounded-full border-2 border-ink py-1.5 pl-2 pr-3 text-sm font-semibold transition-colors ${
                        has ? "bg-own text-white" : "bg-white hover:bg-sun-tint"
                      } ${needed || has ? "" : "opacity-60"}`}
                    >
                      <input type="checkbox" checked={has} onChange={() => toggle(id)} className="sr-only" />
                      <PartIcon id={id} className="h-5 w-5" />
                      {PARTS[id].name}
                      {has && <span aria-hidden>&#10003;</span>}
                    </label>
                  );
                })}
              </div>
            </fieldset>
          </div>

          <div className="card p-4 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-sm font-semibold text-muted">{project.name}</p>
                <p key={shipsCount} className="pop font-display text-3xl font-extrabold" aria-live="polite">
                  {shipsCount === 0 ? "You have everything!" : `${shipsCount} of ${totalCount} parts ship`}
                </p>
              </div>
              <span className={`sticker !text-sm ${shipsCount === 0 ? "bg-own text-white" : "bg-ship text-white"}`}>{size}</span>
            </div>

            <div className="grid-paper mt-4 overflow-hidden rounded-2xl border-[2.5px] border-ink bg-sun-tint">
              <div className="flex items-center justify-between gap-2 px-3 pt-3">
                <span className="sticker bg-white !px-2.5 !py-0.5 !text-xs">&#9654; What you&apos;ll build</span>
                <span className="text-xs font-semibold text-muted">{project.blurb}</span>
              </div>
              <ProjectArt id={project.id} mode="live" className="mx-auto block h-auto w-full max-w-md" />
            </div>

            <IsoScene
              items={items}
              labLabel="At home"
              boxLabel="Your box"
              ariaLabel={`${ships.length} part types ship for the ${project.name}; ${reused.length} come from what you already have.`}
            />

            <div className="grid gap-4 border-t-2 border-dashed border-ink/30 pt-4 text-sm sm:grid-cols-2">
              <div>
                <p className="font-display font-extrabold text-ship">In the box</p>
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
                <p className="font-display font-extrabold text-own">Skipped, you have it</p>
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
