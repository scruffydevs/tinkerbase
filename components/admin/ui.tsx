import type { ReactNode } from "react";

// Small building blocks shared by the admin screens: a calmer, denser version of the site's look.

export function Panel({ title, aside, children, className = "" }: { title?: ReactNode; aside?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={`rounded-xl border-2 border-ink bg-white ${className}`}>
      {(title || aside) && (
        <header className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-ink/10 px-4 py-3">
          <h3 className="font-display text-lg font-extrabold">{title}</h3>
          {aside && <div className="text-xs text-muted">{aside}</div>}
        </header>
      )}
      <div className="p-4">{children}</div>
    </section>
  );
}

export function Stat({ label, value, note, tone = "bg-white" }: { label: string; value: ReactNode; note?: ReactNode; tone?: string }) {
  return (
    <div className={`rounded-xl border-2 border-ink px-4 py-3 ${tone}`}>
      <p className="text-[11px] font-bold uppercase tracking-wider text-muted">{label}</p>
      <p className="mt-0.5 font-display text-3xl font-extrabold leading-none tabular-nums">{value}</p>
      {note && <p className="mt-1 text-xs text-muted">{note}</p>}
    </div>
  );
}

const TONES: Record<string, string> = {
  green: "bg-own-tint text-own border-own/40",
  orange: "bg-ship-tint text-ship border-ship/40",
  blue: "bg-volt-tint text-volt border-volt/40",
  yellow: "bg-sun-tint text-ink border-sun",
  grey: "bg-paper-deep text-muted border-ink/15",
  ink: "bg-ink text-white border-ink",
  pink: "bg-pink/25 text-ink border-pink",
};

export function Badge({ tone = "grey", children, title }: { tone?: keyof typeof TONES; children: ReactNode; title?: string }) {
  return (
    <span title={title} className={`inline-flex items-center gap-1 whitespace-nowrap rounded-full border px-2 py-0.5 text-[11px] font-bold ${TONES[tone]}`}>
      {children}
    </span>
  );
}

export function TierBadge({ tier }: { tier: 0 | 1 | 2 }) {
  const t = tier === 0 ? { tone: "ink", label: "Tier 0 · private", title: "Never leaves the vault, never sent to a model" } : tier === 1 ? { tone: "blue", label: "Tier 1 · masked", title: "Names and places masked before a model sees it" } : { tone: "grey", label: "Tier 2 · open", title: "Sent as written" };
  return (
    <Badge tone={t.tone} title={t.title}>
      {tier === 0 && <span aria-hidden>&#128274;</span>}
      {t.label}
    </Badge>
  );
}

export function Bar({ value, max = 1, tone = "bg-own", label }: { value: number; max?: number; tone?: string; label?: string }) {
  return (
    <span className="flex items-center gap-2">
      <span className="h-2 w-20 overflow-hidden rounded-full border border-ink bg-paper" role="img" aria-label={label}>
        <span className={`block h-full ${tone}`} style={{ width: `${Math.min(100, (value / max) * 100)}%` }} />
      </span>
    </span>
  );
}

export function Empty({ children }: { children: ReactNode }) {
  return <p className="rounded-lg border-2 border-dashed border-ink/25 px-3 py-4 text-center text-sm text-muted">{children}</p>;
}

export function Avatar({ name, color, size = "h-9 w-9" }: { name: string; color?: string; size?: string }) {
  return (
    <span className={`flex ${size} shrink-0 items-center justify-center rounded-full border-2 border-ink font-display font-extrabold ${color ?? "bg-sun"}`}>
      {name[0]}
    </span>
  );
}

export const AVATAR_COLORS: Record<string, string> = {
  aarav: "bg-sun", meera: "bg-own text-white", kabir: "bg-pink", ananya: "bg-volt text-white", rohan: "bg-ship text-white", zoya: "bg-sun-tint",
};

export const STATUS_TONE: Record<string, "green" | "yellow" | "grey"> = { active: "green", trial: "yellow", paused: "grey" };
