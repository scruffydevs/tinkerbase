"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";

const field =
  "mt-1.5 w-full rounded-xl border-[2.5px] border-ink bg-paper px-4 py-3 text-[0.95rem] text-ink placeholder:text-muted/60 focus:bg-sun-tint focus:outline-none lg:py-[clamp(0.5rem,1.5vh,0.75rem)]";

// The log-in screen. Parent accounts don't exist yet, so nothing typed here is sent or stored anywhere:
// pressing the button explains that accounts open at launch.
export function LoginForm() {
  const [shown, setShown] = useState(false);
  const [note, setNote] = useState(false);

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    setNote(true);
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-4 lg:gap-[clamp(0.5rem,1.8vh,1rem)]">
      <div>
        <h2 className="text-2xl font-extrabold">Welcome back</h2>
        <p className="text-sm text-muted">Log in to see your child&apos;s lab, boxes and mentor.</p>
      </div>
      <label className="block text-sm font-semibold">
        Email
        <input type="email" name="email" autoComplete="username" placeholder="you@example.com" className={field} />
      </label>
      <label className="block text-sm font-semibold">
        <span className="flex items-center justify-between">
          Password
          <button type="button" onClick={() => setShown((s) => !s)} className="text-xs font-bold text-ship underline underline-offset-2">
            {shown ? "Hide" : "Show"}
          </button>
        </span>
        <input type={shown ? "text" : "password"} name="password" autoComplete="current-password" placeholder="••••••••" className={field} />
      </label>
      <div className="flex items-center justify-between text-sm">
        <label className="flex items-center gap-2 text-muted">
          <input type="checkbox" className="h-4 w-4 accent-[#ff5a1f]" /> Keep me logged in
        </label>
        <button type="button" onClick={() => setNote(true)} className="font-semibold text-ship underline underline-offset-2">Forgot password?</button>
      </div>
      <button type="submit" className="btn btn-primary w-full text-lg lg:!py-[clamp(0.55rem,1.6vh,0.8rem)]">Log in</button>

      {note && (
        <div role="status" className="fade-up rounded-xl border-2 border-ink bg-sun-tint p-4 text-sm leading-relaxed">
          <p className="font-display text-base font-extrabold">Accounts open at launch</p>
          <p className="mt-1">Nothing you typed was sent. Parent accounts aren&apos;t live yet, so there is nothing to log in to. Join the waitlist and we&apos;ll email you when they are.</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <Link href="/signup" className="btn btn-primary !px-4 !py-2 !text-sm">Reserve my account</Link>
            <Link href="/waitlist" className="btn btn-white !px-4 !py-2 !text-sm">Join the waitlist</Link>
          </div>
        </div>
      )}
    </form>
  );
}
