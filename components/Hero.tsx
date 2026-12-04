function Robot() {
  return (
    <svg viewBox="0 0 420 380" role="img" aria-label="A friendly robot car built from a kit" className="h-auto w-full">
      <ellipse cx="210" cy="352" rx="150" ry="16" fill="#11193a" opacity="0.12" />
      {/* wheels */}
      {[120, 300].map((x) => (
        <g key={x}>
          <circle cx={x} cy="302" r="42" fill="#11193a" />
          <circle cx={x} cy="302" r="17" fill="#ffc83d" stroke="#11193a" strokeWidth="4" />
          <circle cx={x} cy="302" r="5" fill="#11193a" />
        </g>
      ))}
      {/* antenna */}
      <path d="M210 150V96" stroke="#11193a" strokeWidth="6" strokeLinecap="round" />
      <circle cx="210" cy="82" r="17" fill="#ff5a1f" stroke="#11193a" strokeWidth="5" />
      {/* body */}
      <rect x="62" y="148" width="296" height="146" rx="38" fill="#ffc83d" stroke="#11193a" strokeWidth="6" />
      {/* eyes: the distance sensor */}
      {[148, 272].map((x) => (
        <g key={x}>
          <circle cx={x} cy="212" r="38" fill="#fff" stroke="#11193a" strokeWidth="6" />
          <circle cx={x} cy="212" r="21" fill="#11193a" />
          <circle cx={x + 7} cy="205" r="7" fill="#fff" />
        </g>
      ))}
      <path d="M180 266q30 20 60 0" fill="none" stroke="#11193a" strokeWidth="6" strokeLinecap="round" />
      {/* bolts */}
      {[82, 338].map((x) => (
        <circle key={x} cx={x} cy="168" r="6" fill="#11193a" />
      ))}
      {/* wire running out of the robot */}
      <path d="M358 214h26q16 0 16-16v-40" fill="none" stroke="#2c55ff" strokeWidth="6" strokeLinecap="round" strokeDasharray="2 12" />
    </svg>
  );
}

function Chip({ className, color, children }: { className: string; color: string; children: React.ReactNode }) {
  return (
    <span
      className={`float card absolute px-3.5 py-2 font-display text-sm font-bold ${color} ${className}`}
      style={{ boxShadow: "3px 3px 0 var(--color-ink)" }}
    >
      {children}
    </span>
  );
}

export function Hero() {
  return (
    <section id="top" className="grid-paper border-b-2 border-ink">
      <div className="mx-auto grid max-w-6xl items-center gap-10 px-5 pb-16 pt-12 md:grid-cols-[1.05fr_0.95fr] md:pb-24 md:pt-20">
        <div>
          <p className="inline-block rounded-full border-2 border-ink bg-sun px-4 py-1.5 text-sm font-bold">
            Monthly STEM kits for kids about 10 to 14
          </p>
          <h1 className="mt-5 font-display text-5xl font-extrabold leading-[1.02] tracking-tight sm:text-6xl lg:text-7xl">
            Build real robots.
            <br />
            <span className="relative inline-block">
              <span className="relative z-10">Pay only for what&apos;s new.</span>
              <span aria-hidden className="absolute -bottom-1 left-0 z-0 h-4 w-full -skew-x-6 bg-signal/70" />
            </span>
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-ink-soft sm:text-xl">
            TinkerBase sends a kit every month with only the parts your child doesn&apos;t own yet. Their lab grows, nothing is
            bought twice, and an AI mentor guides every build.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-4">
            <a href="#waitlist" className="btn btn-signal text-lg">
              Join the waitlist
            </a>
            <a href="#how" className="btn bg-white text-lg">
              See how it works
            </a>
          </div>
          <p className="mt-6 text-sm font-semibold text-ink-soft">
            Parents sign up &middot; Kids build &middot; Launching first in India
          </p>
        </div>

        <div className="relative mx-auto w-full max-w-md md:max-w-none">
          <div className="absolute inset-4 -z-0 rotate-3 rounded-[2rem] border-2 border-ink bg-volt-tint" aria-hidden />
          <div className="relative p-6">
            <Robot />
            <Chip className="left-0 top-4 [--r:-6deg]" color="bg-mint-tint">
              Arduino Nano
            </Chip>
            <Chip className="right-0 top-14 [--r:5deg]" color="bg-signal-tint">
              Motor driver
            </Chip>
            <Chip className="bottom-10 left-2 [--r:4deg]" color="bg-sun-tint">
              Distance sensor
            </Chip>
          </div>
        </div>
      </div>
    </section>
  );
}
