import Link from "next/link";

// On the home page the section links scroll; on the other pages they go back to the home page first.
const homeLinks = (prefix: string) => [
  { href: `${prefix}#how`, label: "How it works" },
  { href: `${prefix}#kits`, label: "Kits" },
  { href: `${prefix}#pricing`, label: "Pricing" },
  { href: `${prefix}#mentor`, label: "AI mentor" },
  { href: "/faq", label: "FAQ" },
];

const INSTITUTION_LINKS = [
  { href: "#who", label: "Who it's for" },
  { href: "#workshops", label: "Workshops" },
  { href: "#curriculum", label: "Curriculum" },
  { href: "#contact", label: "Get in touch" },
];

export function Wordmark({ light = false }: { light?: boolean }) {
  return (
    <span className={`inline-flex items-center gap-2 font-display text-2xl font-extrabold tracking-tight ${light ? "text-white" : "text-ink"}`}>
      <svg viewBox="0 0 64 64" aria-hidden className="h-9 w-9 shrink-0">
        <rect x="3" y="3" width="58" height="58" rx="15" fill="#ffc83d" stroke="#11193a" strokeWidth="5" />
        <path d="M19 23h26M32 23v22" stroke="#11193a" strokeWidth="6.5" strokeLinecap="round" />
        <circle cx="45" cy="43" r="6" fill="#ff5a1f" stroke="#11193a" strokeWidth="3" />
      </svg>
      <span className="hidden min-[400px]:inline">
        Tinker<span className="text-ship">Base</span>
      </span>
    </span>
  );
}

export type NavPage = "home" | "institutions" | "site";

export function Nav({ page = "home" }: { page?: NavPage }) {
  const institutions = page === "institutions";
  const links = institutions ? INSTITUTION_LINKS : homeLinks(page === "home" ? "" : "/");

  return (
    <header className="sticky top-0 z-40 border-b-[2.5px] border-ink bg-paper/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-5 py-3">
        <Link href="/" aria-label="TinkerBase home">
          <Wordmark />
        </Link>
        <nav aria-label="Main" className="hidden items-center gap-5 font-display text-[0.95rem] font-bold xl:flex">
          {links.map((l) => (
            <Link key={l.href} href={l.href} className="whitespace-nowrap decoration-ship decoration-[3px] underline-offset-[6px] hover:underline">
              {l.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-2.5">
          {institutions ? (
            <>
              <Link href="/" className="btn btn-white whitespace-nowrap !px-4 !py-2.5 !text-base">
                <span aria-hidden>&larr;</span>
                <span className="sm:hidden">Families</span>
                <span className="hidden sm:inline">For families</span>
              </Link>
              <Link href="#contact" className="btn btn-primary whitespace-nowrap !px-4 !py-2.5 !text-base">
                <span className="sm:hidden">Contact</span>
                <span className="hidden sm:inline">Get in touch</span>
              </Link>
            </>
          ) : (
            <>
              <Link href="/login" className="hidden whitespace-nowrap font-display text-[0.95rem] font-bold decoration-ship decoration-[3px] underline-offset-[6px] hover:underline lg:inline">
                Log in
              </Link>
              <Link href="/institutions" className="btn btn-sun whitespace-nowrap !px-4 !py-2.5 !text-base">
                <span aria-hidden>&#127979;</span>
                <span className="sm:hidden">Schools</span>
                <span className="hidden sm:inline">For schools &amp; institutions</span>
              </Link>
              <Link href="/waitlist" className="btn btn-primary whitespace-nowrap !px-4 !py-2.5 !text-base">
                <span className="sm:hidden">Join</span>
                <span className="hidden sm:inline">Join the waitlist</span>
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
