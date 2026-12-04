import { Reveal } from "./Reveal";

const FAQS = [
  {
    q: "Who is TinkerBase for?",
    a: "Children about 10 to 14 who like to build, take things apart or play with gadgets. Parents sign up and manage the subscription; kids do the building.",
  },
  {
    q: "How does the pricing work?",
    a: "A flat monthly plan covers the mentor, the projects and progress updates. Each box adds only the parts your child doesn't already own. Final prices will be shared with the waitlist before anything is charged.",
  },
  {
    q: "How do you know what my child already has?",
    a: "Every part we send is recorded in your child's lab automatically. If you already own parts from elsewhere, you'll be able to tell us once, and future boxes skip them.",
  },
  {
    q: "What if a part breaks or goes missing?",
    a: "Mark it as missing, and if an upcoming project needs it, a replacement is added to the next box.",
  },
  {
    q: "When does it launch?",
    a: "We're building it now and starting in India. People on the waitlist hear first and get early access.",
  },
  {
    q: "What do you do with my information?",
    a: "We use your email only to write to you about TinkerBase, and we never sell it. We collect details about parents, not children, at this stage.",
  },
];

export function Faq() {
  return (
    <section id="faq" className="mx-auto grid max-w-6xl gap-10 px-5 py-24 lg:grid-cols-[0.7fr_1.3fr]">
      <Reveal>
        <p className="eyebrow font-semibold text-ship">FAQ</p>
        <h2 className="mt-3 text-4xl font-semibold tracking-tight">Questions parents ask</h2>
      </Reveal>
      <div className="divide-y divide-line border-y border-line">
        {FAQS.map((f) => (
          <details key={f.q} className="group py-5 [&_summary::-webkit-details-marker]:hidden">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-6 text-lg font-medium">
              {f.q}
              <span
                aria-hidden
                className="relative h-4 w-4 shrink-0 before:absolute before:left-0 before:top-1/2 before:h-0.5 before:w-4 before:-translate-y-1/2 before:bg-ink after:absolute after:left-1/2 after:top-0 after:h-4 after:w-0.5 after:-translate-x-1/2 after:bg-ink after:transition-transform group-open:after:scale-y-0"
              />
            </summary>
            <p className="mt-3 max-w-2xl leading-relaxed text-muted">{f.a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
