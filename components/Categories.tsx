import type { PartId } from "@/lib/parts";
import { PartIcon } from "./PartIcon";
import { Reveal } from "./Reveal";

const KINDS: { name: string; tagline: string; icons: PartId[]; examples: string[]; bg: string; tilt: string }[] = [
  {
    name: "Science",
    tagline: "Experiment and discover",
    icons: ["flask", "solar"],
    examples: ["Colour-change chemistry", "Solar-powered fan", "Electromagnets"],
    bg: "bg-own text-white",
    tilt: "-rotate-2",
  },
  {
    name: "Electronics",
    tagline: "Circuits that light up and beep",
    icons: ["led", "nano"],
    examples: ["Traffic light", "Automatic night light", "Distance alarm"],
    bg: "bg-sun",
    tilt: "rotate-1",
  },
  {
    name: "Robotics",
    tagline: "Machines that sense and move",
    icons: ["chassis", "servo"],
    examples: ["Obstacle-avoiding robot", "Line-following robot", "Robot arm"],
    bg: "bg-ship text-white",
    tilt: "-rotate-1",
  },
  {
    name: "Engineering",
    tagline: "Build, lift and power things",
    icons: ["gears", "syringe"],
    examples: ["Hydraulic arm", "Electromagnet crane", "Gear-driven car"],
    bg: "bg-volt text-white",
    tilt: "rotate-2",
  },
];

export function Categories() {
  return (
    <section id="kits" className="border-b-[2.5px] border-ink bg-pink/25">
      <div className="mx-auto max-w-6xl px-5 py-24">
        <Reveal className="max-w-3xl">
          <span className="sticker bg-white">More than robots</span>
          <h2 className="mt-5 text-4xl font-extrabold leading-[1.05] sm:text-6xl">
            Every kind of <span className="marker">STEM</span>, one growing lab
          </h2>
          <p className="mt-5 text-lg leading-relaxed text-muted sm:text-xl">
            Each month mixes science, electronics, robotics and engineering. Because the lab is inventory-aware, parts carry across
            every kind of kit: the motor from the solar fan spins the robot&apos;s wheels later.
          </p>
        </Reveal>

        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {KINDS.map((k, i) => (
            <Reveal key={k.name} delay={i * 90}>
              <article className={`card h-full p-6 transition-transform duration-200 hover:-translate-y-1 hover:rotate-0 ${k.bg} ${k.tilt}`}>
                <div className="flex gap-2">
                  {k.icons.map((id) => (
                    <span key={id} className="flex h-12 w-12 items-center justify-center rounded-xl border-[2.5px] border-ink bg-white text-ink">
                      <PartIcon id={id} className="h-8 w-8" />
                    </span>
                  ))}
                </div>
                <h3 className="mt-5 text-3xl font-extrabold">{k.name}</h3>
                <p className="mt-1 font-semibold opacity-90">{k.tagline}</p>
                <ul className="mt-4 space-y-1.5 text-sm opacity-90">
                  {k.examples.map((e) => (
                    <li key={e}>&#10022; {e}</li>
                  ))}
                </ul>
              </article>
            </Reveal>
          ))}
        </div>
        <p className="mt-8 text-sm text-muted">Example projects. The final project library may differ.</p>
      </div>
    </section>
  );
}
