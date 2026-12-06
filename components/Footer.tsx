import Link from "next/link";
import { Wordmark } from "./Nav";

export function Footer() {
  return (
    <footer className="bg-ink text-white">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-5 py-10 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <Wordmark light />
          <p className="mt-2 text-sm text-white/70">Inventory-aware STEM kits. Pay only for what&apos;s new.</p>
          <nav aria-label="Footer" className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm font-semibold">
            <Link href="/" className="hover:text-sun">
              For families
            </Link>
            <Link href="/institutions" className="hover:text-sun">
              For schools &amp; institutions
            </Link>
            <Link href="/institutions#contact" className="hover:text-sun">
              Contact us
            </Link>
            <a href="mailto:team@tinkerbase.in" className="hover:text-sun">
              team@tinkerbase.in
            </a>
            <Link href="/faq" className="hover:text-sun">
              FAQ
            </Link>
            <Link href="/waitlist" className="hover:text-sun">
              Waitlist
            </Link>
            <Link href="/signup" className="hover:text-sun">
              Sign up
            </Link>
            <Link href="/login" className="hover:text-sun">
              Log in
            </Link>
          </nav>
        </div>
        <p className="max-w-sm text-xs leading-relaxed text-white/55">
          TinkerBase is in development. Projects, parts, boxes and prices shown are examples and may change.
        </p>
      </div>
    </footer>
  );
}
