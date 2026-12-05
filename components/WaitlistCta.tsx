import Link from "next/link";

// The closing call to action on the home page. The form itself lives on /waitlist.
export function WaitlistCta() {
  return (
    <section className="relative overflow-hidden border-b-[2.5px] border-ink bg-ship text-white">
      <div aria-hidden className="dots pointer-events-none absolute inset-0 opacity-40" />
      <div className="relative mx-auto flex max-w-4xl flex-col items-center gap-6 px-5 py-16 text-center sm:py-20">
        <span className="sticker bg-sun text-ink">&#9889; Early access</span>
        <h2 className="text-4xl font-extrabold leading-[1.05] sm:text-6xl">Start your child&apos;s lab</h2>
        <p className="max-w-xl text-lg text-white/90">Join the waitlist to hear first when TinkerBase launches: inventory-aware STEM boxes, with no card and no commitment.</p>
        <div className="flex flex-wrap justify-center gap-3">
          <Link href="/waitlist" className="btn btn-sun text-lg">Join the waitlist</Link>
          <Link href="/signup" className="btn btn-white text-lg">Create an account</Link>
        </div>
      </div>
    </section>
  );
}
