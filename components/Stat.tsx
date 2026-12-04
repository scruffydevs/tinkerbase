export const rupees = (n: number) => "₹" + n.toLocaleString("en-IN");

export function Stat({ label, value, note }: { label: string; value: string; note?: string }) {
  return (
    <div className="rounded-xl bg-card px-3 py-2">
      <p className="text-[10px] font-bold uppercase tracking-wider text-muted">{label}</p>
      <p className="font-display text-xl font-semibold leading-tight tabular-nums">{value}</p>
      {note && <p className="text-[11px] leading-tight text-muted">{note}</p>}
    </div>
  );
}
