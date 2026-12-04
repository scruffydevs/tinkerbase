import type { PartId } from "@/lib/parts";

// Technical line drawings of each part, drawn on a 48 x 48 grid in the current text colour.
const PATHS: Record<PartId, React.ReactNode> = {
  nano: (
    <>
      <rect x="9" y="14" width="30" height="20" rx="2" />
      <rect x="5" y="20" width="4" height="8" rx="1" />
      <rect x="19" y="19" width="10" height="10" rx="1" />
      {[13, 17, 21, 25, 29, 33].map((x) => (
        <g key={x}>
          <circle cx={x} cy="16.5" r="0.9" fill="currentColor" stroke="none" />
          <circle cx={x} cy="31.5" r="0.9" fill="currentColor" stroke="none" />
        </g>
      ))}
    </>
  ),
  breadboard: (
    <>
      <rect x="6" y="11" width="36" height="26" rx="2.5" />
      <path d="M6 24h36" strokeDasharray="1 2.5" />
      {[12, 18, 24, 30, 36].map((x) => (
        <g key={x}>
          <circle cx={x} cy="17" r="0.9" fill="currentColor" stroke="none" />
          <circle cx={x} cy="20" r="0.9" fill="currentColor" stroke="none" />
          <circle cx={x} cy="28" r="0.9" fill="currentColor" stroke="none" />
          <circle cx={x} cy="31" r="0.9" fill="currentColor" stroke="none" />
        </g>
      ))}
    </>
  ),
  wires: (
    <>
      <path d="M8 34c6-14 12-14 16-6s10 8 16-8" />
      <path d="M8 26c6-10 14-10 18-4s8 6 14-4" />
      <rect x="5" y="32" width="5" height="4" rx="1" />
      <rect x="38" y="18" width="5" height="4" rx="1" />
    </>
  ),
  led: (
    <>
      <path d="M17 26v-6a7 7 0 0 1 14 0v6z" />
      <path d="M15 26h18" />
      <path d="M21 26v13M27 26v10" />
      <path d="M33 11l3-3M36 16h4M15 11l-3-3" />
    </>
  ),
  resistor: (
    <>
      <path d="M5 24h9M34 24h9" />
      <rect x="14" y="19" width="20" height="10" rx="5" />
      <path d="M19 19v10M24 19v10M29 19v10" />
    </>
  ),
  ldr: (
    <>
      <circle cx="24" cy="20" r="9" />
      <path d="M18 20h2l1.5-3 3 6 3-6 1.5 3h2" />
      <path d="M21 29v11M27 29v11" />
      <path d="M36 7l-4 4M40 12l-4 3" />
    </>
  ),
  buzzer: (
    <>
      <circle cx="24" cy="20" r="11" />
      <circle cx="24" cy="20" r="3" />
      <path d="M20 31v9M28 31v9" />
    </>
  ),
  ultrasonic: (
    <>
      <rect x="5" y="13" width="38" height="20" rx="2" />
      <circle cx="15" cy="23" r="6" />
      <circle cx="33" cy="23" r="6" />
      <path d="M18 33v5M22 33v5M26 33v5M30 33v5" />
    </>
  ),
  driver: (
    <>
      <rect x="7" y="9" width="34" height="30" rx="2" />
      <path d="M17 14v14M21 14v14M25 14v14M29 14v14M33 14v14" />
      <rect x="11" y="31" width="8" height="5" rx="1" />
      <rect x="29" y="31" width="8" height="5" rx="1" />
    </>
  ),
  motor: (
    <>
      <rect x="8" y="15" width="24" height="18" rx="3" />
      <path d="M32 19h4v10h-4" />
      <path d="M36 24h7" />
      <path d="M12 15v18" />
    </>
  ),
  chassis: (
    <>
      <path d="M8 18h32l-3 12H11z" />
      <circle cx="14" cy="34" r="5" />
      <circle cx="34" cy="34" r="5" />
      <circle cx="19" cy="23" r="1.2" fill="currentColor" stroke="none" />
      <circle cx="29" cy="23" r="1.2" fill="currentColor" stroke="none" />
    </>
  ),
  servo: (
    <>
      <rect x="9" y="18" width="30" height="18" rx="2" />
      <path d="M5 22h4M39 22h4" />
      <circle cx="18" cy="18" r="4" />
      <path d="M18 14l14-4" />
    </>
  ),
  battery: (
    <>
      <rect x="6" y="12" width="36" height="24" rx="2" />
      <path d="M15 12v24M24 12v24M33 12v24" />
      <path d="M9 9h3M36 9h3M37.5 7.5v3" />
    </>
  ),
  line: (
    <>
      <rect x="10" y="10" width="28" height="22" rx="2" />
      <circle cx="19" cy="21" r="3.5" />
      <circle cx="29" cy="21" r="3.5" />
      <path d="M8 40h32" strokeDasharray="3 3" />
    </>
  ),
  solar: (
    <>
      <path d="M8 30l6-18h26l-6 18z" />
      <path d="M17 21h20M11 21h0M20 12l-6 18M30 12l-6 18" />
      <path d="M24 30v8M16 40h16" />
      <circle cx="9" cy="9" r="3" />
    </>
  ),
  magnet: (
    <>
      <path d="M12 9h8v15a4 4 0 0 0 8 0V9h8v15a12 12 0 0 1-24 0z" />
      <path d="M12 15h8M28 15h8" />
      <path d="M18 42l2-4M24 43v-4M30 42l-2-4" />
    </>
  ),
  syringe: (
    <>
      <rect x="10" y="18" width="22" height="12" rx="1.5" />
      <path d="M32 24h7M39 18v12M4 24h6" />
      <path d="M15 18v4M20 18v4M25 18v4" />
    </>
  ),
  gears: (
    <>
      <circle cx="18" cy="20" r="7" />
      <circle cx="18" cy="20" r="2" />
      <path d="M18 9v4M18 27v4M7 20h4M25 20h4M10 12l3 3M23 25l3 3M10 28l3-3M23 15l3-3" />
      <circle cx="33" cy="33" r="5" />
      <path d="M33 25v3M33 38v3M25 33h3M38 33h3" />
    </>
  ),
  flask: (
    <>
      <path d="M19 7h10M21 7v12L11 38a3 3 0 0 0 3 4h20a3 3 0 0 0 3-4L27 19V7" />
      <path d="M15 31h18" />
      <circle cx="21" cy="36" r="1.3" fill="currentColor" stroke="none" />
      <circle cx="27" cy="34" r="1" fill="currentColor" stroke="none" />
    </>
  ),
};

export function PartIcon({ id, className }: { id: PartId; className?: string }) {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      className={className}
    >
      {PATHS[id]}
    </svg>
  );
}
