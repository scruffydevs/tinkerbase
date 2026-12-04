"use client";

import { Reveal, useInView } from "./Reveal";

// Parts each month's projects need, split into what ships and what the lab already has. Example path, no prices.
const MONTHS = [
  { m: "Month 1", ships: 6, reused: 0 },
  { m: "Month 2", ships: 3, reused: 3 },
  { m: "Month 3", ships: 3, reused: 4 },
  { m: "Month 4", ships: 2, reused: 5 },
  { m: "Month 5", ships: 2, reused: 5 },
  { m: "Month 6", ships: 1, reused: 7 },
];
const MAX = 8;

function Chart() {
  const { ref, inView } = useInView<HTMLDivElement>(0.35);
  return (
    <div ref={ref} className="card p-6 sm:p-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h3 className="text-2xl font-extrabold">Watch the box shrink</h3>
          <p className="mt-1 text-muted">Each bar is everything that month&apos;s projects need. Only the orange part ships.</p>
        </div>
        <div className="flex gap-2 text-sm font-semibold">
          <span className="flex items-center gap-1.5 rounded-full border-2 border-ink px-3 py-1">
            <span className="h-3 w-3 rounded-full border-2 border-ink bg-ship" /> Ships
          </span>
          <span className="flex items-center gap-1.5 rounded-full border-2 border-ink px-3 py-1">
            <span className="h-3 w-3 rounded-full border-2 border-ink bg-own" /> Already yours
          </span>
        </div>
      </div>

      <div
        className="mt-8 grid h-64 grid-cols-6 items-end gap-2 sm:gap-6"
        role="img"
        aria-label="Over six months the parts that ship fall from six to one, while parts reused from the lab rise from zero to seven."
      >
        {MONTHS.map((d, i) => (
          <div key={d.m} className="flex h-full flex-col items-center justify-end gap-2">
            <div
              className="flex w-full max-w-16 flex-col justify-end overflow-hidden rounded-xl border-[2.5px] border-ink bg-paper transition-[height] duration-700"
              style={{ height: inView ? `${((d.ships + d.reused) / MAX) * 100}%` : "6%", transitionDelay: `${i * 90}ms` }}
            >
              <div className="w-full bg-own" style={{ height: `${(d.reused / (d.ships + d.reused)) * 100}%` }} />
              <div className="relative w-full border-t-[2.5px] border-ink bg-ship" style={{ height: `${(d.ships / (d.ships + d.reused)) * 100}%` }}>
                <span className="absolute inset-x-0 top-1 text-center font-display text-sm font-extrabold text-white">{d.ships}</span>
              </div>
            </div>
            <span className="text-center font-display text-xs font-bold sm:text-sm">{d.m}</span>
          </div>
        ))}
      </div>
      <p className="mt-5 text-sm text-muted">Example learning path. Final projects and boxes may differ.</p>
    </div>
  );
}

const BENEFITS = [
  { t: "Fair on your wallet", d: "No repeat purchases and no piles of unused parts.", bg: "bg-sun-tint", icon: "₹" },
  { t: "Safe by design", d: "Low-voltage projects on USB and AA batteries. No mains power, no soldering.", bg: "bg-own-tint", icon: "✓" },
  { t: "No expertise needed", d: "The mentor answers the questions, so you don't need to know science or electronics.", bg: "bg-volt-tint", icon: "?" },
  { t: "Real skills", d: "Kids experiment, build and invent with real parts, not just screens.", bg: "bg-ship-tint", icon: "⚡" },
];

export function Model() {
  return (
    <section id="model" className="border-b-[2.5px] border-ink">
      <div className="mx-auto max-w-6xl px-5 py-24">
        <Reveal className="max-w-3xl">
          <span className="sticker bg-white text-ship">The model</span>
          <h2 className="mt-5 text-4xl font-extrabold leading-[1.05] sm:text-6xl">
            One flat plan. Parts only when <span className="marker">they&apos;re new.</span>
          </h2>
          <p className="mt-5 text-lg leading-relaxed text-muted sm:text-xl">
            Most kits send a full set every time, even the parts your child already has. TinkerBase remembers the lab at home,
            so every box is made just for your child.
          </p>
        </Reveal>

        <div className="mt-12 grid items-center gap-5 md:grid-cols-[1fr_auto_1fr_auto_1fr]">
          <Reveal className="card h-full -rotate-1 bg-white p-6">
            <span className="sticker bg-volt-tint !text-xs">Every month</span>
            <h3 className="mt-4 text-2xl font-extrabold">Flat monthly plan</h3>
            <ul className="mt-3 space-y-2 text-muted">
              <li>&#10022; AI mentor for every build</li>
              <li>&#10022; Guided projects, step by step</li>
              <li>&#10022; Progress updates for parents</li>
            </ul>
          </Reveal>
          <span aria-hidden className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border-[2.5px] border-ink bg-sun font-display text-3xl font-extrabold">
            +
          </span>
          <Reveal delay={120} className="card h-full rotate-1 bg-ship p-6 text-white">
            <span className="sticker bg-white !text-xs text-ink">Only what&apos;s missing</span>
            <h3 className="mt-4 text-2xl font-extrabold">The new parts</h3>
            <p className="mt-3 leading-relaxed text-white/90">
              Each box holds just what this month&apos;s projects need and your child&apos;s lab doesn&apos;t have yet.
            </p>
          </Reveal>
          <span aria-hidden className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border-[2.5px] border-ink bg-sun font-display text-3xl font-extrabold">
            =
          </span>
          <Reveal delay={240} className="card h-full -rotate-1 bg-own p-6 text-white">
            <span className="sticker bg-white !text-xs text-ink">The result</span>
            <h3 className="mt-4 text-2xl font-extrabold">A box that shrinks</h3>
            <p className="mt-3 leading-relaxed text-white/90">
              As the lab grows, fewer parts ship. You pay for the learning, not for the same parts again.
            </p>
          </Reveal>
        </div>

        <div className="mt-10">
          <Chart />
        </div>

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {BENEFITS.map((b, i) => (
            <Reveal key={b.t} delay={i * 80} className={`card p-5 ${b.bg}`}>
              <span aria-hidden className="flex h-10 w-10 items-center justify-center rounded-full border-[2.5px] border-ink bg-white font-display text-lg font-extrabold">
                {b.icon}
              </span>
              <h3 className="mt-3 text-lg font-extrabold">{b.t}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-muted">{b.d}</p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
