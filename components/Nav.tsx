const LINKS = [
  { href: "#how", label: "How it works" },
  { href: "#kits", label: "Kits" },
  { href: "#model", label: "The model" },
  { href: "#builder", label: "Build a box" },
  { href: "#mentor", label: "AI mentor" },
  { href: "#faq", label: "FAQ" },
];

export function Wordmark({ light = false }: { light?: boolean }) {
  return (
    <span className={`inline-flex items-center gap-2 font-display text-2xl font-extrabold tracking-tight ${light ? "text-white" : "text-ink"}`}>
      <svg viewBox="0 0 64 64" aria-hidden className="h-9 w-9">
        <rect x="3" y="3" width="58" height="58" rx="15" fill="#ffc83d" stroke="#11193a" strokeWidth="5" />
        <path d="M19 23h26M32 23v22" stroke="#11193a" strokeWidth="6.5" strokeLinecap="round" />
        <circle cx="45" cy="43" r="6" fill="#ff5a1f" stroke="#11193a" strokeWidth="3" />
      </svg>
      <span>
        Tinker<span className="text-ship">Base</span>
      </span>
    </span>
  );
}

export function Nav() {
  return (
    <header className="sticky top-0 z-40 border-b-[2.5px] border-ink bg-paper/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-3">
        <a href="#top" aria-label="TinkerBase home">
          <Wordmark />
        </a>
        <nav aria-label="Main" className="hidden items-center gap-6 font-display text-[0.95rem] font-bold lg:flex">
          {LINKS.map((l) => (
            <a key={l.href} href={l.href} className="decoration-ship decoration-[3px] underline-offset-[6px] hover:underline">
              {l.label}
            </a>
          ))}
        </nav>
        <a href="#waitlist" className="btn btn-primary whitespace-nowrap !px-4 !py-2.5 !text-base sm:!px-5">
          <span className="sm:hidden">Join waitlist</span>
          <span className="hidden sm:inline">Join the waitlist</span>
        </a>
      </div>
    </header>
  );
}
