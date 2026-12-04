"use client";

import { useEffect, useState } from "react";

const LINKS = [
  { href: "#model", label: "The model" },
  { href: "#how", label: "How it works" },
  { href: "#builder", label: "Build a box" },
  { href: "#mentor", label: "AI mentor" },
  { href: "#faq", label: "FAQ" },
];

export function Wordmark({ light = false }: { light?: boolean }) {
  return (
    <span className={`inline-flex items-center gap-2.5 text-lg font-semibold tracking-tight ${light ? "text-white" : "text-ink"}`}>
      <svg viewBox="0 0 64 64" aria-hidden className="h-7 w-7">
        <rect width="64" height="64" rx="14" fill={light ? "#ffffff" : "#0a0f1e"} />
        <path d="M18 22h28M32 22v24" stroke={light ? "#0a0f1e" : "#ffffff"} strokeWidth="6" strokeLinecap="round" />
        <circle cx="46" cy="44" r="6" fill="#ff5a1f" />
      </svg>
      TinkerBase
    </span>
  );
}

export function Nav() {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > window.innerHeight * 0.8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 transition-colors duration-300 ${
        scrolled ? "border-b border-line bg-bg/85 backdrop-blur-md" : "bg-transparent"
      }`}
    >
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-3.5">
        <a href="#top" aria-label="TinkerBase home">
          <Wordmark light={!scrolled} />
        </a>
        <nav aria-label="Main" className={`hidden items-center gap-7 text-sm md:flex ${scrolled ? "text-muted" : "text-white/70"}`}>
          {LINKS.map((l) => (
            <a key={l.href} href={l.href} className={scrolled ? "hover:text-ink" : "hover:text-white"}>
              {l.label}
            </a>
          ))}
        </nav>
        <a href="#waitlist" className="btn btn-primary !px-4 !py-2.5 text-sm">
          Join the waitlist
        </a>
      </div>
    </header>
  );
}
