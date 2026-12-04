// An illustration of inventory-aware pricing, with no prices: each month the box holds only the parts that are new.

type Part = { name: string; isNew: boolean };

const MONTHS: { month: string; title: string; note: string; parts: Part[] }[] = [
  {
    month: "Month 1",
    title: "Foundation",
    note: "Everything is new, so this is the biggest box.",
    parts: [
      { name: "Arduino Nano", isNew: true },
      { name: "Breadboard", isNew: true },
      { name: "Jumper wires", isNew: true },
      { name: "LEDs", isNew: true },
      { name: "Light sensor", isNew: true },
    ],
  },
  {
    month: "Month 2",
    title: "Motors and distance",
    note: "Your board and wires are reused. Only new parts ship.",
    parts: [
      { name: "Arduino Nano", isNew: false },
      { name: "Breadboard", isNew: false },
      { name: "Jumper wires", isNew: false },
      { name: "Motor driver", isNew: true },
      { name: "DC motor", isNew: true },
      { name: "Distance sensor", isNew: true },
    ],
  },
  {
    month: "Month 3",
    title: "Build a robot",
    note: "Most of the robot is already in your lab.",
    parts: [
      { name: "Arduino Nano", isNew: false },
      { name: "Motor driver", isNew: false },
      { name: "DC motor", isNew: false },
      { name: "Distance sensor", isNew: false },
      { name: "Robot chassis", isNew: true },
    ],
  },
];

export function LabGrows() {
  return (
    <section id="lab" className="border-y-2 border-ink bg-ink text-paper">
      <div className="mx-auto max-w-6xl px-5 py-20">
        <p className="font-display text-sm font-bold uppercase tracking-widest text-sun">Inventory-aware pricing</p>
        <h2 className="mt-2 max-w-3xl font-display text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl">
          You never pay for the same part twice
        </h2>
        <p className="mt-4 max-w-2xl text-lg leading-relaxed text-paper/80">
          Other kits ship a full set of parts every month, even the ones your child already has. TinkerBase tracks your
          child&apos;s lab, so each box holds only what&apos;s new, and the cost of parts falls as the lab fills up.
        </p>

        <div className="mt-10 grid gap-5 lg:grid-cols-3">
          {MONTHS.map((m) => (
            <article key={m.month} className="rounded-[1.25rem] border-2 border-paper/30 bg-paper/5 p-6">
              <p className="font-display text-sm font-bold uppercase tracking-widest text-sun">{m.month}</p>
              <h3 className="mt-1 font-display text-2xl font-bold">{m.title}</h3>
              <ul className="mt-4 flex flex-wrap gap-2">
                {m.parts.map((p) => (
                  <li
                    key={p.name}
                    className={
                      p.isNew
                        ? "rounded-full border-2 border-sun bg-sun px-3 py-1 text-sm font-bold text-ink"
                        : "rounded-full border-2 border-paper/30 px-3 py-1 text-sm text-paper/60 line-through decoration-paper/40"
                    }
                  >
                    {p.isNew ? "New: " : ""}
                    {p.name}
                  </li>
                ))}
              </ul>
              <p className="mt-4 text-sm leading-relaxed text-paper/80">{m.note}</p>
            </article>
          ))}
        </div>

        <p className="mt-6 text-sm text-paper/70">
          <span className="mr-2 inline-block h-3 w-3 rounded-full bg-sun align-middle" />
          Ships in the box
          <span className="mx-3" />
          <span className="mr-2 inline-block h-3 w-3 rounded-full border-2 border-paper/40 align-middle" />
          Already in your lab, so not sent again
          <span className="ml-3 text-paper/50">&middot; Example box contents, not final.</span>
        </p>
      </div>
    </section>
  );
}
