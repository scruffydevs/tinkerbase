// Concept mark: a "T" built from three chunky blocks. The teal block is the part you add next.
export function LogoMark({ size = 36 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" role="img" aria-label="TinkerBase logo mark">
      <rect x="3" y="5" width="20" height="15" rx="5" fill="var(--brand)" />
      <rect x="25" y="5" width="20" height="15" rx="5" fill="var(--teal)" />
      <rect x="14" y="23" width="20" height="20" rx="5" fill="var(--brand)" />
    </svg>
  );
}

export function Logo() {
  return (
    <span className="inline-flex items-center gap-2">
      <LogoMark />
      <span className="font-display text-2xl font-semibold tracking-tight text-ink">tinkerbase</span>
    </span>
  );
}
