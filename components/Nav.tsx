const LINKS = [
  { href: "#how", label: "How it works" },
  { href: "#lab", label: "Your growing lab" },
  { href: "#mentor", label: "AI mentor" },
  { href: "#faq", label: "FAQ" },
];

export function Wordmark() {
  return (
    <span className="inline-flex items-center gap-2 font-display text-2xl font-extrabold tracking-tight">
      <svg viewBox="0 0 64 64" aria-hidden className="h-9 w-9">
        <rect width="64" height="64" rx="16" fill="#11193a" />
        <rect x="14" y="22" width="36" height="26" rx="8" fill="#ffc83d" />
        <circle cx="25" cy="33" r="5" fill="#11193a" />
        <circle cx="39" cy="33" r="5" fill="#11193a" />
        <path d="M32 22V14" stroke="#ff5a1f" strokeWidth="4" strokeLinecap="round" />
        <circle cx="32" cy="12" r="4" fill="#ff5a1f" />
      </svg>
      <span>
        Tinker<span className="text-signal">Base</span>
      </span>
    </span>
  );
}

export function Nav() {
  return (
    <header className="sticky top-0 z-30 border-b-2 border-ink bg-paper/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-3">
        <a href="#top" aria-label="TinkerBase home">
          <Wordmark />
        </a>
        <nav aria-label="Main" className="hidden items-center gap-6 text-[0.95rem] font-semibold md:flex">
          {LINKS.map((l) => (
            <a key={l.href} href={l.href} className="hover:text-signal">
              {l.label}
            </a>
          ))}
        </nav>
        <a href="#waitlist" className="btn btn-signal !px-5 !py-2.5 !text-base">
          Join the waitlist
        </a>
      </div>
    </header>
  );
}
