"use client";

import { useState, type ReactNode } from "react";
import { shortName } from "@/lib/catalog";
import { PROJECT_BY_ID } from "@/lib/projects";
import { useLab } from "@/lib/useLab";
import { CircuitDiagram } from "./CircuitDiagram";

// Everything on this page is a static concept preview. Nothing is sent anywhere and the mentor is not connected.

type Message = { from: "child" | "mentor"; body: ReactNode };

const MESSAGES: Message[] = [
  { from: "child", body: "I want to build the obstacle-avoiding robot." },
  {
    from: "mentor",
    body: (
      <>
        <p>
          Good one. It needs your Arduino Nano, the motor driver, 2 motors, the chassis, the ultrasonic sensor, the servo and the
          battery holder. The Parts check tab compares that list with your lab.
        </p>
        <p className="mt-2">
          The wiring is on the right. Two rules before we start: the motors get their own battery, and every ground wire has to
          meet at one point.
        </p>
      </>
    ),
  },
  { from: "child", body: "Why do the grounds have to meet?" },
  {
    from: "mentor",
    body: (
      <>
        <p>
          A signal is a voltage measured against ground. If the board and the motor driver don&apos;t share a ground, the driver
          can&apos;t tell a high pin from a low one.
        </p>
        <p className="mt-2">
          So the battery&apos;s minus, the driver&apos;s GND and the Nano&apos;s GND all join the same rail. That&apos;s what step 4
          is, and I&apos;ve boxed it on the diagram.
        </p>
      </>
    ),
  },
  { from: "child", body: "It spins in circles when it should go forward." },
  {
    from: "mentor",
    body: (
      <>
        <p>That usually means one motor is turning the wrong way. Two quick fixes:</p>
        <ol className="mt-2 list-decimal space-y-1 pl-5">
          <li>Swap the two wires of that motor at the driver (OUT1 and OUT2, or OUT3 and OUT4).</li>
          <li>Or swap its two direction pins in the code.</li>
        </ol>
        <p className="mt-2">Which wheel spins backwards?</p>
      </>
    ),
  },
];

const PROMPTS = ["What can I build with my parts?", "Why do I need a motor driver?", "Something isn't working"];

const STEPS = [
  { title: "Unplug the USB cable and take the batteries out", why: "Always change wiring with everything powered off." },
  { title: "Fix the motors and the sensor mount to the chassis", why: "Build the body first so the wires have somewhere to go." },
  { title: "Connect the motors to the driver", why: "Left motor to OUT1 and OUT2, right motor to OUT3 and OUT4." },
  { title: "Power the driver and share the ground", why: "Battery + to 12V, battery − to GND, and join the driver's GND to the ground rail." },
  { title: "Wire the control pins", why: "D5 to ENA, D7 to IN1, D8 to IN2, D9 to IN3, D10 to IN4, D6 to ENB. Remove the ENA and ENB jumper caps." },
  { title: "Wire the ultrasonic sensor", why: "VCC to the + rail, GND to the − rail, Trig to D11, Echo to D12." },
  { title: "Wire the servo", why: "Orange to D3, red to the + rail, brown to the − rail." },
  { title: "Upload the code, then switch on the battery", why: "Code goes in over USB first. Then the motors get their power." },
];
const CURRENT_STEP = 3; // index into STEPS

const WIRING = [
  { title: "Motors", lines: ["OUT1, OUT2 → left motor", "OUT3, OUT4 → right motor"] },
  {
    title: "Power",
    lines: ["Battery + → 12V", "Battery − → GND", "Driver GND → − rail", "Nano GND → − rail, Nano 5V → + rail"],
  },
  {
    title: "Driver control",
    lines: ["D5 → ENA, D7 → IN1, D8 → IN2", "D9 → IN3, D10 → IN4, D6 → ENB", "Remove the ENA and ENB jumper caps"],
  },
  {
    title: "Sensor and servo",
    lines: ["HC-SR04: VCC → + rail, GND → − rail", "Trig → D11, Echo → D12", "Servo: orange → D3, red → + rail, brown → − rail"],
  },
];

const CODE = `#include <Servo.h>

const int ENA = 5, IN1 = 7, IN2 = 8;    // left motor
const int ENB = 6, IN3 = 9, IN4 = 10;   // right motor
const int TRIG = 11, ECHO = 12;
Servo head;

long distanceCm() {
  digitalWrite(TRIG, LOW);
  delayMicroseconds(2);
  digitalWrite(TRIG, HIGH);
  delayMicroseconds(10);
  digitalWrite(TRIG, LOW);
  long us = pulseIn(ECHO, HIGH, 30000);
  return us == 0 ? 999 : us / 58;
}

void drive(int left, int right) {       // -255 to 255
  digitalWrite(IN1, left > 0);
  digitalWrite(IN2, left < 0);
  digitalWrite(IN3, right > 0);
  digitalWrite(IN4, right < 0);
  analogWrite(ENA, abs(left));
  analogWrite(ENB, abs(right));
}

void setup() {
  pinMode(ENA, OUTPUT);  pinMode(IN1, OUTPUT);  pinMode(IN2, OUTPUT);
  pinMode(ENB, OUTPUT);  pinMode(IN3, OUTPUT);  pinMode(IN4, OUTPUT);
  pinMode(TRIG, OUTPUT); pinMode(ECHO, INPUT);
  head.attach(3);
  head.write(90);                       // look straight ahead
}

void loop() {
  if (distanceCm() > 20) {
    drive(180, 180);                    // clear ahead: go
  } else {
    drive(0, 0);                        // blocked: stop
    delay(200);
    drive(-150, -150);                  // back up a little
    delay(400);
    drive(180, -180);                   // turn on the spot
    delay(450);
  }
}`;

type Tab = "circuit" | "steps" | "parts" | "code";
const TABS: { id: Tab; label: string }[] = [
  { id: "circuit", label: "Circuit" },
  { id: "steps", label: "Steps" },
  { id: "parts", label: "Parts check" },
  { id: "code", label: "Code" },
];

// Minimal markdown for mentor replies: **bold**, *italic*, `code`, bullet and numbered lists, paragraphs.
function inline(text: string): ReactNode[] {
  return text.split(/(\*\*[^*]+\*\*|\*[^*\s][^*]*\*|`[^`]+`)/g).map((part, i) => {
    if (part.startsWith("**") && part.endsWith("**") && part.length > 4) return <strong key={i}>{part.slice(2, -2)}</strong>;
    if (part.startsWith("`") && part.endsWith("`") && part.length > 2)
      return (
        <code key={i} className="rounded bg-line px-1 text-[0.9em]">
          {part.slice(1, -1)}
        </code>
      );
    if (part.startsWith("*") && part.endsWith("*") && part.length > 2) return <em key={i}>{part.slice(1, -1)}</em>;
    return part;
  });
}

function Markdown({ text }: { text: string }) {
  const blocks = text.trim().split(/\n{2,}/);
  return (
    <>
      {blocks.map((block, i) => {
        const lines = block.split("\n").map((l) => l.trim()).filter(Boolean);
        const bullets = lines.every((l) => /^[-•*]\s+/.test(l));
        const numbered = lines.every((l) => /^\d+[.)]\s+/.test(l));
        const gap = i > 0 ? "mt-2" : "";
        if (bullets || numbered) {
          const Tag = numbered ? "ol" : "ul";
          return (
            <Tag key={i} className={`${gap} ${numbered ? "list-decimal" : "list-disc"} space-y-1 pl-5`}>
              {lines.map((l, j) => (
                <li key={j}>{inline(l.replace(/^([-•*]|\d+[.)])\s+/, ""))}</li>
              ))}
            </Tag>
          );
        }
        return (
          <p key={i} className={gap}>
            {lines.map((l, j) => (
              <span key={j}>
                {j > 0 && <br />}
                {inline(l)}
              </span>
            ))}
          </p>
        );
      })}
    </>
  );
}

function Chat() {
  const { inventory } = useLab();
  const [live, setLive] = useState<{ role: "user" | "assistant"; content: string }[]>([]);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function send(q: string) {
    const question = q.trim();
    if (!question || busy) return;
    const next = [...live, { role: "user" as const, content: question }];
    setLive(next);
    setText("");
    setError("");
    setBusy(true);
    try {
      const owned = Object.entries(inventory)
        .filter(([, n]) => n > 0)
        .map(([id, n]) => `${shortName(id)} x${n}`)
        .join(", ");
      const needs = Object.entries(PROJECT_BY_ID["obstacle-robot"].needs);
      const missing = needs
        .filter(([id, need]) => (inventory[id] ?? 0) < need)
        .map(([id, need]) => `${shortName(id)} (needs ${need}, has ${inventory[id] ?? 0})`)
        .join(", ");
      const lab =
        `${owned || "nothing yet"}.\n` +
        `Current project: obstacle-avoiding robot, step ${CURRENT_STEP + 1} of ${STEPS.length}: ${STEPS[CURRENT_STEP].title}.\n` +
        `Parts still missing for this project: ${missing || "none"}.`;
      const res = await fetch("/api/mentor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: next, lab }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Something went wrong.");
      setLive([...next, { role: "assistant", content: data.reply }]);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section aria-label="AI mentor chat" className="flex flex-col rounded-2xl border-2 border-line bg-card">
      <div className="border-b border-line px-4 py-3">
        <h2 className="font-display text-lg font-semibold leading-tight">Your mentor</h2>
        <p className="text-xs text-muted">Knows your parts, your project and where you got stuck</p>
      </div>

      <ol className="flex max-h-[600px] flex-col gap-3 overflow-y-auto px-4 py-4">
        {MESSAGES.map((m, i) => (
          <li key={i} className={`flex flex-col ${m.from === "child" ? "items-end" : "items-start"}`}>
            {m.from === "mentor" && <p className="mb-0.5 text-[10px] font-bold uppercase tracking-wider text-teal">Mentor</p>}
            <div
              className={`max-w-[92%] rounded-2xl px-4 py-2.5 text-sm leading-snug ${
                m.from === "child" ? "rounded-br-sm bg-ink text-white" : "rounded-bl-sm bg-background text-ink"
              }`}
            >
              {m.body}
            </div>
          </li>
        ))}
        {live.map((m, i) => (
          <li key={`live-${i}`} className={`flex flex-col ${m.role === "user" ? "items-end" : "items-start"}`}>
            {m.role === "assistant" && <p className="mb-0.5 text-[10px] font-bold uppercase tracking-wider text-teal">Mentor</p>}
            <div
              className={`max-w-[92%] rounded-2xl px-4 py-2.5 text-sm leading-snug ${
                m.role === "user" ? "rounded-br-sm bg-ink text-white" : "rounded-bl-sm bg-background text-ink"
              }`}
            >
              {m.role === "assistant" ? <Markdown text={m.content} /> : m.content}
            </div>
          </li>
        ))}
        {busy && <li className="text-xs font-semibold text-muted">Mentor is thinking…</li>}
        {error && (
          <li role="alert" className="text-xs font-semibold text-sun-dark">
            {error}
          </li>
        )}
      </ol>

      <div className="border-t border-line px-4 py-3">
        <div className="mb-2 flex flex-wrap gap-2" aria-label="Suggested questions">
          {PROMPTS.map((p) => (
            <button
              key={p}
              type="button"
              disabled={busy}
              onClick={() => send(p)}
              className="rounded-full border-2 border-line px-3 py-1 text-xs font-semibold text-muted hover:border-teal hover:text-ink disabled:opacity-50"
            >
              {p}
            </button>
          ))}
        </div>
        <form
          className="flex items-center gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            send(text);
          }}
        >
          <label htmlFor="mentor-input" className="sr-only">
            Message your mentor
          </label>
          <input
            id="mentor-input"
            value={text}
            onChange={(e) => setText(e.target.value)}
            maxLength={500}
            placeholder="Ask your mentor anything"
            className="min-w-0 flex-1 rounded-full border-2 border-line bg-background px-4 py-2 text-sm placeholder:text-muted"
          />
          <button
            type="submit"
            disabled={busy || !text.trim()}
            className="rounded-full bg-teal px-4 py-2 text-sm font-bold text-white disabled:cursor-not-allowed disabled:opacity-50"
          >
            Send
          </button>
        </form>
      </div>
    </section>
  );
}

function Builder() {
  const [tab, setTab] = useState<Tab>("circuit");
  const { inventory } = useLab();
  const project = PROJECT_BY_ID["obstacle-robot"];
  const parts = Object.entries(project.needs).map(([id, need]) => ({ id, need, have: inventory[id] ?? 0 }));
  const missing = parts.filter((p) => p.have < p.need);

  return (
    <section aria-label="Project builder" className="flex flex-col rounded-2xl border-2 border-line bg-card">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-4 py-3">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-wider text-teal">Project builder</p>
          <h2 className="font-display text-lg font-semibold leading-tight">{project.name}</h2>
        </div>
        <div className="text-right text-xs text-muted">
          <p>
            {project.level} &middot; about {project.minutes} min &middot; Month 4
          </p>
          <p className="mt-1 flex items-center justify-end gap-2">
            <span className="font-bold text-ink">
              Step {CURRENT_STEP + 1} of {STEPS.length}
            </span>
            <span className="h-2 w-24 overflow-hidden rounded-full bg-line" aria-hidden>
              <span className="block h-full rounded-full bg-brand" style={{ width: `${((CURRENT_STEP + 1) / STEPS.length) * 100}%` }} />
            </span>
          </p>
        </div>
      </div>

      <div role="tablist" aria-label="Builder sections" className="flex gap-1 border-b border-line px-3 pt-2">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            id={`tab-${t.id}`}
            aria-selected={tab === t.id}
            aria-controls={`panel-${t.id}`}
            onClick={() => setTab(t.id)}
            className={`rounded-t-lg px-4 py-2 text-sm font-bold focus-visible:outline-2 focus-visible:outline-teal ${
              tab === t.id ? "bg-ink text-white" : "text-muted hover:bg-sun-tint hover:text-ink"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="p-4">
        {tab === "circuit" && (
          <div role="tabpanel" id="panel-circuit" aria-labelledby="tab-circuit">
            <CircuitDiagram />
            <h3 className="mt-3 text-xs font-bold uppercase tracking-wider text-muted">Pin-to-pin wiring</h3>
            <ul className="mt-2 grid gap-2 sm:grid-cols-2">
              {WIRING.map((group) => (
                <li key={group.title} className="rounded-xl bg-background p-3 text-xs leading-snug">
                  <p className="font-bold">{group.title}</p>
                  <ul className="mt-1 flex flex-col gap-0.5 text-muted">
                    {group.lines.map((line) => (
                      <li key={line}>{line}</li>
                    ))}
                  </ul>
                </li>
              ))}
            </ul>
          </div>
        )}

        {tab === "steps" && (
          <ol role="tabpanel" id="panel-steps" aria-labelledby="tab-steps" className="flex flex-col gap-2">
            {STEPS.map((s, i) => {
              const done = i < CURRENT_STEP;
              const current = i === CURRENT_STEP;
              return (
                <li
                  key={s.title}
                  className={`flex gap-3 rounded-xl border-2 p-3 ${
                    current ? "border-brand bg-brand-tint/40" : done ? "border-teal bg-teal-tint/40" : "border-line"
                  }`}
                >
                  <span
                    aria-hidden
                    className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                      done ? "bg-teal text-white" : current ? "bg-brand text-white" : "bg-line text-muted"
                    }`}
                  >
                    {done ? "✓" : i + 1}
                  </span>
                  <div>
                    <p className="text-sm font-bold leading-tight">
                      {s.title}
                      {current && <span className="ml-2 rounded-full bg-brand px-2 py-0.5 text-[10px] text-white">You are here</span>}
                    </p>
                    <p className="mt-0.5 text-xs text-muted">{s.why}</p>
                  </div>
                </li>
              );
            })}
          </ol>
        )}

        {tab === "parts" && (
          <div role="tabpanel" id="panel-parts" aria-labelledby="tab-parts">
            <p
              className={`rounded-xl px-3 py-2 text-sm font-semibold ${
                missing.length === 0 ? "bg-teal-tint text-teal-dark" : "bg-sun-tint text-sun-dark"
              }`}
            >
              {missing.length === 0
                ? "You have every part for this project."
                : "Some parts haven't arrived yet. This project uses the parts in your Month 4 box."}
            </p>
            <ul className="mt-3 divide-y divide-line">
              {parts.map((p) => (
                <li key={p.id} className="flex items-center justify-between gap-3 py-2 text-sm">
                  <span className="font-semibold">{shortName(p.id)}</span>
                  <span className="flex items-center gap-3 tabular-nums">
                    <span className="text-muted">
                      need {p.need}, have {p.have}
                    </span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                        p.have >= p.need ? "bg-teal text-white" : "bg-sun-tint text-sun-dark"
                      }`}
                    >
                      {p.have >= p.need ? "Ready" : "Missing"}
                    </span>
                  </span>
                </li>
              ))}
            </ul>
            <p className="mt-2 text-xs text-muted">Read from your lab, which fills itself from the boxes you receive.</p>
          </div>
        )}

        {tab === "code" && (
          <div role="tabpanel" id="panel-code" aria-labelledby="tab-code">
            <pre className="overflow-x-auto rounded-xl bg-ink p-4 text-xs leading-relaxed text-white">
              <code>{CODE}</code>
            </pre>
            <ul className="mt-3 flex flex-col gap-1 text-sm text-muted">
              <li>
                <strong className="text-ink">distanceCm</strong> sends a short sound pulse and times the echo to work out how far
                away something is.
              </li>
              <li>
                <strong className="text-ink">drive(left, right)</strong> sets each motor&apos;s direction and speed.
              </li>
              <li>
                <strong className="text-ink">loop</strong> goes forward while the path is clear, and backs up and turns when
                something is closer than 20 cm.
              </li>
            </ul>
          </div>
        )}
      </div>

      <div className="mx-4 mb-4 rounded-xl border-2 border-dashed border-line p-3">
        <div className="flex items-center justify-between gap-2">
          <p className="text-sm font-bold">Show your circuit to your mentor</p>
          <span className="rounded-full bg-sun-tint px-2 py-0.5 text-[10px] font-bold text-sun-dark">Coming later</span>
        </div>
        <p className="mt-1 text-xs text-muted">
          Take a photo and your mentor compares it with this diagram. It will tell you when it can&apos;t see a connection clearly,
          and ask for a closer photo.
        </p>
      </div>
    </section>
  );
}

export function MentorApp() {
  return (
    <div className="mt-4 grid items-start gap-4 lg:grid-cols-[minmax(0,4fr)_minmax(0,7fr)]">
      <Chat />
      <Builder />
    </div>
  );
}
