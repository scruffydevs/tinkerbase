import type { Metadata } from "next";
import Link from "next/link";
import { Footer } from "@/components/Footer";
import { Nav } from "@/components/Nav";
import { Reveal } from "@/components/Reveal";
import { WaitlistForm } from "@/components/WaitlistForm";
import { WaitlistHero } from "@/components/WaitlistHero";
import { FAQS } from "@/lib/faq";

const title = "Join the waitlist | TinkerBase";
const description = "Be first to get monthly STEM kits that only send what's new. Join the TinkerBase waitlist: no card, no commitment.";
export const metadata: Metadata = { title, description, openGraph: { title, description, type: "website" } };

const STEPS = [
  { n: "1", t: "Join the list", d: "Tell us a little about you and your child. It takes a minute.", tone: "bg-sun" },
  { n: "2", t: "We email you first", d: "Before launch you'll hear from us with early-access details.", tone: "bg-volt text-white" },
  { n: "3", t: "Your first box", d: "The biggest box starts your child's lab. After that, TinkerBase is inventory-aware: only new parts ship.", tone: "bg-own text-white" },
];

const PERKS = ["First access when boxes open", "Launch pricing before anyone else", "No card, no commitment", "Updates only, never spam"];

export default function Page() {
  const mini = FAQS.filter((f) => ["When does it launch?", "Do I pay anything to join the waitlist?", "What do you do with my information?"].includes(f.q));
  return (
    <>
      <Nav page="site" />
      <main>
        <section className="relative overflow-hidden border-b-[2.5px] border-ink bg-ship text-white">
          <div aria-hidden className="dots pointer-events-none absolute inset-0 opacity-40" />
          <div className="relative mx-auto grid max-w-6xl items-center gap-10 px-5 py-14 lg:grid-cols-[1fr_1.05fr] lg:gap-[clamp(1.5rem,5vh,3rem)] lg:py-[clamp(1rem,4vh,5rem)]">
            <div>
              <span className="sticker bg-sun text-ink">&#9889; Early access</span>
              <h1 className="mt-5 text-5xl font-extrabold leading-[0.98] sm:text-6xl lg:mt-[clamp(0.5rem,2vh,1.25rem)] lg:text-[clamp(2.6rem,9.4vh,4.6rem)]">
                Start your
                <br />
                child&apos;s lab.
              </h1>
              <p className="mt-5 max-w-md text-lg leading-relaxed text-white/90 sm:text-xl lg:mt-[clamp(0.5rem,2vh,1.25rem)] lg:text-[clamp(0.95rem,2.4vh,1.25rem)]">
                Join the waitlist to hear first when TinkerBase launches. Inventory-aware STEM boxes that only send what&apos;s new.
              </p>
              <ul className="mt-6 grid gap-2.5 font-semibold sm:grid-cols-2 lg:mt-[clamp(0.75rem,2.5vh,1.5rem)] lg:gap-[clamp(0.35rem,1.2vh,0.625rem)] lg:text-[clamp(0.85rem,2.1vh,1rem)]">
                {PERKS.map((p) => (
                  <li key={p} className="flex items-center gap-2.5">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 border-ink bg-sun text-xs text-ink">&#10003;</span>
                    {p}
                  </li>
                ))}
              </ul>
              <div className="pt-4"><WaitlistHero /></div>
            </div>

            <div className="card bg-paper p-6 text-ink sm:p-8 lg:p-[clamp(1rem,3.2vh,2rem)]">
              <h2 className="text-3xl font-extrabold lg:text-[clamp(1.5rem,4vh,1.875rem)]">Join the waitlist</h2>
              <p className="mb-5 mt-1 text-sm text-muted lg:mb-[clamp(0.5rem,2vh,1.25rem)]">No card. No commitment. We only write to you about launch.</p>
              <WaitlistForm />
              <p className="mt-5 border-t-2 border-dashed border-ink/20 pt-4 text-center text-sm text-muted lg:mt-[clamp(0.5rem,2vh,1.25rem)] lg:pt-[clamp(0.5rem,1.6vh,1rem)]">
                Want an account ready for launch?{" "}
                <Link href="/signup" className="font-bold text-ship underline underline-offset-4">Sign up</Link>
                {" "}or{" "}
                <Link href="/login" className="font-bold text-ship underline underline-offset-4">log in</Link>.
              </p>
            </div>
          </div>
        </section>

        <section className="border-b-[2.5px] border-ink">
          <div className="mx-auto max-w-6xl px-5 py-16 sm:py-20">
            <Reveal className="mx-auto max-w-2xl text-center">
              <span className="sticker bg-white text-ship">How it works</span>
              <h2 className="mt-4 text-3xl font-extrabold sm:text-5xl">From waitlist to first box</h2>
            </Reveal>
            <ol className="mt-10 grid gap-5 md:grid-cols-3">
              {STEPS.map((s, i) => (
                <Reveal key={s.t} delay={i * 90} as="li" className="card p-6">
                  <span className={`flex h-12 w-12 items-center justify-center rounded-full border-[2.5px] border-ink font-display text-xl font-extrabold ${s.tone}`}>{s.n}</span>
                  <h3 className="mt-4 text-2xl font-extrabold">{s.t}</h3>
                  <p className="mt-2 leading-relaxed text-muted">{s.d}</p>
                </Reveal>
              ))}
            </ol>
          </div>
        </section>

        <section className="grid-paper border-b-[2.5px] border-ink bg-volt-tint">
          <div className="mx-auto max-w-3xl px-5 py-14 sm:py-16">
            <h2 className="text-center text-3xl font-extrabold sm:text-4xl">Quick answers</h2>
            <div className="mt-6 flex flex-col gap-3">
              {mini.map((f) => (
                <details key={f.q} className="card group bg-white p-4 open:bg-sun-tint sm:p-5 [&_summary::-webkit-details-marker]:hidden">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-display text-lg font-bold">
                    {f.q}
                    <span aria-hidden className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-[2.5px] border-ink bg-sun text-xl leading-none transition-transform group-open:rotate-45">+</span>
                  </summary>
                  <p className="mt-3 leading-relaxed text-muted">{f.a}</p>
                </details>
              ))}
            </div>
            <p className="mt-6 text-center">
              <Link href="/faq" className="btn btn-white text-base">See all questions &rarr;</Link>
            </p>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
