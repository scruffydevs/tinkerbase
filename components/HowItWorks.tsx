const STEPS = [
  {
    n: "1",
    title: "Get your first kit",
    body: "A flat monthly plan plus a small box of starter parts: a board, wires, lights and sensors. No giant upfront kit.",
    tone: "bg-sun-tint",
  },
  {
    n: "2",
    title: "Build with your mentor",
    body: "Pick a project. The AI mentor shows the circuit, the steps and the code, and helps when something doesn't work.",
    tone: "bg-volt-tint",
  },
  {
    n: "3",
    title: "Your lab remembers",
    body: "TinkerBase keeps track of every part your child owns. Nothing to tick or type: the lab builds itself.",
    tone: "bg-mint-tint",
  },
  {
    n: "4",
    title: "Next box: only what's new",
    body: "Each month's projects get a box with just the parts your child is missing. Reused parts stay on the shelf, not in the bill.",
    tone: "bg-signal-tint",
  },
];

export function HowItWorks() {
  return (
    <section id="how" className="mx-auto max-w-6xl px-5 py-20">
      <p className="font-display text-sm font-bold uppercase tracking-widest text-signal">How it works</p>
      <h2 className="mt-2 max-w-2xl font-display text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl">
        A lab that grows every month
      </h2>
      <ol className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {STEPS.map((s) => (
          <li key={s.n} className={`card p-6 ${s.tone}`}>
            <span className="flex h-11 w-11 items-center justify-center rounded-full border-2 border-ink bg-white font-display text-xl font-extrabold">
              {s.n}
            </span>
            <h3 className="mt-4 font-display text-xl font-bold leading-snug">{s.title}</h3>
            <p className="mt-2 leading-relaxed text-ink-soft">{s.body}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
