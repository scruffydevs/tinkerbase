import { MentorApp } from "@/components/mentor/MentorApp";

export const metadata = {
  title: "AI Mentor | TinkerBase",
};

export default function MentorPage() {
  return (
    <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-5 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-1">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-teal">AI Mentor</p>
          <h1 className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">Build it with your mentor</h1>
        </div>
        <p className="max-w-xl text-sm leading-snug text-muted">
          Your mentor knows what is in your lab, explains why each step works, and helps when something doesn&apos;t. The builder
          shows the circuit, the wiring and the code side by side.
        </p>
      </div>

      <p className="mt-3 rounded-xl bg-sun-tint px-4 py-2 text-sm font-semibold text-sun-dark">
        Concept preview. The chat and builder are a design mock-up with sample content: the mentor isn&apos;t connected and
        nothing you type is sent.
      </p>

      <MentorApp />
    </main>
  );
}
