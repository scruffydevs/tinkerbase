import Link from "next/link";
import { FAQS } from "@/lib/faq";
import { Reveal } from "./Reveal";

// The short version for the home page. The full list lives on /faq.
export function Faq() {
  const items = FAQS.filter((f) => f.home);
  return (
    <section id="faq" className="grid-paper border-b-[2.5px] border-ink bg-volt-tint">
      <div className="mx-auto max-w-3xl px-5 py-16 sm:py-20">
        <Reveal className="text-center">
          <span className="sticker bg-white text-volt">Quick answers</span>
          <h2 className="mt-4 text-3xl font-extrabold sm:text-5xl">Questions parents ask</h2>
        </Reveal>
        <div className="mt-8 flex flex-col gap-3">
          {items.map((f) => (
            <details key={f.q} className="card group bg-white p-4 open:bg-sun-tint sm:p-5 [&_summary::-webkit-details-marker]:hidden">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-display text-lg font-bold">
                {f.q}
                <span aria-hidden className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-[2.5px] border-ink bg-sun text-xl leading-none transition-transform group-open:rotate-45">
                  +
                </span>
              </summary>
              <p className="mt-3 leading-relaxed text-muted">{f.a}</p>
            </details>
          ))}
        </div>
        <div className="mt-8 text-center">
          <Link href="/faq" className="btn btn-white text-base">
            See all questions &rarr;
          </Link>
        </div>
      </div>
    </section>
  );
}
