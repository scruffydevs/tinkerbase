"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import type { PartId } from "@/lib/parts";
import { IsoScene, type SceneItem } from "../IsoScene";

// A split-screen layout for the account pages: a colourful panel with the floating box on the left, the form on the right.
const PARTS: PartId[] = ["nano", "driver", "ultrasonic", "motor", "chassis", "servo"];
const ITEMS: SceneItem[] = PARTS.map((part, i) => ({ key: part, part, zone: "float", slot: i, state: i < 2 ? "reused" : "new" }));

export type AuthTab = "signup" | "login";

export function AuthShell({ tab, title, intro, children, perks }: { tab: AuthTab; title: string; intro: string; children: ReactNode; perks: string[] }) {
  return (
    <main className="grid lg:grid-cols-[1.05fr_1fr]">
      <section className="grid-night relative overflow-hidden border-b-[2.5px] border-ink bg-ink px-5 py-12 text-white lg:border-b-0 lg:border-r-[2.5px] lg:px-10 lg:py-16">
        <div aria-hidden className="pointer-events-none absolute -left-24 top-1/2 h-72 w-72 rounded-full bg-ship/30 blur-[90px]" />
        <div className="relative mx-auto max-w-xl">
          <span className="sticker bg-sun text-ink">&#9889; Early access</span>
          <h1 className="mt-5 text-4xl font-extrabold leading-[1.02] sm:text-5xl">{title}</h1>
          <p className="mt-4 max-w-md text-lg text-white/80">{intro}</p>
          <ul className="mt-6 space-y-2.5 font-semibold">
            {perks.map((p) => (
              <li key={p} className="flex items-center gap-2.5">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 border-white bg-own text-xs">&#10003;</span>
                {p}
              </li>
            ))}
          </ul>
          <div className="mt-12 hidden sm:block">
            <IsoScene items={ITEMS} showLab={false} dark boxLabel="Your first box" zoom={1.25} offset={[-120, 20]} ariaLabel="A TinkerBase box with parts floating above it" className="max-w-md" />
          </div>
        </div>
      </section>

      <section className="flex items-start justify-center bg-paper px-5 py-12 lg:items-center lg:px-10">
        <div className="w-full max-w-md">
          <div role="tablist" aria-label="Account" className="mb-5 grid grid-cols-2 gap-2 rounded-full border-[2.5px] border-ink bg-white p-1.5">
            {([["signup", "Sign up", "/signup"], ["login", "Log in", "/login"]] as const).map(([k, l, href]) => (
              <Link key={k} href={href} role="tab" aria-selected={tab === k} className={`rounded-full py-2 text-center font-display font-bold transition-colors ${tab === k ? "bg-ink text-white" : "hover:bg-sun-tint"}`}>
                {l}
              </Link>
            ))}
          </div>
          <div className="card bg-white p-6 sm:p-7">{children}</div>
          <p className="mt-4 text-center text-sm text-muted">
            Just want updates? <Link href="/waitlist" className="font-bold text-ship underline underline-offset-4">Join the waitlist</Link>
          </p>
        </div>
      </section>
    </main>
  );
}
