import { SubscriptionApp } from "@/components/subscription/SubscriptionApp";

export const metadata = {
  title: "Subscription | TinkerBase",
};

export default function SubscriptionPage() {
  return (
    <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-5 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-1">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-teal">Subscription</p>
          <h1 className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">Your lab builds itself</h1>
        </div>
        <p className="max-w-xl text-sm leading-snug text-muted">
          Every box adds to your lab automatically. Nothing to tick or type: each month we send only what you don&apos;t
          already have.
        </p>
      </div>

      <SubscriptionApp />

      <p className="mt-8 text-xs text-muted">
        Concept prototype. The learning path, part prices and box contents are illustrative placeholders, not supplier quotes.
        The lab is saved only in this browser.
      </p>
    </main>
  );
}
