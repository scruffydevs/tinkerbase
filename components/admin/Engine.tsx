"use client";

import { useState, type FormEvent, type ReactNode } from "react";
import { fmtDateTime, pct } from "@/lib/admin/format";
import type { AdminData } from "@/lib/admin/data";
import { MemoryStore, buildContext, buildPrompt, createGate, decide, ingest, rulesReader, type Candidate, type Context, type IngestResult } from "@/lib/memory";
import { grounded } from "@/lib/memory/text";
import { Badge, Panel, TierBadge } from "./ui";
import type { Act } from "./ChildView";

// A live look at the memory pipeline. Type something a child might say, and watch each stage of the engine handle it.
// It runs on a copy of the child's memory, so nothing changes until you press "Save to this child".

const SAMPLES = ["I love robots and space.", "I don't like reading long instructions.", "I get confused by the motor driver.", "I finished the solar fan.", "I learn best with pictures."];

type Run = {
  childId: string; speaker: "child" | "parent"; text: string; question: string;
  masked: string; found: (Candidate & { grounded: number })[];
  decisions: { text: string; action: string; target: string | null }[];
  result: IngestResult; ctx: Context; prompt: ReturnType<typeof buildPrompt>; at: string;
};

function Stage({ n, title, why, children }: { n: number; title: string; why: string; children: ReactNode }) {
  return (
    <li className="relative rounded-xl border-2 border-ink bg-white p-4 pl-14">
      <span className="absolute left-3 top-3.5 flex h-8 w-8 items-center justify-center rounded-full border-2 border-ink bg-sun font-display font-extrabold">{n}</span>
      <h4 className="font-display text-lg font-extrabold">{title}</h4>
      <p className="text-xs text-muted">{why}</p>
      <div className="mt-2 text-sm">{children}</div>
    </li>
  );
}

export function Engine({ data, store, act }: { data: AdminData; store: MemoryStore; act: Act }) {
  const [childId, setChildId] = useState(data.children[0].id);
  const [speaker, setSpeaker] = useState<"child" | "parent">("child");
  const [text, setText] = useState("");
  const [question, setQuestion] = useState("");
  const [run, setRun] = useState<Run | null>(null);
  const child = data.children.find((c) => c.id === childId) ?? data.children[0];
  const names = { people: [child.name, ...child.parentName.split(" ")], places: [child.city, child.school] };

  function go(raw: string) {
    const t = raw.trim();
    if (!t) return;
    const clone = MemoryStore.from(JSON.parse(JSON.stringify(store.toJSON())), () => new Date());
    const masked = createGate(names).mask(t);
    const found = rulesReader(t).map((c) => ({ ...c, grounded: grounded(c.text, t) }));
    const decisions = found.map((c) => {
      const d = decide(clone, child.id, c);
      return { text: c.text, action: d.action, target: d.target?.text ?? null };
    });
    const result = ingest(clone, child.id, found, { speaker, actor: "engine console", sourceTable: speaker === "child" ? "chat" : "parent_note" });
    const q = question.trim() || t;
    const ctx = buildContext(clone, child.id, { query: q, forModel: true });
    const prompt = buildPrompt(clone, child.id, q, names, ctx);
    setRun({ childId: child.id, speaker, text: t, question: q, masked, found, decisions, result, ctx, prompt, at: new Date().toISOString() });
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    go(text);
  }

  const resultTone = (a: string) => (a === "candidate" || a === "conflict" ? "yellow" : a === "added" || a === "reinforced" ? "green" : "grey");

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-3xl font-extrabold">Memory engine</h1>
        <p className="text-sm text-muted">The backend, step by step. Type something and watch it move through the pipeline.</p>
      </div>

      <Panel>
        <form onSubmit={onSubmit} className="space-y-3">
          <div className="flex flex-wrap items-center gap-3">
            <label className="text-sm font-semibold">
              Child{" "}
              <select value={childId} onChange={(e) => { setChildId(e.target.value); setRun(null); }} className="ml-1 rounded-lg border-2 border-ink bg-paper px-2 py-1.5">
                {data.children.map((c) => <option key={c.id} value={c.id}>{c.name}, {c.age}</option>)}
              </select>
            </label>
            <label className="text-sm font-semibold">
              Said by{" "}
              <select value={speaker} onChange={(e) => setSpeaker(e.target.value as "child" | "parent")} className="ml-1 rounded-lg border-2 border-ink bg-paper px-2 py-1.5">
                <option value="child">The child (waits for a parent)</option>
                <option value="parent">A parent (remembered at once)</option>
              </select>
            </label>
          </div>
          <div className="flex gap-2">
            <label htmlFor="eng-text" className="sr-only">What was said</label>
            <input id="eng-text" value={text} onChange={(e) => setText(e.target.value)} maxLength={200} placeholder={`${child.name} says…`} className="min-w-0 flex-1 rounded-full border-[2.5px] border-ink bg-paper px-4 py-2.5 focus:bg-sun-tint focus:outline-none" />
            <button type="submit" disabled={!text.trim()} className="btn btn-primary !px-5 !py-2.5 !text-base">Run</button>
          </div>
          <div className="flex flex-wrap gap-2">
            {[`I am ${child.name} from ${child.city} and I love music.`, ...SAMPLES].map((s) => (
              <button key={s} type="button" onClick={() => { setText(s); go(s); }} className="rounded-full border-2 border-ink bg-white px-3 py-1 text-xs font-semibold hover:bg-sun">{s}</button>
            ))}
          </div>
          <label className="block text-sm font-semibold">
            Question to rank memories for <span className="font-normal text-muted">(optional, defaults to the sentence)</span>
            <input value={question} onChange={(e) => setQuestion(e.target.value)} maxLength={120} placeholder="e.g. What should I build next?" className="mt-1 w-full rounded-lg border-2 border-ink bg-paper px-3 py-2 focus:bg-sun-tint focus:outline-none" />
          </label>
        </form>
      </Panel>

      {run && (
        <ol className="space-y-3">
          <Stage n={1} title="Mask" why="Names, places, emails, phone numbers and dates are replaced before any text can reach a model.">
            <p className="rounded-lg bg-paper px-3 py-2 font-mono text-xs">{run.masked}</p>
          </Stage>
          <Stage n={2} title="Read" why="A reader turns the sentence into short statements. Each must be made of the child's own words, or it is thrown away.">
            {run.found.length === 0 ? <p className="text-muted">Nothing worth remembering in that sentence.</p> : (
              <ul className="space-y-1.5">
                {run.found.map((f) => (
                  <li key={f.text} className="flex flex-wrap items-center gap-2">
                    <strong>{f.text}</strong><Badge tone="grey">{f.kind}</Badge><Badge tone="blue">{f.predicate}</Badge><Badge tone="green">grounded {pct(f.grounded)}</Badge>
                  </li>
                ))}
              </ul>
            )}
          </Stage>
          <Stage n={3} title="Reconcile" why="Each statement is compared with what is already known: new, already known, waiting, rejected before, or in conflict.">
            {run.decisions.length === 0 ? <p className="text-muted">Nothing to compare.</p> : (
              <ul className="space-y-1.5">
                {run.decisions.map((d) => (
                  <li key={d.text}><strong>{d.text}</strong> <Badge tone={d.action === "conflict" ? "orange" : d.action === "add" ? "green" : "grey"}>{d.action.replace("_", " ")}</Badge>{d.target && <span className="text-xs text-muted"> against “{d.target}”</span>}</li>
                ))}
              </ul>
            )}
          </Stage>
          <Stage n={4} title="Write" why={run.speaker === "child" ? "A child's words become candidates. They wait for a parent and are never used until confirmed." : "A parent's words become memories straight away."}>
            {run.result.items.length === 0 ? <p className="text-muted">Nothing written.</p> : (
              <ul className="space-y-1.5">
                {run.result.items.map((i, k) => <li key={k}><strong>{i.text}</strong> <Badge tone={resultTone(i.action)}>{i.action.replace("_", " ")}</Badge></li>)}
              </ul>
            )}
            <button type="button" disabled={run.found.length === 0} onClick={() => act((s) => { ingest(s, run.childId, rulesReader(run.text), { speaker: run.speaker, actor: "engine console", sourceTable: run.speaker === "child" ? "chat" : "parent_note" }); })} className="btn btn-sun mt-3 !px-4 !py-2 !text-sm">Save to {child.name}&apos;s memory</button>
            <span className="ml-2 text-xs text-muted">Until you save, this ran on a copy.</span>
          </Stage>
          <Stage n={5} title="Rank" why="score = match × trust × recency × use × feedback. Learning style, pace, safety and likes are always included.">
            <p className="mb-1 text-xs text-muted">For: “{run.question}”</p>
            <ul className="space-y-1.5">
              {[...run.ctx.memories, ...run.ctx.essentials].map((m) => (
                <li key={m.id} className="rounded-lg border border-ink/20 bg-paper px-3 py-1.5">
                  <span className="font-semibold">{m.text}</span>
                  <span className="ml-2 font-mono text-xs">{m.score === null ? "always" : m.score.toFixed(3)}</span>
                  <span className="block text-xs text-muted">{m.why.join(" · ")}</span>
                </li>
              ))}
              {run.ctx.memories.length + run.ctx.essentials.length === 0 && <li className="text-muted">No confirmed memory matches yet.</li>}
            </ul>
          </Stage>
          <Stage n={6} title="Prompt" why="What a model would actually see: masked, confirmed memories only. Private (Tier 0) details are never included.">
            <pre className="max-h-64 overflow-auto whitespace-pre-wrap rounded-lg bg-ink p-3 font-mono text-xs leading-relaxed text-white">{run.prompt.system}{"\n\nChild asks: "}{run.prompt.user}</pre>
            <p className="mt-1.5 flex flex-wrap items-center gap-2 text-xs text-muted"><TierBadge tier={1} /> {run.prompt.notesUsed} notes · {run.prompt.masked} masked · ran {fmtDateTime(run.at)}</p>
          </Stage>
        </ol>
      )}
    </div>
  );
}
