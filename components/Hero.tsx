"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type PointerEvent } from "react";
import { PARTS, type PartId } from "@/lib/parts";
import { IsoScene, type SceneItem } from "./IsoScene";
import { PartIcon } from "./PartIcon";

const FLOATING: PartId[] = ["nano", "driver", "ultrasonic", "motor", "chassis", "servo"];
const ITEMS: SceneItem[] = FLOATING.map((part, i) => ({ key: part, part, zone: "float", slot: i, state: i < 2 ? "reused" : "new" }));
const MARQUEE: PartId[] = ["nano", "solar", "led", "flask", "motor", "magnet", "ultrasonic", "syringe", "servo", "gears", "chassis", "battery"];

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
      setTilt({ x: 56 - dy * 8, z: -36 + dx * 14 });
    });
  }

  return (
    <>
      <section
        id="top"
        onPointerMove={onMove}
        onPointerLeave={() => setTilt({ x: 56, z: -36 })}
        className="grid-paper relative overflow-hidden"
      >
        {/* On wide screens the sizes follow the window height, so the headline, buttons and tags all fit without scrolling. */}
        <div className="relative mx-auto grid max-w-7xl items-center gap-8 px-5 pb-10 pt-8 lg:grid-cols-[1.12fr_0.88fr] lg:pb-[clamp(1.5rem,4vh,3rem)] lg:pt-[clamp(1rem,4vh,3rem)]">
          <div>
            <div className="flex flex-wrap gap-2.5">
              <span className="sticker bg-sun">STEM kits for ages 10 to 14</span>
              <span className="sticker bg-white">
                <span className="h-2 w-2 rounded-full bg-ship" /> Launching in India
              </span>
            </div>
            <h1 className="mt-4 text-5xl font-extrabold leading-[1] sm:text-6xl lg:mt-[clamp(0.75rem,2.5vh,1.5rem)] lg:text-[clamp(2.4rem,6.4vh,4rem)]">
              Build, experiment, invent.
              <br />
              Pay only for <span className="marker [--marker:var(--color-ship)]">what&apos;s new.</span>
            </h1>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-muted sm:text-lg lg:mt-[clamp(0.75rem,2.2vh,1.25rem)] lg:text-[clamp(0.95rem,2.3vh,1.15rem)]">
              An inventory-aware monthly STEM box for science, electronics, robotics and engineering. We track what your child
              already owns, so each box only sends the parts they&apos;re missing. Nothing gets bought twice, and an AI mentor helps
              with every build.
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-3 lg:mt-[clamp(1rem,3vh,2rem)]">
              <Link href="/waitlist" className="btn btn-primary !py-3 !text-base sm:!text-lg">
                Join the waitlist
              </Link>
              <a href="#how" className="btn btn-white !py-3 !text-base sm:!text-lg">
                See how it works &rarr;
              </a>
            </div>
            <div className="mt-5 flex flex-wrap gap-2.5 text-sm font-semibold lg:mt-[clamp(0.75rem,2.5vh,1.5rem)]">
              <span className="rounded-full border-2 border-ink bg-volt-tint px-3 py-1">One flat plan</span>
              <span className="rounded-full border-2 border-ink bg-ship-tint px-3 py-1">Inventory-aware boxes</span>
              <span className="rounded-full border-2 border-ink bg-own-tint px-3 py-1">AI mentor included</span>
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-lg lg:max-w-none">
            <div aria-hidden className="absolute inset-2 rotate-3 rounded-[2rem] border-[2.5px] border-ink bg-volt" />
            <div className="relative -rotate-1 rounded-[2rem] border-[2.5px] border-ink bg-volt-tint p-3 shadow-[6px_6px_0_var(--color-ink)]">
              <IsoScene
                items={ITEMS}
                showLab={false}
                boxLabel="Month 3 box"
                tiltX={tilt.x}
                rotZ={tilt.z}
                offset={narrow ? [-150, 110] : [-150, 105]}
                zoom={narrow ? 2 : 1.8}
                ariaLabel="A TinkerBase box with STEM kit parts floating above it"
              />
            </div>
            <span className="sticker float absolute -left-3 -top-3 bg-sun [--r:-6deg]">Only new parts!</span>
            <span className="sticker float absolute -right-3 bottom-16 bg-own text-white [--r:5deg]" style={{ animationDelay: "-1.5s" }}>
              Already yours &#10003;
            </span>
            <span className="sticker float absolute -bottom-3 left-8 bg-pink [--r:3deg]" style={{ animationDelay: "-3s" }}>
              AI mentor inside
            </span>
          </div>
        </div>
      </section>

      <div className="overflow-hidden border-y-[2.5px] border-ink bg-ink py-3 text-paper" aria-hidden>
        <div className="marquee flex w-max gap-8">
          {[...MARQUEE, ...MARQUEE].map((id, i) => (
            <span key={i} className="flex items-center gap-2 font-display text-lg font-bold">
              <PartIcon id={id} className="h-6 w-6 text-sun" />
              {PARTS[id].name}
              <span className="ml-6 text-ship">&#9679;</span>
            </span>
          ))}
        </div>
      </div>
    </>
  );
}
