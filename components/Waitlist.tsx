"use client";

import { useState, type FormEvent } from "react";

const AGES = [
  { value: "8-9", label: "8 to 9" },
  { value: "10-11", label: "10 to 11" },
  { value: "12-14", label: "12 to 14" },
  { value: "15+", label: "15 or older" },
];

const field =
  "mt-1.5 w-full rounded-xl border-[2.5px] border-ink bg-white px-4 py-3 text-[0.95rem] text-ink placeholder:text-muted/60 focus:bg-sun-tint focus:outline-none";

export function Waitlist() {
  const [status, setStatus] = useState<"idle" | "sending" | "done">("idle");
  const [error, setError] = useState("");

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    setStatus("sending");
    setError("");
    try {
      const res = await fetch("/api/waitlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.get("name"),
          email: form.get("email"),
          childAge: form.get("childAge"),
          city: form.get("city"),
          website: form.get("website"),
          consent: form.get("consent") === "on",
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error ?? "Something went wrong. Please try again.");
      setStatus("done");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
      setStatus("idle");
    }
  }

  return (
    <section id="waitlist" className="relative overflow-hidden border-b-[2.5px] border-ink bg-ship text-white">
      <div aria-hidden className="dots pointer-events-none absolute inset-0 opacity-40" />
      <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-5 py-24 lg:grid-cols-[1fr_1fr]">
        <div>
          <span className="sticker bg-sun text-ink">Early access</span>
          <h2 className="mt-5 text-4xl font-extrabold leading-[1.05] sm:text-6xl">Start your child&apos;s lab</h2>
          <p className="mt-4 max-w-md text-lg leading-relaxed text-white/90">
            Join the waitlist to hear first when TinkerBase launches. No card and no commitment.
          </p>
          <ul className="mt-8 space-y-3 font-semibold">
            {["First access when boxes open", "Launch pricing before anyone else", "Updates only, never spam"].map((t) => (
              <li key={t} className="flex items-center gap-2.5">
                <span className="flex h-6 w-6 items-center justify-center rounded-full border-2 border-ink bg-sun text-xs text-ink">&#10003;</span>
                {t}
              </li>
            ))}
          </ul>
        </div>

        <div className="card bg-paper p-6 text-ink sm:p-8">
          {status === "done" ? (
            <div role="status" className="py-10 text-center">
              <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border-[2.5px] border-ink bg-own text-2xl text-white">
                &#10003;
              </span>
              <p className="mt-4 font-display text-3xl font-extrabold">You&apos;re on the list! 🎉</p>
              <p className="mt-2 text-muted">We&apos;ll email you before launch with early-access details.</p>
            </div>
          ) : (
            <form onSubmit={onSubmit} noValidate className="flex flex-col gap-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block text-sm font-medium">
                  First name
                  <input name="name" autoComplete="given-name" maxLength={80} className={field} placeholder="Anita" />
                </label>
                <label className="block text-sm font-medium">
                  Email <span className="text-ship">*</span>
                  <input name="email" type="email" required autoComplete="email" className={field} placeholder="you@example.com" />
                </label>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block text-sm font-medium">
                  Child&apos;s age
                  <select name="childAge" defaultValue="" className={field}>
                    <option value="">Prefer not to say</option>
                    {AGES.map((a) => (
                      <option key={a.value} value={a.value}>
                        {a.label}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="block text-sm font-medium">
                  City
                  <input name="city" autoComplete="address-level2" maxLength={80} className={field} placeholder="Bengaluru" />
                </label>
              </div>

              {/* Honeypot: hidden from people, filled by bots. */}
              <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
                <label>
                  Website
                  <input name="website" tabIndex={-1} autoComplete="off" />
                </label>
              </div>

              <label className="flex items-start gap-3 text-sm leading-snug text-muted">
                <input name="consent" type="checkbox" required className="mt-0.5 h-4 w-4 shrink-0 accent-[#ff5a1f]" />
                <span>I&apos;m a parent or guardian and happy for TinkerBase to email me about launch. I can unsubscribe any time.</span>
              </label>

              {error && (
                <p role="alert" className="rounded-xl bg-ship-tint px-4 py-2.5 text-sm font-medium text-ship">
                  {error}
                </p>
              )}

              <button type="submit" disabled={status === "sending"} className="btn btn-sun mt-1 w-full text-lg">
                {status === "sending" ? "Joining…" : "Join the waitlist"}
              </button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
