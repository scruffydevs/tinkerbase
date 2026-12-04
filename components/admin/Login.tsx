"use client";

import type { FormEvent } from "react";
import { Wordmark } from "../Nav";

// The sign-in screen. Sign-in is bypassed for now: any entry (even an empty form) goes through. Real authentication has to
// be added before this dashboard ever shows real data.
export function Login({ onEnter }: { onEnter: () => void }) {
  function submit(e: FormEvent) {
    e.preventDefault();
    onEnter();
  }

  return (
    <main className="grid min-h-screen place-items-center bg-paper-deep px-5 py-10">
      <div className="w-full max-w-md">
        <div className="mb-6 flex justify-center">
          <Wordmark />
        </div>
        <form onSubmit={submit} className="card bg-white p-7">
          <p className="font-display text-xs font-extrabold uppercase tracking-widest text-ship">Team console</p>
          <h1 className="mt-1 text-3xl font-extrabold">Sign in</h1>
          <p className="mt-1 text-sm text-muted">For the TinkerBase team only.</p>

          <label className="mt-6 block text-sm font-semibold">
            Email
            <input
              type="email"
              name="email"
              autoComplete="username"
              placeholder="you@tinkerbase.example"
              className="mt-1.5 w-full rounded-xl border-[2.5px] border-ink bg-paper px-4 py-3 focus:bg-sun-tint focus:outline-none"
            />
          </label>
          <label className="mt-4 block text-sm font-semibold">
            Password
            <input
              type="password"
              name="password"
              autoComplete="current-password"
              placeholder="••••••••"
              className="mt-1.5 w-full rounded-xl border-[2.5px] border-ink bg-paper px-4 py-3 focus:bg-sun-tint focus:outline-none"
            />
          </label>
          <button type="submit" className="btn btn-primary mt-6 w-full text-lg">
            Sign in
          </button>

          <p className="mt-5 rounded-xl border-2 border-dashed border-ink/30 bg-sun-tint px-3 py-2 text-xs leading-relaxed">
            <strong>Demo mode:</strong> sign-in is switched off for now, so any entry works. This dashboard shows made-up children
            only. Real accounts, roles and two-step sign-in come before any real data.
          </p>
        </form>
      </div>
    </main>
  );
}
