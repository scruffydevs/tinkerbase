"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Logo } from "./Logo";

const LIVE = [
  { href: "/inventory", label: "My Inventory" },
  { href: "/subscription", label: "Subscription" },
  { href: "/mentor", label: "AI Mentor" },
];
const SOON = ["Projects", "Circuit Studio"];

export function SiteHeader() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-20 border-b border-line bg-background/90 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <Link href="/inventory" aria-label="TinkerBase home">
          <Logo />
        </Link>
        <nav aria-label="Main" className="flex items-center gap-1 overflow-x-auto text-sm font-semibold">
          {LIVE.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`whitespace-nowrap rounded-full px-4 py-2 transition-colors ${
                  active ? "bg-ink text-white" : "text-ink hover:bg-sun-tint"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
          {SOON.map((label) => (
            <span
              key={label}
              title="Coming soon"
              className="hidden cursor-not-allowed whitespace-nowrap rounded-full px-4 py-2 text-muted md:inline-block"
            >
              {label}
            </span>
          ))}
        </nav>
      </div>
    </header>
  );
}
