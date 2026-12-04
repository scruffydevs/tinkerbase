"use client";

import { Reveal, useInView } from "./Reveal";

// Parts each month's projects need, split into what ships and what the lab already has. Example path, no prices.
const MONTHS = [
  { m: "M1", ships: 6, reused: 0 },
  { m: "M2", ships: 3, reused: 3 },
  { m: "M3", ships: 3, reused: 4 },
  { m: "M4", ships: 2, reused: 5 },
  { m: "M5", ships: 2, reused: 5 },
  { m: "M6", ships: 1, reused: 7 },
];
const MAX = 8;

function Chart() {
  const { ref, inView } = useInView<HTMLDivElement>(0.35);
  return (
    <div ref={ref} className="rounded-3xl border border-line bg-surface p-6 sm:p-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-lg font-semibold tracking-tight">Parts each month&apos;s projects need</p>
          <p className="mt-1 text-sm text-muted">Each bar is a complete kit. Only the orange part ships.</p>
        </div>
        <div className="flex gap-4 text-xs text-muted">
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm bg-ship" /> Ships
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm bg-own/70" /> Already in the lab
          </span>
        </div>
      </div>

      <div className="mt-8 grid h-56 grid-cols-6 items-end gap-3 sm:gap-5" role="img" aria-label="Over six months the parts that ship fall from six to one, while parts reused from the lab rise from zero to seven.">
        {MONTHS.map((d, i) => (
          <div key={d.m} className="flex h-full flex-col items-center justify-end gap-2">
            <div className="flex w-full max-w-14 flex-col justify-end overflow-hidden rounded-lg" style={{ height: "100%" }}>
              <div
                className="w-full bg-own/70 transition-[height] duration-700 ease-out"
                style={{ height: inView ? `${(d.reused / MAX) * 100}%` : "0%", transitionDelay: `${i * 90 + 250}ms` }}
              />
              <div
                className="relative w-full bg-ship transition-[height] duration-700 ease-out"
                style={{ height: inView ? `${(d.ships / MAX) * 100}%` : "0%", transitionDelay: `${i * 90}ms` }}
              >
                <span className="absolute inset-x-0 top-1 text-center font-mono text-xs font-semibold text-white">{d.ships}</span>
              </div>
            </div>
            <span className="font-mono text-xs text-muted">{d.m}</span>
          </div>
        ))}
      </div>
      <p className="mt-5 text-xs text-muted">Example learning path. Final projects and boxes may differ.</p>
    </div>
  );
}

const PLAN = ["AI mentor for every build", "Guided project path, step by step", "Progress updates for parents"];

const BENEFITS = [
  { t: "Fair on your wallet", d: "No repeat purchases and no piles of unused parts." },
  { t: "Safe by design", d: "Low-voltage projects on USB and AA batteries. No mains power, no soldering." },
  { t: "No expertise needed", d: "The mentor answers the questions, so you don't have to know electronics." },
  { t: "Real skills", d: "Children build, debug and invent with real hardware." },
];

export function Model() {
  return (
    <section id="model" className="mx-auto max-w-6xl px-5 py-24">
      <Reveal className="max-w-2xl">
        <p className="eyebrow font-semibold text-ship">The model</p>
        <h2 className="mt-3 text-4xl font-semibold tracking-tight sm:text-5xl">One flat plan. Parts only when they&apos;re new.</h2>
        <p className="mt-4 text-lg leading-relaxed text-muted">
          Most kits ship a complete set every time, including parts your child already owns. TinkerBase keeps track of the
          lab at home, so each box is built for your child.
        </p>
      </Reveal>

      <div className="mt-12 grid items-stretch gap-3 md:grid-cols-[1fr_auto_1fr_auto_1fr]">
        <Reveal className="rounded-3xl border border-line bg-surface p-6">
          <p className="font-mono text-xs text-muted">01</p>
          <p className="mt-2 text-xl font-semibold">Flat monthly plan</p>
          <ul className="mt-4 space-y-2 text-sm text-muted">
            {PLAN.map((p) => (
              <li key={p} className="flex gap-2">
                <span className="text-ink">&#8226;</span>
                {p}
              </li>
            ))}
          </ul>
        </Reveal>
        <span aria-hidden className="hidden self-center font-mono text-3xl text-muted md:block">
          +
        </span>
        <Reveal delay={120} className="rounded-3xl border border-ship/40 bg-ship-tint p-6">
          <p className="font-mono text-xs text-ship">02</p>
          <p className="mt-2 text-xl font-semibold">Only the new parts</p>
          <p className="mt-4 text-sm leading-relaxed text-muted">
            Each box holds just what this month&apos;s projects need and your child&apos;s lab doesn&apos;t have yet.
          </p>
        </Reveal>
        <span aria-hidden className="hidden self-center font-mono text-3xl text-muted md:block">
          =
        </span>
        <Reveal delay={240} className="rounded-3xl bg-night p-6 text-white">
          <p className="font-mono text-xs text-white/50">03</p>
          <p className="mt-2 text-xl font-semibold">A box that shrinks</p>
          <p className="mt-4 text-sm leading-relaxed text-white/65">
            As the lab grows, fewer parts ship each month. You pay for the learning, not for the same parts again.
          </p>
        </Reveal>
      </div>

      <div className="mt-6">
        <Chart />
      </div>

      <div className="mt-16 grid gap-x-8 gap-y-6 sm:grid-cols-2 lg:grid-cols-4">
        {BENEFITS.map((b, i) => (
          <Reveal key={b.t} delay={i * 80}>
            <p className="font-semibold">{b.t}</p>
            <p className="mt-1.5 text-sm leading-relaxed text-muted">{b.d}</p>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
