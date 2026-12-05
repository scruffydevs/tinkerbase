import type { PartId } from "@/lib/parts";
import { PartIcon } from "../PartIcon";
import { ProjectArt } from "../ProjectArt";
import { Reveal } from "../Reveal";

/* ---------------- Hero ---------------- */

export function InstitutionsHero() {
  return (
    <section className="grid-paper border-b-[2.5px] border-ink">
      <div className="mx-auto grid max-w-6xl items-center gap-10 px-5 py-16 lg:grid-cols-[1.1fr_0.9fr] lg:py-20">
        <div>
          <div className="flex flex-wrap gap-2.5">
            <span className="sticker bg-sun">For schools &amp; institutions</span>
            <span className="sticker bg-white">Workshops &middot; Labs &middot; Curriculum</span>
          </div>
          <h1 className="mt-6 text-5xl font-extrabold leading-[0.98] sm:text-6xl lg:text-[4.2rem]">
            Hands-on STEM that fits <span className="marker [--marker:var(--color-own)]">your timetable.</span>
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted sm:text-xl">
            TinkerBase brings real science, electronics, robotics and engineering projects to schools, colleges, tinkering labs,
            NGOs and companies, with workshops, inventory-aware take-home kits and projects mapped to your syllabus.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-4">
            <a href="#contact" className="btn btn-primary text-lg">
              Book a workshop
            </a>
            <a href="#workshops" className="btn btn-white text-lg">
              See workshops &rarr;
            </a>
          </div>
        </div>

        <div className="relative">
          <div aria-hidden className="absolute inset-2 rotate-3 rounded-[2rem] border-[2.5px] border-ink bg-own" />
          <div className="relative -rotate-1 grid grid-cols-2 gap-3 rounded-[2rem] border-[2.5px] border-ink bg-white p-4 shadow-[6px_6px_0_var(--color-ink)]">
            {["traffic", "hydraulic", "crane", "chemistry"].map((id) => (
              <div key={id} className="overflow-hidden rounded-xl border-2 border-ink bg-sun-tint">
                <ProjectArt id={id} mode="live" className="block h-auto w-full" />
              </div>
            ))}
          </div>
          <span className="sticker float absolute -right-2 -top-3 bg-pink [--r:5deg]">Class of 40? No problem</span>
        </div>
      </div>
    </section>
  );
}

/* ---------------- Who it's for ---------------- */

const WHO: { t: string; d: string; icon: PartId; bg: string }[] = [
  { t: "Schools", d: "STEM periods, science weeks and clubs for classes 5 to 10.", icon: "flask", bg: "bg-sun-tint" },
  { t: "Tinkering labs", d: "Ready-made projects and kits that keep an existing lab busy all year.", icon: "nano", bg: "bg-own-tint" },
  { t: "Colleges", d: "Outreach programmes and student-led workshops for younger learners.", icon: "gears", bg: "bg-volt-tint" },
  { t: "After-school centres", d: "A full term of weekly builds with kits each child keeps using.", icon: "chassis", bg: "bg-ship-tint" },
  { t: "NGOs and CSR teams", d: "STEM programmes for communities, with reusable kits that stretch budgets.", icon: "solar", bg: "bg-pink/25" },
  { t: "Companies", d: "Family days and team events where kids and parents build together.", icon: "servo", bg: "bg-white" },
];

export function WhoFor() {
  return (
    <section id="who" className="border-b-[2.5px] border-ink">
      <div className="mx-auto max-w-6xl px-5 py-24">
        <Reveal className="max-w-3xl">
          <span className="sticker bg-white text-ship">Who it&apos;s for</span>
          <h2 className="mt-5 text-4xl font-extrabold leading-[1.05] sm:text-6xl">Built for groups of every size</h2>
        </Reveal>
        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {WHO.map((w, i) => (
            <Reveal key={w.t} delay={i * 70} className={`card p-6 ${w.bg}`}>
              <span className="flex h-12 w-12 items-center justify-center rounded-xl border-[2.5px] border-ink bg-white">
                <PartIcon id={w.icon} className="h-8 w-8" />
              </span>
              <h3 className="mt-4 text-2xl font-extrabold">{w.t}</h3>
              <p className="mt-2 leading-relaxed text-muted">{w.d}</p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------------- Workshops ---------------- */

const WORKSHOPS = [
  {
    name: "Taster workshop",
    length: "One session",
    bg: "bg-sun",
    points: ["One project, built start to finish", "All parts and tools brought by us", "Great for science days and fairs"],
  },
  {
    name: "Weekend bootcamp",
    length: "Two to three days",
    bg: "bg-own text-white",
    points: ["Three to four projects across STEM", "Ends with a mini showcase", "Students take their builds home"],
  },
  {
    name: "Term programme",
    length: "Weekly, one term",
    bg: "bg-ship text-white",
    points: ["A project every week, mapped to the syllabus", "Inventory-aware kits: only new parts each module", "Progress reports for teachers and parents"],
  },
  {
    name: "Teacher training",
    length: "Half or full day",
    bg: "bg-volt text-white",
    points: ["Hands-on training for your staff", "Lesson plans and project guides", "Ongoing help from the AI mentor"],
  },
];

export function Workshops() {
  return (
    <section id="workshops" className="dots border-b-[2.5px] border-ink bg-sun-tint">
      <div className="mx-auto max-w-6xl px-5 py-24">
        <Reveal className="max-w-3xl">
          <span className="sticker bg-white">Workshops</span>
          <h2 className="mt-5 text-4xl font-extrabold leading-[1.05] sm:text-6xl">
            From one afternoon to <span className="marker [--marker:var(--color-pink)]">a full term</span>
          </h2>
          <p className="mt-5 text-lg leading-relaxed text-muted sm:text-xl">
            Our team runs the sessions on your campus, or trains your teachers to run them. Every child builds with their own
            hands, not just watches.
          </p>
        </Reveal>
        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {WORKSHOPS.map((w, i) => (
            <Reveal key={w.name} delay={i * 90}>
              <article className={`card h-full p-6 ${w.bg} ${i % 2 ? "rotate-1" : "-rotate-1"} transition-transform hover:rotate-0`}>
                <span className="sticker bg-white !px-2.5 !py-0.5 !text-xs text-ink">{w.length}</span>
                <h3 className="mt-4 text-2xl font-extrabold">{w.name}</h3>
                <ul className="mt-4 space-y-2 text-sm">
                  {w.points.map((p) => (
                    <li key={p} className="flex gap-2">
                      <span aria-hidden>&#10022;</span>
                      <span className="opacity-90">{p}</span>
                    </li>
                  ))}
                </ul>
              </article>
            </Reveal>
          ))}
        </div>
        <p className="mt-6 text-sm text-muted">Example formats. We shape each programme around your timetable and class sizes.</p>
      </div>
    </section>
  );
}

/* ---------------- Curriculum ---------------- */

const MAPPING = [
  { topic: "Electric current and circuits", subject: "Science", project: "Traffic light", id: "traffic" },
  { topic: "Magnetic effects of current", subject: "Science", project: "Electromagnet crane", id: "crane" },
  { topic: "Acids, bases and salts", subject: "Science", project: "Colour-change chemistry", id: "chemistry" },
  { topic: "Sources of energy", subject: "Science", project: "Solar-powered fan", id: "solar" },
  { topic: "Force and pressure", subject: "Science", project: "Hydraulic arm", id: "hydraulic" },
  { topic: "Sound, sensors and measurement", subject: "Science and maths", project: "Distance alarm", id: "alarm" },
  { topic: "Coding and automation", subject: "Computing", project: "Obstacle-avoiding robot", id: "obstacle" },
];

const STEPS = [
  { t: "Share your syllabus", d: "Tell us your board, classes and the topics you want to cover this year." },
  { t: "We map the projects", d: "Each topic gets a hands-on project, with a lesson plan and worksheet." },
  { t: "Kits arrive by module", d: "Inventory-aware: the class kit grows, and each module only adds new parts." },
  { t: "Track progress", d: "Teachers see what each group has built and where they got stuck." },
];

export function Curriculum() {
  return (
    <section id="curriculum" className="border-b-[2.5px] border-ink">
      <div className="mx-auto max-w-6xl px-5 py-24">
        <Reveal className="max-w-3xl">
          <span className="sticker bg-white text-volt">Curriculum fit</span>
          <h2 className="mt-5 text-4xl font-extrabold leading-[1.05] sm:text-6xl">
            Projects that match <span className="marker">what you already teach</span>
          </h2>
          <p className="mt-5 text-lg leading-relaxed text-muted sm:text-xl">
            Each project is linked to a topic from the science, maths or computing syllabus, so a TinkerBase session reinforces
            the chapter instead of competing with it. It supports the experiential, hands-on learning that NEP 2020 calls for.
          </p>
        </Reveal>

        <div className="card mt-12 overflow-hidden">
          <div className="hidden grid-cols-[1.2fr_0.8fr_1.2fr_auto] gap-4 border-b-[2.5px] border-ink bg-ink px-5 py-3 font-display text-sm font-bold text-white sm:grid">
            <span>Syllabus topic</span>
            <span>Subject</span>
            <span>TinkerBase project</span>
            <span className="w-28 text-right">Preview</span>
          </div>
          <ul className="divide-y-2 divide-ink/10">
            {MAPPING.map((m) => (
              <li key={m.topic} className="grid items-center gap-2 px-5 py-3 sm:grid-cols-[1.2fr_0.8fr_1.2fr_auto] sm:gap-4">
                <span className="font-display text-lg font-bold">{m.topic}</span>
                <span className="w-fit rounded-full border-2 border-ink bg-volt-tint px-2.5 py-0.5 text-xs font-bold">{m.subject}</span>
                <span className="font-semibold text-ship">&rarr; {m.project}</span>
                <span className="w-28 overflow-hidden rounded-lg border-2 border-ink bg-sun-tint">
                  <ProjectArt id={m.id} mode="live" className="block h-auto w-full" />
                </span>
              </li>
            ))}
          </ul>
        </div>
        <p className="mt-4 text-sm text-muted">
          Example mapping for middle and secondary classes. We adapt it to CBSE, ICSE and state board syllabi on request.
        </p>

        <ol className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((s, i) => (
            <Reveal key={s.t} delay={i * 80} as="li" className="card p-5">
              <span className="flex h-10 w-10 items-center justify-center rounded-full border-[2.5px] border-ink bg-sun font-display text-lg font-extrabold">
                {i + 1}
              </span>
              <h3 className="mt-3 text-xl font-extrabold">{s.t}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-muted">{s.d}</p>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  );
}
