"use client";

import { useEffect, useRef, useState, type PointerEvent } from "react";
import type { PartId } from "@/lib/parts";
import { IsoScene, type SceneItem } from "./IsoScene";

const FLOATING: PartId[] = ["nano", "driver", "ultrasonic", "motor", "chassis", "servo"];
const ITEMS: SceneItem[] = FLOATING.map((part, i) => ({ key: part, part, zone: "float", slot: i, state: i < 2 ? "reused" : "new" }));

export function Hero() {
  const [tilt, setTilt] = useState({ x: 56, z: -36 });
  const [narrow, setNarrow] = useState(false);
  const frame = useRef(0);

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 640px)");
    const sync = () => setNarrow(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  function onMove(e: PointerEvent<HTMLElement>) {
    if (e.pointerType !== "mouse") return;
    const { clientX, clientY, currentTarget } = e;
    cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(() => {
      const r = currentTarget.getBoundingClientRect();
      const dx = (clientX - r.left) / r.width - 0.5;
      const dy = (clientY - r.top) / r.height - 0.5;
      setTilt({ x: 56 - dy * 8, z: -36 + dx * 12 });
    });
  }

  return (
    <section
      id="top"
      onPointerMove={onMove}
      onPointerLeave={() => setTilt({ x: 56, z: -36 })}
      className="grid-night relative overflow-hidden bg-night text-white"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute -right-40 top-10 h-[520px] w-[520px] rounded-full bg-ship/20 blur-[120px]"
      />
      <div className="relative mx-auto grid max-w-6xl items-center gap-6 px-5 pb-16 pt-28 lg:grid-cols-[1fr_1fr] lg:pb-24 lg:pt-36">
        <div>
          <p className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1.5 font-mono text-xs text-white/75">
            <span className="h-1.5 w-1.5 rounded-full bg-ship" /> Launching first in India &middot; Join the waitlist
          </p>
          <h1 className="mt-6 text-[2.75rem] font-semibold leading-[1.02] tracking-[-0.035em] sm:text-6xl lg:text-[4.25rem]">
            Electronics kits that only send <span className="text-ship">what&apos;s new.</span>
          </h1>
          <p className="mt-6 max-w-lg text-lg leading-relaxed text-white/70">
            A monthly STEM subscription for kids about 10 to 14. One flat plan, a box with only the parts your child doesn&apos;t
            already own, and an AI mentor for every build.
          </p>
          <div className="mt-9 flex flex-wrap gap-3">
            <a href="#waitlist" className="btn btn-primary">
              Join the waitlist
            </a>
            <a href="#builder" className="btn btn-ghost">
              Build a box &rarr;
            </a>
          </div>
          <dl className="mt-12 grid max-w-lg grid-cols-3 gap-4 border-t border-white/10 pt-6">
            {[
              ["Flat plan", "Mentor and projects included"],
              ["New parts only", "Nothing bought twice"],
              ["AI mentor", "Help for every build"],
            ].map(([t, d]) => (
              <div key={t}>
                <dt className="text-sm font-semibold">{t}</dt>
                <dd className="mt-1 text-xs leading-snug text-white/55">{d}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="relative">
          <IsoScene
            items={ITEMS}
            showLab={false}
            dark
            boxLabel="Month 3 box"
            tiltX={tilt.x}
            rotZ={tilt.z}
            offset={narrow ? [-150, 30] : [-190, 40]}
            zoom={narrow ? 1.02 : 1.55}
            ariaLabel="A TinkerBase box with electronics parts floating above it"
          />
        </div>
      </div>
    </section>
  );
}
