const FAQS = [
  {
    q: "Who is TinkerBase for?",
    a: "Children about 10 to 14 who like to build, take things apart or play with gadgets. Parents sign up and manage the subscription; kids do the building.",
  },
  {
    q: "When does it launch?",
    a: "We're building it now and starting in India. Join the waitlist and we'll email you before launch, with early access for people on the list.",
  },
  {
    q: "How does the pricing work?",
    a: "A flat monthly plan covers the mentor, projects and progress, and each box adds only the parts your child doesn't already own. Final prices will be shared with the waitlist before anything is charged.",
  },
  {
    q: "Do I pay anything to join the waitlist?",
    a: "No. We only ask for an email address so we can write to you. There is no card and no commitment.",
  },
  {
    q: "What if my child breaks or loses a part?",
    a: "The lab tracks what your child owns, so a missing part can be added to the next box when an upcoming project needs it.",
  },
  {
    q: "What do you do with my information?",
    a: "We use your email only to tell you about TinkerBase and won't sell it. We collect details about parents, not children, at this stage.",
  },
];

export function Faq() {
  return (
    <section id="faq" className="mx-auto max-w-3xl px-5 py-20">
      <p className="font-display text-sm font-bold uppercase tracking-widest text-volt">Questions</p>
      <h2 className="mt-2 font-display text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl">
        Good things to ask
      </h2>
      <div className="mt-8 flex flex-col gap-3">
        {FAQS.map((f) => (
          <details key={f.q} className="card group bg-white p-5 [&_summary::-webkit-details-marker]:hidden">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-display text-lg font-bold">
              {f.q}
              <span
                aria-hidden
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 border-ink bg-sun text-xl leading-none transition-transform group-open:rotate-45"
              >
                +
              </span>
            </summary>
            <p className="mt-3 leading-relaxed text-ink-soft">{f.a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
