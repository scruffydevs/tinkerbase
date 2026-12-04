"use client";

import { useEffect, useRef, useState } from "react";
import type { PartId } from "@/lib/parts";
import { IsoScene, type SceneItem } from "./IsoScene";

// Scroll-driven story: as the visitor scrolls, three months play out on the 3D workbench.

type Placement = Pick<SceneItem, "zone" | "slot" | "state">;

const INSTANCES: { key: string; part: PartId }[] = [
  { key: "nano", part: "nano" },
  { key: "breadboard", part: "breadboard" },
  { key: "wires", part: "wires" },
  { key: "led", part: "led" },
  { key: "resistor", part: "resistor" },
  { key: "ldr", part: "ldr" },
  { key: "driver", part: "driver" },
  { key: "motor1", part: "motor" },
  { key: "ultrasonic", part: "ultrasonic" },
  { key: "motor2", part: "motor" },
  { key: "chassis", part: "chassis" },
  { key: "servo", part: "servo" },
];

const M1 = ["nano", "breadboard", "wires", "led", "resistor", "ldr"];
const M2 = ["driver", "motor1", "ultrasonic"];
const M3 = ["motor2", "chassis", "servo"];

function hiddenAt(key: string): Placement {
  const list = M2.includes(key) ? M2 : M3.includes(key) ? M3 : M1;
  return { zone: "hidden", slot: list.indexOf(key), state: "new" };
}

const STEPS: {
  eyebrow: string;
  title: string;
  body: string;
  ships: number;
  reused: number;
  layout: (key: string) => Placement;
}[] = [
  {
    eyebrow: "Month 1",
    title: "The first box has everything",
    body: "A board, a breadboard, wires, lights and a sensor. It's the biggest box you'll get, because the lab starts empty.",
    ships: 6,
    reused: 0,
    layout: (k) => (M1.includes(k) ? { zone: "box", slot: M1.indexOf(k), state: "new" } : hiddenAt(k)),
  },
  {
    eyebrow: "After Month 1",
    title: "Every part joins the lab",
    body: "TinkerBase records each part as it arrives. There's nothing for you or your child to tick or type.",
    ships: 0,
    reused: 0,
    layout: (k) => (M1.includes(k) ? { zone: "lab", slot: M1.indexOf(k), state: "idle" } : hiddenAt(k)),
  },
  {
    eyebrow: "Month 2 · Motors and distance",
    title: "Half of it is already yours",
    body: "This month's projects need six parts. Three are already on the shelf, so only the other three ship.",
    ships: 3,
    reused: 3,
    layout: (k) => {
      if (M1.includes(k)) return { zone: "lab", slot: M1.indexOf(k), state: ["nano", "breadboard", "wires"].includes(k) ? "reused" : "idle" };
      if (M2.includes(k)) return { zone: "box", slot: M2.indexOf(k), state: "new" };
      return hiddenAt(k);
    },
  },
  {
    eyebrow: "Month 3 · Build a robot",
    title: "The box keeps getting smaller",
    body: "The lab already holds the brain, the motor driver, a motor and the distance sensor. Only the chassis, a second motor and a servo ship.",
    ships: 3,
    reused: 4,
    layout: (k) => {
      const lab = [...M1, ...M2];
      if (lab.includes(k))
        return { zone: "lab", slot: lab.indexOf(k), state: ["nano", "driver", "motor1", "ultrasonic"].includes(k) ? "reused" : "idle" };
      return { zone: "box", slot: M3.indexOf(k), state: "new" };
    },
  },
];

export function ScrollStory() {
  const section = useRef<HTMLElement>(null);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const el = section.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const total = rect.height - window.innerHeight;
      setProgress(Math.min(1, Math.max(0, -rect.top / Math.max(1, total))));
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);

  const step = Math.min(STEPS.length - 1, Math.floor(progress * STEPS.length));
  const current = STEPS[step];
  const items: SceneItem[] = INSTANCES.map((inst) => ({ ...inst, ...current.layout(inst.key) }));
  const labCount = step === 0 ? 0 : step === 3 ? 9 : 6;

  return (
    <section id="how" ref={section} className="relative" style={{ height: `${STEPS.length * 90 + 30}vh` }}>
      <div className="sticky top-0 flex h-[100svh] flex-col justify-center overflow-hidden">
        <div className="mx-auto grid w-full max-w-6xl items-center gap-6 px-5 pt-16 lg:grid-cols-[0.8fr_1.2fr] lg:gap-10 lg:pt-0">
          <div className="order-2 lg:order-1">
            <p className="eyebrow font-semibold text-ship">How the box is built</p>
            <div className="relative mt-3 min-h-[240px] sm:min-h-[225px] lg:min-h-[250px]">
              {STEPS.map((s, i) => (
                <div
                  key={s.title}
                  aria-hidden={i !== step}
                  className="absolute inset-0 transition-all duration-500"
                  style={{ opacity: i === step ? 1 : 0, transform: `translateY(${(i - step) * 14}px)` }}
                >
                  <p className="font-mono text-sm text-muted">{s.eyebrow}</p>
                  <h2 className="mt-1 text-3xl font-semibold tracking-tight sm:text-4xl">{s.title}</h2>
                  <p className="mt-3 max-w-md text-base leading-relaxed text-muted sm:text-lg">{s.body}</p>
                </div>
              ))}
            </div>

            <dl className="mt-2 grid max-w-md grid-cols-3 gap-2">
              <div className="rounded-xl border border-line bg-surface px-3 py-2.5">
                <dt className="text-xs text-muted">Ships</dt>
                <dd className="font-mono text-2xl font-semibold text-ship tabular-nums">{current.ships}</dd>
              </div>
              <div className="rounded-xl border border-line bg-surface px-3 py-2.5">
                <dt className="text-xs text-muted">Reused</dt>
                <dd className="font-mono text-2xl font-semibold text-own tabular-nums">{current.reused}</dd>
              </div>
              <div className="rounded-xl border border-line bg-surface px-3 py-2.5">
                <dt className="text-xs text-muted">In the lab</dt>
                <dd className="font-mono text-2xl font-semibold tabular-nums">{labCount}</dd>
              </div>
            </dl>

            <div className="mt-6 flex max-w-md gap-1.5" aria-hidden>
              {STEPS.map((s, i) => (
                <span key={s.title} className="h-1 flex-1 overflow-hidden rounded-full bg-line">
                  <span
                    className="block h-full rounded-full bg-ink transition-[width] duration-300"
                    style={{ width: `${Math.min(100, Math.max(0, (progress * STEPS.length - i) * 100))}%` }}
                  />
                </span>
              ))}
            </div>
            <p className="mt-2 font-mono text-xs text-muted">Scroll to play &middot; Example boxes</p>
          </div>

          <div className="order-1 lg:order-2">
            <IsoScene
              items={items}
              ariaLabel={`${current.eyebrow}: ${current.ships} parts ship in the box and ${current.reused} are reused from the lab.`}
            />
            <div className="-mt-2 flex justify-center gap-5 text-xs text-muted">
              <span className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-sm bg-ship" /> Ships in the box
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-sm bg-own" /> Already in your lab
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
