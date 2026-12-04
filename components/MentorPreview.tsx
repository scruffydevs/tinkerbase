"use client";

import { useEffect, useState } from "react";
import type { PartId } from "@/lib/parts";
import { PARTS } from "@/lib/parts";
import { PartIcon } from "./PartIcon";
import { Reveal, useInView } from "./Reveal";

const CHAT = [
  { from: "kid", text: "My robot spins in circles instead of going straight." },
  { from: "mentor", text: "That usually means one motor is turning backwards. Which wheel spins the wrong way?" },
  { from: "kid", text: "The left one." },
  {
    from: "mentor",
    text: "Unplug the battery first. Then swap the left motor's two wires on the motor driver, OUT1 and OUT2, and try again.",
  },
];

const LAB: { id: PartId; status: "ok" | "next" }[] = [
  { id: "nano", status: "ok" },
  { id: "driver", status: "ok" },
  { id: "motor", status: "ok" },
  { id: "ultrasonic", status: "ok" },
  { id: "servo", status: "next" },
];

export function MentorPreview() {
  const { ref, inView } = useInView<HTMLDivElement>(0.4);
  const [shown, setShown] = useState(0);

  useEffect(() => {
    if (!inView || shown >= CHAT.length) return;
    const t = setTimeout(() => setShown((n) => n + 1), shown === 0 ? 300 : 1100);
    return () => clearTimeout(t);
  }, [inView, shown]);

  const typing = inView && shown < CHAT.length && CHAT[shown].from === "mentor";

  return (
    <section id="mentor" className="grid-night bg-night text-white">
      <div className="mx-auto grid max-w-6xl items-center gap-12 px-5 py-24 lg:grid-cols-[0.9fr_1.1fr]">
        <Reveal>
          <p className="eyebrow font-semibold text-ship">AI mentor</p>
          <h2 className="mt-3 text-4xl font-semibold tracking-tight sm:text-5xl">A teacher at home who knows the lab</h2>
          <p className="mt-4 text-lg leading-relaxed text-white/65">
            Kits usually end up in a drawer the first time something doesn&apos;t work. The mentor knows exactly which parts
            your child has and which project they&apos;re on, so its help fits what&apos;s on the table.
          </p>
          <ul className="mt-8 grid gap-3 text-sm text-white/80 sm:grid-cols-2">
            {["Explains why, not just what", "Circuit, steps and code together", "Debugs with your child", "Safety reminders built in"].map((t) => (
              <li key={t} className="flex items-center gap-2.5">
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-own/25 text-[11px] text-own">&#10003;</span>
                {t}
              </li>
            ))}
          </ul>
        </Reveal>

        <div ref={ref} className="grid gap-4 sm:grid-cols-[1fr_190px]">
          <div className="rounded-3xl border border-white/10 bg-night-2 p-5" aria-label="Example conversation with the mentor">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <p className="text-sm font-semibold">Mentor</p>
              <span className="font-mono text-[11px] text-white/45">Example conversation</span>
            </div>
            <ol className="mt-4 flex min-h-[280px] flex-col gap-3">
              {CHAT.slice(0, shown).map((m, i) => (
                <li key={i} className={`fade-up flex ${m.from === "kid" ? "justify-end" : "justify-start"}`}>
                  <p
                    className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-sm leading-snug ${
                      m.from === "kid" ? "rounded-br-md bg-white text-ink" : "rounded-bl-md bg-white/8 text-white/90 ring-1 ring-white/10"
                    }`}
                  >
                    {m.text}
                  </p>
                </li>
              ))}
              {typing && (
                <li className="flex gap-1 px-2 py-2" aria-label="Mentor is typing">
                  {[0, 1, 2].map((d) => (
                    <span
                      key={d}
                      className="h-1.5 w-1.5 rounded-full bg-white/70"
                      style={{ animation: "blink 1.2s infinite", animationDelay: `${d * 0.15}s` }}
                    />
                  ))}
                </li>
              )}
            </ol>
          </div>

          <div className="rounded-3xl border border-white/10 bg-night-2 p-5">
            <p className="text-sm font-semibold">Lab check</p>
            <p className="mt-1 text-xs text-white/45">Obstacle-avoiding robot</p>
            <ul className="mt-4 space-y-3">
              {LAB.map((p) => (
                <li key={p.id} className="flex items-center gap-2.5 text-sm">
                  <PartIcon id={p.id} className={`h-6 w-6 ${p.status === "ok" ? "text-own" : "text-ship"}`} />
                  <span className="flex-1 text-white/80">{PARTS[p.id].short}</span>
                  <span className={`font-mono text-[10px] ${p.status === "ok" ? "text-own" : "text-ship"}`}>
                    {p.status === "ok" ? "IN LAB" : "NEXT BOX"}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
