import { Wordmark } from "./Nav";

export function Footer() {
  return (
    <footer className="bg-ink text-paper">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-5 py-10 sm:flex-row sm:items-center sm:justify-between">
        <div className="[&_span]:text-paper">
          <Wordmark />
          <p className="mt-2 text-sm text-paper/70">Your child&apos;s first engineering lab. Coming first to India.</p>
        </div>
        <p className="text-sm text-paper/60">
          TinkerBase is an early-stage idea. Details, boxes and prices shown here are examples and may change.
        </p>
      </div>
    </footer>
  );
}
