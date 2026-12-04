const CHAT = [
  { from: "kid", text: "My robot spins in circles instead of going straight." },
  {
    from: "mentor",
    text: "That usually means one motor is turning the wrong way. Swap the two wires of that motor at the driver. Which wheel spins backwards?",
  },
  { from: "kid", text: "The left one!" },
  {
    from: "mentor",
    text: "Great spotting! Unplug the battery first, then swap the left motor's two wires. Then try again.",
  },
];

const POINTS = [
  "Knows which parts are in your child's lab",
  "Explains why a circuit works, not just what to connect",
  "Shows the circuit diagram, steps and code side by side",
  "Always reminds kids to switch power off before rewiring",
];

export function MentorPreview() {
  return (
    <section id="mentor" className="mx-auto grid max-w-6xl items-center gap-12 px-5 py-20 lg:grid-cols-2">
      <div>
        <p className="font-display text-sm font-bold uppercase tracking-widest text-volt">AI mentor</p>
        <h2 className="mt-2 font-display text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl">
          A teacher at home who knows your lab
        </h2>
        <p className="mt-4 text-lg leading-relaxed text-ink-soft">
          Most parents can&apos;t help with electronics, and that&apos;s where kits end up in a drawer. The mentor is there for
          every &ldquo;why isn&apos;t it working?&rdquo; moment.
        </p>
        <ul className="mt-6 space-y-3">
          {POINTS.map((p) => (
            <li key={p} className="flex gap-3 text-lg leading-snug">
              <span
                aria-hidden
                className="mt-1 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 border-ink bg-mint text-sm font-extrabold"
              >
                &#10003;
              </span>
              {p}
            </li>
          ))}
        </ul>
      </div>

      <div className="card bg-white p-5 sm:p-6" role="img" aria-label="Example conversation between a child and the AI mentor">
        <div className="flex items-center justify-between border-b-2 border-ink/10 pb-3">
          <p className="font-display text-lg font-bold">Your mentor</p>
          <span className="rounded-full bg-sun px-3 py-1 text-xs font-bold">Example conversation</span>
        </div>
        <ol className="mt-4 flex flex-col gap-3">
          {CHAT.map((m, i) => (
            <li key={i} className={`flex ${m.from === "kid" ? "justify-end" : "justify-start"}`}>
              <p
                className={`max-w-[88%] rounded-2xl px-4 py-2.5 text-[0.95rem] leading-snug ${
                  m.from === "kid" ? "rounded-br-sm bg-ink text-paper" : "rounded-bl-sm border-2 border-ink bg-volt-tint"
                }`}
              >
                {m.text}
              </p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
