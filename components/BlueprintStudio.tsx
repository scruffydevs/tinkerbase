"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { PARTS, PROJECTS, type PartId, type Project } from "@/lib/parts";
import { ProjectArt, type ArtMode } from "./ProjectArt";
import { useInView } from "./Reveal";

// Demo of the mentor drafting a blueprint on request. Requests are matched to the example project library;
// nothing is sent to an AI model.

const KEYWORDS: Record<string, string[]> = {
  traffic: ["traffic", "signal", "stoplight"],
  solar: ["solar", "sun", "fan", "windmill"],
  hydraulic: ["hydraulic", "syringe", "arm", "lift", "jcb", "digger"],
  crane: ["crane", "magnet", "electromagnet", "pick up"],
  chemistry: ["chemistry", "colour", "color", "acid", "ph", "potion", "indicator"],
  alarm: ["alarm", "distance", "ultrasonic", "buzzer", "parking", "beep", "security"],
  obstacle: ["obstacle", "robot", "car", "avoid", "rover"],
  line: ["line", "follow", "track"],
};

const SUGGESTIONS: { id: string; ask: string }[] = [
  { id: "solar", ask: "a solar-powered fan" },
  { id: "hydraulic", ask: "a hydraulic arm" },
  { id: "crane", ask: "a magnet crane" },
  { id: "chemistry", ask: "a colour-changing potion" },
  { id: "traffic", ask: "a traffic light" },
  { id: "alarm", ask: "a parking alarm" },
  { id: "obstacle", ask: "a robot that avoids walls" },
  { id: "line", ask: "a line-following robot" },
];

function match(text: string): Project | null {
  const t = text.toLowerCase();
  // "line" beats "robot", so check the more specific projects first
  const order = ["line", "hydraulic", "crane", "solar", "chemistry", "alarm", "traffic", "obstacle"];
  for (const id of order) {
    if (KEYWORDS[id].some((k) => t.includes(k))) return PROJECTS.find((p) => p.id === id) ?? null;
  }
  return null;
}

type Status = "idle" | "drafting" | "done";

export function BlueprintStudio() {
  const { ref, inView } = useInView<HTMLDivElement>(0.3);
  const [text, setText] = useState("");
  const [request, setRequest] = useState("");
  const [project, setProject] = useState<Project | null>(null);
  const [status, setStatus] = useState<Status>("idle");
  const [miss, setMiss] = useState(false);
  const [mode, setMode] = useState<ArtMode>("blueprint");
  const [run, setRun] = useState(0);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const started = useRef(false);

  function ask(raw: string) {
    const q = raw.trim();
    if (!q) return;
    started.current = true;
    const found = match(q);
    setRequest(q);
    setText("");
    clearTimeout(timer.current);
    if (!found) {
      setMiss(true);
      setStatus(project ? "done" : "idle");
      return;
    }
    setMiss(false);
    setStatus("drafting");
    setMode("blueprint");
    timer.current = setTimeout(() => {
      setProject(found);
      setRun((n) => n + 1);
      setStatus("done");
    }, 1100);
  }

  // Draw a first blueprint the first time the studio scrolls into view.
  useEffect(() => {
    if (inView && !started.current) {
      started.current = true;
      ask("Can you draw me a solar-powered fan?");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inView]);

  useEffect(() => () => clearTimeout(timer.current), []);

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    ask(text);
  }

  const parts = project ? (Object.entries(project.needs) as [PartId, number][]) : [];

  return (
    <div ref={ref} className="mt-16 rounded-[1.5rem] border-[2.5px] border-white bg-paper p-5 text-ink shadow-[8px_8px_0_var(--color-volt)] sm:p-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="max-w-xl">
          <span className="sticker bg-sun">&#9998; Blueprint studio</span>
          <h3 className="mt-4 text-3xl font-extrabold sm:text-4xl">Ask the mentor to draw it</h3>
          <p className="mt-2 text-muted">
            Type an idea or pick one. The mentor drafts a blueprint, lists the parts and the steps, then shows it working.
          </p>
        </div>
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-[0.85fr_1.15fr] lg:items-start">
        <div className="flex flex-col gap-4 lg:col-start-1 lg:row-start-1">
          <form onSubmit={onSubmit} className="flex gap-2">
            <label htmlFor="bp-ask" className="sr-only">
              What do you want to build?
            </label>
            <input
              id="bp-ask"
              value={text}
              onChange={(e) => setText(e.target.value)}
              maxLength={80}
              placeholder="I want to build a…"
              className="min-w-0 flex-1 rounded-full border-[2.5px] border-ink bg-white px-4 py-2.5 focus:bg-sun-tint focus:outline-none"
            />
            <button type="submit" disabled={status === "drafting" || !text.trim()} className="btn btn-primary !px-4 !py-2.5 !text-base">
              Draw it
            </button>
          </form>

          <div className="flex flex-wrap gap-2" aria-label="Ideas to try">
            {SUGGESTIONS.map((s) => (
              <button
                key={s.id}
                type="button"
                disabled={status === "drafting"}
                onClick={() => ask(`Can you draw me ${s.ask}?`)}
                className={`rounded-full border-2 border-ink px-3 py-1 text-sm font-semibold transition-colors disabled:opacity-50 ${
                  project?.id === s.id ? "bg-ink text-white" : "bg-white hover:bg-sun-tint"
                }`}
              >
                {s.ask}
              </button>
            ))}
          </div>

        </div>

        <div className="flex flex-col gap-3 lg:col-start-2 lg:row-span-2 lg:row-start-1">
          <div
            className={`relative overflow-hidden rounded-2xl border-[2.5px] border-ink ${
              mode === "blueprint" ? "blueprint-paper" : "grid-paper bg-sun-tint"
            }`}
          >
            {status === "drafting" && (
              <div className="absolute inset-0 z-10 flex items-center justify-center">
                <span aria-hidden className="absolute inset-x-0 h-0.5 bg-white/80 shadow-[0_0_12px_white]" style={{ animation: "scan 1.1s linear infinite" }} />
                <span className="font-mono text-sm uppercase tracking-widest text-white">Drafting&hellip;</span>
              </div>
            )}
            {project && status !== "drafting" ? (
              <ProjectArt key={`${project.id}-${mode}-${run}`} id={project.id} mode={mode} className="block h-auto w-full" />
            ) : (
              <div className="aspect-[320/200]" />
            )}
            {project && status !== "drafting" && (
              <div
                className={`absolute bottom-2 right-2 border px-2.5 py-1.5 font-mono text-[9px] uppercase leading-tight tracking-wider sm:text-[10px] ${
                  mode === "blueprint" ? "border-white/70 bg-[#1f4fd6] text-white" : "border-ink bg-white text-ink"
                }`}
              >
                <p>Project: {project.name}</p>
                <p>
                  {project.category} &middot; Sheet 1 of 1 &middot; TinkerBase
                </p>
              </div>
            )}
          </div>

          {project && status !== "drafting" && (
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setMode("blueprint")}
                className={`btn !px-4 !py-2 !text-sm ${mode === "blueprint" ? "bg-volt text-white" : "btn-white"}`}
              >
                Blueprint
              </button>
              <button
                type="button"
                onClick={() => setMode("live")}
                className={`btn !px-4 !py-2 !text-sm ${mode === "live" ? "btn-primary" : "btn-white"}`}
              >
                &#9654; See it work
              </button>
              <button type="button" onClick={() => setRun((n) => n + 1)} className="btn btn-white !px-4 !py-2 !text-sm">
                &#8635; Redraw
              </button>
            </div>
          )}

          {project && (
            <div className="rounded-2xl border-[2.5px] border-ink bg-white p-4">
              <p className="font-display font-extrabold">Parts list</p>
              <ul className="mt-2 flex flex-wrap gap-2">
                {parts.map(([id, n]) => (
                  <li key={id} className="rounded-full border-2 border-ink bg-paper px-3 py-1 text-sm font-semibold">
                    {n > 1 ? `${n} × ` : ""}
                    {PARTS[id].name}
                  </li>
                ))}
              </ul>
            </div>
          )}
          <p className="text-xs text-muted">
            Demo: these blueprints come from our example projects. The real mentor will draft them around your child&apos;s own
            parts.
          </p>
        </div>

        <div className="flex flex-col gap-4 lg:col-start-1 lg:row-start-2">
          <ol className="flex flex-col gap-3 rounded-2xl border-[2.5px] border-ink bg-white p-4" aria-live="polite">
            {request ? (
              <li className="fade-up flex justify-end" key={`q-${request}`}>
                <p className="max-w-[85%] rounded-2xl rounded-br-sm border-2 border-ink bg-sun px-4 py-2 text-[0.95rem]">{request}</p>
              </li>
            ) : (
              <li className="text-sm text-muted">Your request appears here.</li>
            )}
            {status === "drafting" && (
              <li className="flex w-fit items-center gap-2 rounded-2xl border-2 border-ink bg-volt-tint px-4 py-2 text-sm font-semibold">
                Drafting your blueprint
                {[0, 1, 2].map((d) => (
                  <span key={d} className="h-1.5 w-1.5 rounded-full bg-ink" style={{ animation: "blink 1.2s infinite", animationDelay: `${d * 0.15}s` }} />
                ))}
              </li>
            )}
            {miss && (
              <li className="fade-up">
                <p className="max-w-[90%] rounded-2xl rounded-bl-sm border-2 border-ink bg-volt-tint px-4 py-2 text-[0.95rem]">
                  I can&apos;t draft that one yet. Try one of the ideas above, like a solar fan or a hydraulic arm.
                </p>
              </li>
            )}
            {status === "done" && project && !miss && (
              <li className="fade-up" key={`a-${run}`}>
                <p className="max-w-[90%] rounded-2xl rounded-bl-sm border-2 border-ink bg-volt-tint px-4 py-2 text-[0.95rem]">
                  Here&apos;s a blueprint for the <strong>{project.name}</strong>. It&apos;s a {project.category.toLowerCase()} project:{" "}
                  {project.blurb.toLowerCase()}. Press <strong>See it work</strong> to watch it run.
                </p>
              </li>
            )}
          </ol>

          {project && (
            <div key={`steps-${run}`} className="rounded-2xl border-[2.5px] border-ink bg-white p-4">
              <p className="font-display font-extrabold">Steps</p>
              <ol className="mt-2 space-y-2">
                {project.steps.map((s, i) => (
                  <li key={s} className="fade-up flex gap-2.5 text-sm" style={{ animationDelay: `${0.4 + i * 0.35}s` }}>
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 border-ink bg-sun text-xs font-extrabold">
                      {i + 1}
                    </span>
                    {s}
                  </li>
                ))}
              </ol>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
