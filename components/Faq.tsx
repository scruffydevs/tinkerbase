import { Reveal } from "./Reveal";

const FAQS = [
  {
    q: "Who is TinkerBase for?",
    a: "Kids about 10 to 14 who like to experiment, build, take things apart or ask how things work. Parents sign up and manage the subscription; kids do the building.",
  },
  {
    q: "Is it only robotics?",
    a: "No. TinkerBase covers STEM broadly: science experiments, electronics, robotics and engineering builds like hydraulics and gears. Parts carry across kinds of kits, so a motor or battery from one project gets reused in another.",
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
    <section id="faq" className="border-b-[2.5px] border-ink bg-paper-deep">
      <div className="mx-auto max-w-3xl px-5 py-24">
        <Reveal className="text-center">
          <span className="sticker bg-volt text-white">FAQ</span>
          <h2 className="mt-5 text-4xl font-extrabold sm:text-5xl">Questions parents ask</h2>
        </Reveal>
        <div className="mt-10 flex flex-col gap-4">
          {FAQS.map((f) => (
            <details key={f.q} className="card group p-5 open:bg-sun-tint [&_summary::-webkit-details-marker]:hidden">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-display text-lg font-bold">
                {f.q}
                <span
                  aria-hidden
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-[2.5px] border-ink bg-sun text-2xl leading-none transition-transform group-open:rotate-45"
                >
                  +
                </span>
              </summary>
              <p className="mt-3 leading-relaxed text-muted">{f.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
