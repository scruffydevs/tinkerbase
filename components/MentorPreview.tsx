"use client";

import { useEffect, useState } from "react";
import type { PartId } from "@/lib/parts";
import { PARTS } from "@/lib/parts";
import { BlueprintStudio } from "./BlueprintStudio";
import { PartIcon } from "./PartIcon";
import { Reveal, useInView } from "./Reveal";

const CHAT = [
  { from: "kid", text: "My robot spins in circles instead of going straight 😩" },
  { from: "mentor", text: "That usually means one motor is turning backwards. Which wheel spins the wrong way?" },
  { from: "kid", text: "The left one!" },
  {
    from: "mentor",
    text: "Unplug the battery first. Then swap the left motor's two wires on the motor driver (OUT1 and OUT2) and try again.",
  },
];

const LAB: { id: PartId; status: "ok" | "next" }[] = [
  { id: "nano", status: "ok" },
  { id: "driver", status: "ok" },
  { id: "motor", status: "ok" },
  { id: "ultrasonic", status: "ok" },
  { id: "servo", status: "next" },
];

const POINTS = ["Explains why, not just what", "Circuit, steps and code together", "Debugs with your child", "Safety reminders built in"];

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
    <section id="mentor" className="grid-night border-b-[2.5px] border-ink bg-ink text-white">
      <div className="mx-auto max-w-6xl px-5 py-24">
      <div className="grid items-center gap-12 lg:grid-cols-[0.9fr_1.1fr]">
        <Reveal>
          <span className="sticker bg-pink text-ink">AI mentor</span>
          <h2 className="mt-5 text-4xl font-extrabold leading-[1.05] sm:text-6xl">
            A teacher at home who <span className="text-sun">knows the lab</span>
          </h2>
          <p className="mt-5 text-lg leading-relaxed text-white/75">
            Kits usually end up in a drawer the first time something doesn&apos;t work. The mentor knows exactly which parts
            your child has and which project they&apos;re on, so its help fits what&apos;s on the table.
          </p>
          <ul className="mt-8 grid gap-3 sm:grid-cols-2">
            {POINTS.map((t) => (
              <li key={t} className="flex items-center gap-2.5 font-semibold">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 border-white bg-own text-xs">
                  &#10003;
                </span>
                {t}
              </li>
            ))}
          </ul>
        </Reveal>

        <div ref={ref} className="grid gap-5 text-ink sm:grid-cols-[1fr_200px]">
          <div className="rounded-[1.25rem] border-[2.5px] border-white bg-paper p-5 shadow-[6px_6px_0_var(--color-ship)]" aria-label="Example conversation with the mentor">
            <div className="flex items-center justify-between border-b-2 border-dashed border-ink/20 pb-3">
              <p className="flex items-center gap-2 font-display text-lg font-extrabold">
                <span className="h-3 w-3 rounded-full border-2 border-ink bg-own" /> Your mentor
              </p>
              <span className="sticker bg-sun !px-2.5 !py-0.5 !text-[0.7rem] !shadow-none">Example chat</span>
            </div>
            <ol className="mt-4 flex min-h-[290px] flex-col gap-3">
              {CHAT.slice(0, shown).map((m, i) => (
                <li key={i} className={`fade-up flex ${m.from === "kid" ? "justify-end" : "justify-start"}`}>
                  <p
                    className={`max-w-[85%] rounded-2xl border-2 border-ink px-4 py-2.5 text-[0.95rem] leading-snug ${
                      m.from === "kid" ? "rounded-br-sm bg-sun" : "rounded-bl-sm bg-volt-tint"
                    }`}
                  >
                    {m.text}
                  </p>
                </li>
              ))}
              {typing && (
                <li className="flex w-fit gap-1.5 rounded-2xl border-2 border-ink bg-volt-tint px-4 py-3" aria-label="Mentor is typing">
                  {[0, 1, 2].map((d) => (
                    <span key={d} className="h-2 w-2 rounded-full bg-ink" style={{ animation: "blink 1.2s infinite", animationDelay: `${d * 0.15}s` }} />
                  ))}
                </li>
              )}
            </ol>
          </div>

          <div className="h-fit rounded-[1.25rem] border-[2.5px] border-white bg-own-tint p-5 shadow-[6px_6px_0_var(--color-sun)]">
            <p className="font-display text-lg font-extrabold">Lab check</p>
            <p className="text-xs font-semibold text-muted">Obstacle-avoiding robot</p>
            <ul className="mt-4 space-y-2.5">
              {LAB.map((p) => (
                <li key={p.id} className="flex items-center gap-2 text-sm font-semibold">
                  <span
                    className={`flex h-8 w-8 items-center justify-center rounded-lg border-2 border-ink ${
                      p.status === "ok" ? "bg-own text-white" : "bg-ship text-white"
                    }`}
                  >
                    <PartIcon id={p.id} className="h-5 w-5" />
                  </span>
                  <span className="flex-1">{PARTS[p.id].short}</span>
                  <span className="text-[10px] font-extrabold">{p.status === "ok" ? "IN LAB" : "NEXT BOX"}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
      <BlueprintStudio />
      </div>
    </section>
  );
}
