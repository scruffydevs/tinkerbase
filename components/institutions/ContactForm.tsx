"use client";

import { useState, type FormEvent } from "react";

const TYPES = ["School", "Tinkering lab", "College", "After-school centre", "NGO or CSR", "Company", "Other"];
const SIZES = ["Under 30", "30 to 100", "100 to 500", "500+"];
const INTERESTS = ["Workshop", "Term programme", "Lab partnership", "Teacher training", "Not sure yet"];

const field =
  "mt-1.5 w-full rounded-xl border-[2.5px] border-ink bg-white px-4 py-3 text-[0.95rem] text-ink placeholder:text-muted/60 focus:bg-sun-tint focus:outline-none";

export function ContactForm() {
  const [status, setStatus] = useState<"idle" | "sending" | "done">("idle");
  const [error, setError] = useState("");

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setStatus("sending");
    setError("");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: f.get("name"),
          role: f.get("role"),
          organisation: f.get("organisation"),
          type: f.get("type"),
          size: f.get("size"),
          interest: f.get("interest"),
          email: f.get("email"),
          phone: f.get("phone"),
          city: f.get("city"),
          message: f.get("message"),
          website: f.get("website"),
          consent: f.get("consent") === "on",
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
    <section id="contact" className="relative overflow-hidden border-b-[2.5px] border-ink bg-ship text-white">
      <div aria-hidden className="dots pointer-events-none absolute inset-0 opacity-40" />
      <div className="relative mx-auto grid max-w-6xl gap-12 px-5 py-24 lg:grid-cols-[0.85fr_1.15fr]">
        <div>
          <span className="sticker bg-sun text-ink">Get in touch</span>
          <h2 className="mt-5 text-4xl font-extrabold leading-[1.05] sm:text-6xl">Connect with us</h2>
          <p className="mt-4 max-w-md text-lg leading-relaxed text-white/90">
            Tell us about your students and what you&apos;d like to achieve. We&apos;ll reply with a programme plan and a
            quote made for your group.
          </p>
          <ul className="mt-8 space-y-3 font-semibold">
            {["A reply from our team, usually within a few working days", "A free trial session can be discussed", "No commitment until you agree"].map((t) => (
              <li key={t} className="flex items-center gap-2.5">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 border-ink bg-sun text-xs text-ink">&#10003;</span>
                {t}
              </li>
            ))}
          </ul>
          <p className="mt-8 font-semibold">
            Prefer email?{" "}
            <a href="mailto:team@tinkerbase.in" className="underline decoration-sun decoration-2 underline-offset-4 hover:text-sun">
              team@tinkerbase.in
            </a>
          </p>
        </div>

        <div className="card bg-paper p-6 text-ink sm:p-8">
          {status === "done" ? (
            <div role="status" className="py-10 text-center">
              <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border-[2.5px] border-ink bg-own text-2xl text-white">
                &#10003;
              </span>
              <p className="mt-4 font-display text-3xl font-extrabold">Thanks, we&apos;ve got it!</p>
              <p className="mt-2 text-muted">Our team will get back to you by email.</p>
            </div>
          ) : (
            <form onSubmit={onSubmit} noValidate className="flex flex-col gap-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block text-sm font-semibold">
                  Your name <span className="text-ship">*</span>
                  <input name="name" required autoComplete="name" maxLength={80} className={field} />
                </label>
                <label className="block text-sm font-semibold">
                  Your role
                  <input name="role" autoComplete="organization-title" maxLength={80} className={field} placeholder="Science teacher" />
                </label>
              </div>
              <label className="block text-sm font-semibold">
                School or organisation <span className="text-ship">*</span>
                <input name="organisation" required autoComplete="organization" maxLength={120} className={field} />
              </label>
              <div className="grid gap-4 sm:grid-cols-3">
                <label className="block text-sm font-semibold">
                  Type
                  <select name="type" defaultValue="" className={field}>
                    <option value="">Choose</option>
                    {TYPES.map((t) => (
                      <option key={t}>{t}</option>
                    ))}
                  </select>
                </label>
                <label className="block text-sm font-semibold">
                  Students
                  <select name="size" defaultValue="" className={field}>
                    <option value="">Choose</option>
                    {SIZES.map((t) => (
                      <option key={t}>{t}</option>
                    ))}
                  </select>
                </label>
                <label className="block text-sm font-semibold">
                  Interested in
                  <select name="interest" defaultValue="" className={field}>
                    <option value="">Choose</option>
                    {INTERESTS.map((t) => (
                      <option key={t}>{t}</option>
                    ))}
                  </select>
                </label>
              </div>
              <div className="grid gap-4 sm:grid-cols-3">
                <label className="block text-sm font-semibold sm:col-span-1">
                  Email <span className="text-ship">*</span>
                  <input name="email" type="email" required autoComplete="email" className={field} />
                </label>
                <label className="block text-sm font-semibold">
                  Phone
                  <input name="phone" type="tel" autoComplete="tel" maxLength={20} className={field} />
                </label>
                <label className="block text-sm font-semibold">
                  City
                  <input name="city" autoComplete="address-level2" maxLength={80} className={field} />
                </label>
              </div>
              <label className="block text-sm font-semibold">
                Anything we should know?
                <textarea
                  name="message"
                  rows={3}
                  maxLength={1500}
                  className={field}
                  placeholder="Classes, dates, topics you want to cover…"
                />
              </label>

              {/* Honeypot: hidden from people, filled by bots. */}
              <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
                <label>
                  Website
                  <input name="website" tabIndex={-1} autoComplete="off" />
                </label>
              </div>

              <label className="flex items-start gap-3 text-sm leading-snug text-muted">
                <input name="consent" type="checkbox" required className="mt-0.5 h-4 w-4 shrink-0 accent-[#ff5a1f]" />
                <span>I&apos;m happy for TinkerBase to contact me about this enquiry.</span>
              </label>

              {error && (
                <p role="alert" className="rounded-xl border-2 border-ink bg-ship-tint px-4 py-2.5 text-sm font-semibold">
                  {error}
                </p>
              )}

              <button type="submit" disabled={status === "sending"} className="btn btn-sun mt-1 w-full text-lg">
                {status === "sending" ? "Sending…" : "Send enquiry"}
              </button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
