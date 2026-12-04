const ITEMS = [
  {
    title: "Fair on your wallet",
    body: "A flat monthly plan plus only the parts your child is missing. No repeat purchases, no unused piles.",
    tone: "bg-sun-tint",
  },
  {
    title: "Safe by design",
    body: "Low-voltage projects powered by USB and AA batteries. No mains electricity and no soldering.",
    tone: "bg-mint-tint",
  },
  {
    title: "You don't need to know electronics",
    body: "The mentor handles the questions, so you can enjoy watching your child figure things out.",
    tone: "bg-volt-tint",
  },
  {
    title: "Real skills, off the screen",
    body: "Children build, debug and invent with real hardware, the way engineers learn.",
    tone: "bg-signal-tint",
  },
];

export function Parents() {
  return (
    <section className="border-y-2 border-ink bg-paper-deep">
      <div className="mx-auto max-w-6xl px-5 py-20">
        <p className="font-display text-sm font-bold uppercase tracking-widest text-signal">For parents</p>
        <h2 className="mt-2 max-w-2xl font-display text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl">
          You choose it. They love it.
        </h2>
        <div className="mt-10 grid gap-5 sm:grid-cols-2">
          {ITEMS.map((i) => (
            <div key={i.title} className={`card p-6 ${i.tone}`}>
              <h3 className="font-display text-xl font-bold">{i.title}</h3>
              <p className="mt-2 leading-relaxed text-ink-soft">{i.body}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
