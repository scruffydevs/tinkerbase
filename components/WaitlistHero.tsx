"use client";

import type { PartId } from "@/lib/parts";
import { IsoScene, type SceneItem } from "./IsoScene";

const PARTS: PartId[] = ["nano", "solar", "ultrasonic", "motor", "magnet", "servo"];
const ITEMS: SceneItem[] = PARTS.map((part, i) => ({ key: part, part, zone: "float", slot: i, state: i < 2 ? "reused" : "new" }));

// The floating box on the waitlist page.
export function WaitlistHero() {
  return (
    <div className="relative mx-auto mt-6 hidden max-w-md rounded-[2rem] border-[2.5px] border-ink bg-ink p-2 shadow-[6px_6px_0_var(--color-sun)] sm:[@media(min-height:900px)]:block">
      <div className="grid-night overflow-hidden rounded-[1.6rem]">
        <IsoScene items={ITEMS} showLab={false} dark boxLabel="Your first box" zoom={1.6} offset={[-144, 125]} ariaLabel="A TinkerBase box with parts floating above it" />
      </div>
      <span className="sticker float absolute -right-3 -top-4 bg-pink text-ink [--r:5deg]">Only new parts!</span>
    </div>
  );
}
