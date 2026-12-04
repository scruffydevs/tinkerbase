"use client";

import { useState, type FormEvent } from "react";

const AGES = [
  { value: "8-9", label: "8 to 9" },
  { value: "10-11", label: "10 to 11" },
  { value: "12-14", label: "12 to 14" },
  { value: "15+", label: "15 or older" },
];

const field =
  "mt-1.5 w-full rounded-xl border-2 border-ink bg-white px-4 py-3 text-base placeholder:text-ink-soft/60";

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
    <section id="waitlist" className="border-t-2 border-ink bg-signal">
      <div className="mx-auto grid max-w-6xl items-center gap-10 px-5 py-20 lg:grid-cols-[1fr_1.05fr]">
        <div className="text-white">
          <h2 className="font-display text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl">
            Get your child&apos;s lab started
          </h2>
          <p className="mt-4 max-w-md text-lg leading-relaxed text-white/90">
            Join the waitlist for early access. No card, no commitment. We&apos;ll email you before launch.
          </p>
        </div>

        <div className="card bg-paper p-6 sm:p-8">
          {status === "done" ? (
            <div role="status" className="py-6 text-center">
              <p className="font-display text-3xl font-extrabold">You&apos;re on the list!</p>
              <p className="mt-3 text-lg text-ink-soft">
                Thank you. We&apos;ll email you before launch with early-access details.
              </p>
            </div>
          ) : (
            <form onSubmit={onSubmit} noValidate className="flex flex-col gap-4">
              <label className="block font-semibold">
                Your first name
                <input name="name" autoComplete="given-name" maxLength={80} className={field} placeholder="Anita" />
              </label>
              <label className="block font-semibold">
                Your email <span className="text-signal">*</span>
                <input
                  name="email"
                  type="email"
                  required
                  autoComplete="email"
                  className={field}
                  placeholder="you@example.com"
                />
              </label>
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block font-semibold">
                  Your child&apos;s age
                  <select name="childAge" defaultValue="" className={field}>
                    <option value="">Prefer not to say</option>
                    {AGES.map((a) => (
                      <option key={a.value} value={a.value}>
                        {a.label}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="block font-semibold">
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

              <label className="flex items-start gap-3 text-sm leading-snug text-ink-soft">
                <input name="consent" type="checkbox" required className="mt-0.5 h-5 w-5 shrink-0 accent-signal" />
                <span>
                  I&apos;m a parent or guardian and I&apos;m happy for TinkerBase to email me about launch. I can unsubscribe
                  any time.
                </span>
              </label>

              {error && (
                <p role="alert" className="rounded-xl border-2 border-ink bg-signal-tint px-4 py-2.5 font-semibold">
                  {error}
                </p>
              )}

              <button type="submit" disabled={status === "sending"} className="btn btn-sun w-full text-lg">
                {status === "sending" ? "Sending…" : "Join the waitlist"}
              </button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
