import Link from "next/link";
import { Reveal } from "./Reveal";

// Placeholder prices only (₹3xx, ₹9xx...). Real numbers will replace these once pricing is final.

const PLAN = ["AI mentor for every build", "Guided projects across all of STEM", "Lab that tracks every part you own", "Progress updates for parents"];


export function Pricing() {
  return (
    <section id="pricing" className="dots border-b-[2.5px] border-ink bg-own-tint">
      <div className="mx-auto max-w-6xl px-5 py-24">
        <Reveal className="mx-auto max-w-3xl text-center">
          <span className="sticker bg-white text-own">Pricing</span>
          <h2 className="mt-5 text-4xl font-extrabold leading-[1.05] sm:text-6xl">
            One plan. A box that gets <span className="marker">cheaper.</span>
          </h2>
          <p className="mt-5 text-lg leading-relaxed text-muted sm:text-xl">
            Inventory-aware pricing: a flat monthly plan, plus only the parts your child doesn&apos;t have yet. As the lab fills
            up, the monthly total goes down.
          </p>
        </Reveal>

        <div className="mt-12 grid items-center gap-5 lg:grid-cols-[1fr_auto_1fr]">
          <Reveal className="card h-full bg-white p-7">
            <span className="sticker bg-sun !text-xs">Every month</span>
            <h3 className="mt-4 text-2xl font-extrabold">TinkerBase plan</h3>
            <p className="mt-3 font-display text-6xl font-extrabold tracking-tight">
              ₹3xx<span className="text-xl font-bold text-muted">/month</span>
            </p>
            <ul className="mt-6 space-y-2.5">
              {PLAN.map((p) => (
                <li key={p} className="flex gap-2.5">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 border-ink bg-own text-[10px] text-white">
                    &#10003;
                  </span>
                  {p}
                </li>
              ))}
            </ul>
          </Reveal>
          <span aria-hidden className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border-[2.5px] border-ink bg-sun font-display text-3xl font-extrabold">
            +
          </span>
          <Reveal delay={120} className="card h-full bg-ship p-7 text-white">
            <span className="sticker bg-white !text-xs text-ink">Only what&apos;s missing</span>
            <h3 className="mt-4 text-2xl font-extrabold">This month&apos;s parts</h3>
            <p className="mt-3 font-display text-6xl font-extrabold tracking-tight">
              from ₹1xx<span className="text-xl font-bold text-white/80">/box</span>
            </p>
            <p className="mt-6 leading-relaxed text-white/90">
              Each box contains only the new parts that month&apos;s projects need. Parts your child already owns are never
              charged again, so this part of the bill shrinks over time.
            </p>
          </Reveal>
        </div>


        <div className="mt-8 flex flex-col items-center gap-3 text-center">
          <Link href="/waitlist" className="btn btn-primary text-lg">
            Join the waitlist for launch pricing
          </Link>
          <p className="text-sm font-semibold text-muted">
            Placeholder prices. Final prices will be shared with the waitlist before anything is charged.
          </p>
        </div>
      </div>
    </section>
  );
}
