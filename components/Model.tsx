import { Reveal } from "./Reveal";

// Paste the video ID from a YouTube link here (the part after "v=" in youtube.com/watch?v=XXXXXXXXXXX, or after
// youtu.be/). While it is empty, the page shows a placeholder where the video will go.
const YOUTUBE_ID = "zwOw78lfSU0";

function Video() {
  return (
    <div className="card overflow-hidden bg-ink p-2 sm:p-3">
      <div className="relative aspect-video overflow-hidden rounded-xl border-2 border-white/20 bg-night">
        {YOUTUBE_ID ? (
          <iframe
            className="absolute inset-0 h-full w-full"
            src={`https://www.youtube-nocookie.com/embed/${YOUTUBE_ID}?rel=0`}
            title="TinkerBase: how it works"
            loading="lazy"
            allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen"
            referrerPolicy="strict-origin-when-cross-origin"
            allowFullScreen
          />
        ) : (
          <div className="grid-night absolute inset-0 flex flex-col items-center justify-center gap-4 px-6 text-center text-white">
            <span className="flex h-20 w-20 items-center justify-center rounded-full border-[3px] border-white bg-ship shadow-[4px_4px_0_var(--color-sun)]">
              <svg viewBox="0 0 24 24" aria-hidden className="ml-1 h-9 w-9 fill-white">
                <path d="M8 5v14l11-7z" />
              </svg>
            </span>
            <p className="font-display text-2xl font-extrabold sm:text-3xl">Your YouTube video goes here</p>
            <p className="max-w-md text-sm text-white/70">
              A short film showing how the box, the lab and the mentor work. Add the link to switch this placeholder on.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

export function Model() {
  return (
    <section id="model" className="border-b-[2.5px] border-ink">
      <div className="mx-auto max-w-6xl px-5 py-24">
        <Reveal className="max-w-3xl">
          <span className="sticker bg-white text-ship">Inventory-aware pricing</span>
          <h2 className="mt-5 text-4xl font-extrabold leading-[1.05] sm:text-6xl">
            One flat plan. Parts only when <span className="marker">they&apos;re new.</span>
          </h2>
          <p className="mt-5 text-lg leading-relaxed text-muted sm:text-xl">
            Most kits send a full set every time, even the parts your child already has. TinkerBase is inventory-aware: it keeps track of
            the lab at home, so every box is made just for your child.
          </p>
        </Reveal>

        <div className="mt-12 grid items-center gap-5 md:grid-cols-[1fr_auto_1fr_auto_1fr]">
          <Reveal className="card h-full -rotate-1 bg-white p-6">
            <span className="sticker bg-volt-tint !text-xs">Every month</span>
            <h3 className="mt-4 text-2xl font-extrabold">Flat monthly plan</h3>
            <ul className="mt-3 space-y-2 text-muted">
              <li>&#10022; AI mentor for every build</li>
              <li>&#10022; Guided projects, step by step</li>
              <li>&#10022; Progress updates for parents</li>
            </ul>
          </Reveal>
          <span aria-hidden className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border-[2.5px] border-ink bg-sun font-display text-3xl font-extrabold">
            +
          </span>
          <Reveal delay={120} className="card h-full rotate-1 bg-ship p-6 text-white">
            <span className="sticker bg-white !text-xs text-ink">Only what&apos;s missing</span>
            <h3 className="mt-4 text-2xl font-extrabold">The new parts</h3>
            <p className="mt-3 leading-relaxed text-white/90">
              Each box holds just what this month&apos;s projects need and your child&apos;s lab doesn&apos;t have yet.
            </p>
          </Reveal>
          <span aria-hidden className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border-[2.5px] border-ink bg-sun font-display text-3xl font-extrabold">
            =
          </span>
          <Reveal delay={240} className="card h-full -rotate-1 bg-own p-6 text-white">
            <span className="sticker bg-white !text-xs text-ink">The result</span>
            <h3 className="mt-4 text-2xl font-extrabold">A box that shrinks</h3>
            <p className="mt-3 leading-relaxed text-white/90">
              As the lab grows, fewer parts ship. You pay for the learning, not for the same parts again.
            </p>
          </Reveal>
        </div>

        <Reveal className="mt-12">
          <div className="mx-auto mb-5 max-w-2xl text-center">
            <h3 className="text-3xl font-extrabold sm:text-4xl">See it in action</h3>
            <p className="mt-2 text-muted">A short film on how the model works.</p>
          </div>
          <div className="mx-auto max-w-4xl">
            <Video />
          </div>
        </Reveal>
      </div>
    </section>
  );
}
