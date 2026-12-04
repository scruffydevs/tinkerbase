import { Wordmark } from "./Nav";

export function Footer() {
  return (
    <footer className="border-t border-white/10 bg-night text-white">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-5 py-10 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <Wordmark light />
          <p className="mt-2 text-sm text-white/55">Monthly electronics kits that only send what&apos;s new.</p>
        </div>
        <p className="max-w-sm text-xs leading-relaxed text-white/45">
          TinkerBase is in development. Projects, parts and boxes shown are examples and may change.
        </p>
      </div>
    </footer>
  );
}
