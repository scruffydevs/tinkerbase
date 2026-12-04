import { shortName, type Category, type Part } from "@/lib/catalog";

type Props = {
  part: Part;
  category: Category;
  qty: number;
  arrivedIn: number[];
  // How many projects in the library use this part, to show how much it gets reused.
  usedIn: number;
  onReport: () => void;
};

// Read-only row: the lab fills itself from delivered boxes. A parent can report a broken or lost part.
export function PartRow({ part, category, qty, arrivedIn, usedIn, onReport }: Props) {
  const arrived = arrivedIn.length === 1 ? `Month ${arrivedIn[0]}` : `Months ${arrivedIn.join(", ")}`;

  return (
    <li className="flex items-center gap-2.5 py-2">
      <div
        aria-hidden
        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg font-display text-[10px] font-semibold ${category.tone}`}
      >
        {part.code}
      </div>
      <div className="min-w-0 flex-1" title={`${part.name}. ${part.blurb}`}>
        <p className="truncate text-sm font-bold leading-tight">{shortName(part.id)}</p>
        <p className="text-[11px] leading-tight text-muted">
          {arrived} &middot; used in {usedIn} {usedIn === 1 ? "project" : "projects"}
        </p>
      </div>
      <span className="font-display text-lg font-semibold tabular-nums text-teal-dark" aria-label={`${qty} in your lab`}>
        &times;{qty}
      </span>
      <button
        type="button"
        onClick={onReport}
        aria-label={`Report ${part.name} broken or lost`}
        title="Broken or lost? We'll replace it if a project still needs it."
        className="shrink-0 rounded-full px-2 py-1 text-[11px] font-semibold text-muted underline hover:text-brand-dark focus-visible:outline-2 focus-visible:outline-teal"
      >
        Lost?
      </button>
    </li>
  );
}
