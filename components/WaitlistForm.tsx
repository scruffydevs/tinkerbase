"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";

const AGES = [
  { value: "8-9", label: "8 to 9" },
  { value: "10-11", label: "10 to 11" },
  { value: "12-14", label: "12 to 14" },
  { value: "15+", label: "15 or older" },
];
const INTERESTS = ["Science", "Electronics", "Robotics", "Engineering"];

const field =
  "mt-1.5 w-full rounded-xl border-[2.5px] border-ink bg-white px-4 py-3 text-[0.95rem] text-ink placeholder:text-muted/60 focus:bg-sun-tint focus:outline-none lg:py-[clamp(0.5rem,1.5vh,0.75rem)]";

// Joins the waitlist. `mode="signup"` is the same thing with an account-style wording and a question about what the child likes:
// no account or password exists yet, so we reserve a place and email a link when accounts open.
export function WaitlistForm({ mode = "waitlist" }: { mode?: "waitlist" | "signup" }) {
  const [status, setStatus] = useState<"idle" | "sending" | "done">("idle");
  const [error, setError] = useState("");
  const [interests, setInterests] = useState<string[]>([]);
  const signup = mode === "signup";

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setStatus("sending");
    setError("");
    try {
      const res = await fetch("/api/waitlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: f.get("name"), email: f.get("email"), childAge: f.get("childAge"), city: f.get("city"),
          website: f.get("website"), consent: f.get("consent") === "on", interests, source: mode,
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

  if (status === "done") {
    return (
      <div role="status" className="py-8 text-center">
        <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border-[2.5px] border-ink bg-own text-3xl text-white shadow-[4px_4px_0_var(--color-ink)]">&#10003;</span>
        <p className="mt-5 font-display text-3xl font-extrabold">{signup ? "Your place is reserved!" : "You're on the list!"} &#127881;</p>
        <p className="mt-2 text-muted">
          {signup ? "We'll email you a link to set up your account when parent accounts open." : "We'll email you before launch with early-access details."}
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link href="/" className="btn btn-white !px-5 !py-2.5 !text-base">Back to home</Link>
          <Link href="/faq" className="btn btn-sun !px-5 !py-2.5 !text-base">Read the FAQ</Link>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-4 lg:gap-[clamp(0.5rem,1.8vh,1rem)]">
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block text-sm font-semibold">
          Your first name
          <input name="name" autoComplete="given-name" maxLength={80} className={field} placeholder="Anita" />
        </label>
        <label className="block text-sm font-semibold">
          Email <span className="text-ship">*</span>
          <input name="email" type="email" required autoComplete="email" className={field} placeholder="you@example.com" />
        </label>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block text-sm font-semibold">
          Your child&apos;s age
          <select name="childAge" defaultValue="" className={field}>
            <option value="">Prefer not to say</option>
            {AGES.map((a) => <option key={a.value} value={a.value}>{a.label}</option>)}
          </select>
        </label>
        <label className="block text-sm font-semibold">
          City
          <input name="city" autoComplete="address-level2" maxLength={80} className={field} placeholder="Bengaluru" />
        </label>
      </div>

      {signup && (
        <fieldset>
          <legend className="text-sm font-semibold">What does your child enjoy? <span className="font-normal text-muted">(pick any)</span></legend>
          <div className="mt-2 flex flex-wrap gap-2 lg:gap-[clamp(0.3rem,1vh,0.5rem)]">
            {INTERESTS.map((i) => {
              const on = interests.includes(i);
              return (
                <label key={i} className={`cursor-pointer rounded-full border-2 border-ink px-3.5 py-1.5 text-sm font-bold transition-colors lg:px-[clamp(0.6rem,1.4vh,0.875rem)] lg:py-[clamp(0.15rem,0.8vh,0.375rem)] lg:text-[clamp(0.75rem,1.9vh,0.875rem)] ${on ? "bg-sun" : "bg-white hover:bg-sun-tint"}`}>
                  <input type="checkbox" checked={on} onChange={() => setInterests((p) => (on ? p.filter((x) => x !== i) : [...p, i]))} className="sr-only" />
                  {on && <span aria-hidden>&#10003; </span>}{i}
                </label>
              );
            })}
          </div>
        </fieldset>
      )}

      {/* Honeypot: hidden from people, filled by bots. */}
      <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label>
      </div>

      <label className="flex items-start gap-3 text-sm leading-snug text-muted lg:text-[clamp(0.72rem,1.8vh,0.875rem)]">
        <input name="consent" type="checkbox" required className="mt-0.5 h-4 w-4 shrink-0 accent-[#ff5a1f]" />
        <span>I&apos;m a parent or guardian and happy for TinkerBase to email me about launch. I can unsubscribe any time.</span>
      </label>

      {error && <p role="alert" className="rounded-xl border-2 border-ink bg-ship-tint px-4 py-2.5 text-sm font-semibold">{error}</p>}

      <button type="submit" disabled={status === "sending"} className="btn btn-primary mt-1 w-full text-lg lg:!py-[clamp(0.55rem,1.6vh,0.8rem)]">
        {status === "sending" ? "Sending…" : signup ? "Reserve my account" : "Join the waitlist"}
      </button>
    </form>
  );
}
