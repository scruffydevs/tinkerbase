"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { CATEGORIES, FAQS, type Category } from "@/lib/faq";

const TONE: Record<Category, string> = {
  "Getting started": "bg-sun",
  "Kits and parts": "bg-ship text-white",
  Pricing: "bg-own text-white",
  "The AI mentor and privacy": "bg-volt text-white",
  Schools: "bg-pink",
};

export function FaqPage() {
  const [category, setCategory] = useState<Category | "All">("All");
  const [query, setQuery] = useState("");

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return FAQS.filter((f) => (category === "All" || f.category === category) && (!q || `${f.q} ${f.a}`.toLowerCase().includes(q)));
  }, [category, query]);

  return (
    <>
      <section className="grid-paper border-b-[2.5px] border-ink bg-volt-tint">
        <div className="mx-auto max-w-4xl px-5 py-14 text-center sm:py-20">
          <span className="sticker bg-white text-volt">FAQ</span>
          <h1 className="mt-5 text-4xl font-extrabold leading-[1.05] sm:text-6xl">
            Everything parents <span className="marker [--marker:var(--color-sun)]">ask us</span>
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-lg text-muted">Straight answers about the kits, the pricing, the AI mentor and your child&apos;s privacy.</p>
          <div className="mx-auto mt-7 max-w-lg">
            <label htmlFor="faq-search" className="sr-only">
              Search the questions
            </label>
            <input
              id="faq-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search, for example “safe” or “price”"
              className="w-full rounded-full border-[2.5px] border-ink bg-white px-5 py-3 text-base shadow-[4px_4px_0_var(--color-ink)] placeholder:text-muted/60 focus:bg-sun-tint focus:outline-none"
            />
          </div>
        </div>
      </section>

      <section className="border-b-[2.5px] border-ink">
        <div className="mx-auto max-w-4xl px-5 py-12 sm:py-16">
          <div className="flex flex-wrap justify-center gap-2" role="tablist" aria-label="Question topics">
            {(["All", ...CATEGORIES] as const).map((c) => (
              <button
                key={c}
                type="button"
                role="tab"
                aria-selected={category === c}
                onClick={() => setCategory(c)}
                className={`rounded-full border-2 border-ink px-4 py-1.5 font-display text-sm font-bold transition-colors ${
                  category === c ? "bg-ink text-white" : "bg-white hover:bg-sun-tint"
                }`}
              >
                {c}
              </button>
            ))}
          </div>

          <p className="mt-6 text-center text-sm text-muted" aria-live="polite">
            {shown.length} {shown.length === 1 ? "question" : "questions"}
            {query && <> matching “{query}”</>}
          </p>

          <div className="mt-6 flex flex-col gap-3">
            {shown.length === 0 && (
              <p className="rounded-xl border-2 border-dashed border-ink/30 px-4 py-8 text-center text-muted">
                No match. Try another word, or{" "}
                <Link href="/institutions#contact" className="font-bold underline">
                  ask us directly
                </Link>
                .
              </p>
            )}
            {shown.map((f) => (
              <details key={f.q} className="card group bg-white p-4 open:bg-sun-tint sm:p-5 [&_summary::-webkit-details-marker]:hidden">
                <summary className="flex cursor-pointer list-none items-center gap-3 font-display text-lg font-bold">
                  <span className={`hidden shrink-0 rounded-full border-2 border-ink px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wide sm:inline ${TONE[f.category]}`}>{f.category}</span>
                  <span className="flex-1">{f.q}</span>
                  <span aria-hidden className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-[2.5px] border-ink bg-sun text-xl leading-none transition-transform group-open:rotate-45">
                    +
                  </span>
                </summary>
                <p className="mt-3 leading-relaxed text-muted">{f.a}</p>
                {f.link && (
                  <Link href={f.link.href} className="mt-3 inline-block font-display font-bold text-ship underline decoration-2 underline-offset-4">
                    {f.link.label} &rarr;
                  </Link>
                )}
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-ship text-white">
        <div className="mx-auto flex max-w-4xl flex-col items-center gap-5 px-5 py-14 text-center">
          <h2 className="text-3xl font-extrabold sm:text-5xl">Still curious?</h2>
          <p className="max-w-lg text-lg text-white/90">Join the waitlist and we&apos;ll email you before launch, or tell us what you&apos;d like to know.</p>
          <div className="flex flex-wrap justify-center gap-3">
            <Link href="/waitlist" className="btn btn-sun text-lg">
              Join the waitlist
            </Link>
            <Link href="/institutions#contact" className="btn btn-white text-lg">
              Ask us a question
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
