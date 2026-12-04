"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";

const REDUCED = "(prefers-reduced-motion: reduce)";
function subscribeReduced(cb: () => void) {
  const mq = window.matchMedia(REDUCED);
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
}

// One drawing per project, in two modes:
//  live      colourful, and the project "works" (lights cycle, fan spins, arm lifts...)
//  blueprint white lines on blue that draw themselves one stroke at a time, with labels

const INK = "#11193a";
const SUN = "#ffc83d";
const SHIP = "#ff5a1f";
const OWN = "#12b886";
const VOLT = "#2c55ff";
const PINK = "#ff7eb6";
const GREY = "#aab2c5";

// Every drawn shape gets these, so the blueprint mode can trace it.
const d = { className: "d" } as const;

function Label({ x, y, children, anchor = "start" }: { x: number; y: number; children: string; anchor?: "start" | "middle" | "end" }) {
  return (
    <text className="lbl" x={x} y={y} textAnchor={anchor}>
      {children}
    </text>
  );
}

function Ground() {
  return <line {...d} x1="12" y1="186" x2="308" y2="186" />;
}

function Traffic() {
  return (
    <>
      <Ground />
      <rect {...d} x="30" y="142" width="74" height="36" rx="5" fill={VOLT} />
      <rect {...d} x="54" y="152" width="26" height="16" rx="2" fill={INK} />
      <path {...d} d="M104 152 C140 152 140 62 172 62" fill="none" stroke={SHIP} />
      <path {...d} d="M104 166 C150 166 150 104 172 104" fill="none" stroke={OWN} />
      <rect {...d} x="196" y="140" width="12" height="46" fill={GREY} />
      <rect {...d} x="172" y="14" width="60" height="128" rx="14" fill={INK} />
      <circle {...d} className="d mv tl tl1" cx="202" cy="42" r="14" fill="#ff4d4d" />
      <circle {...d} className="d mv tl tl2" cx="202" cy="78" r="14" fill={SUN} />
      <circle {...d} className="d mv tl tl3" cx="202" cy="114" r="14" fill={OWN} />
      <Label x={30} y={134}>Arduino Nano</Label>
      <Label x={244} y={46}>LED &#215; 3</Label>
      <Label x={244} y={118}>Timing loop</Label>
    </>
  );
}

function Solar() {
  const rays = [0, 45, 90, 135, 180, 225, 270, 315].map((a) => {
    const r = (a * Math.PI) / 180;
    return { x1: 50 + Math.cos(r) * 22, y1: 40 + Math.sin(r) * 22, x2: 50 + Math.cos(r) * 31, y2: 40 + Math.sin(r) * 31 };
  });
  return (
    <>
      <Ground />
      <g className="mv spin-slow" style={{ transformOrigin: "50px 40px", transformBox: "view-box" }}>
        <circle {...d} cx="50" cy="40" r="16" fill={SUN} />
        {rays.map((l, i) => (
          <line key={i} {...d} {...l} stroke={SUN} />
        ))}
      </g>
      <path {...d} className="d mv beam" d="M66 58 L104 108" fill="none" stroke={SUN} strokeDasharray="6 8" />
      <path {...d} d="M70 150 L100 110 L170 110 L140 150 Z" fill={VOLT} />
      <path {...d} d="M85 130 L155 130 M123 110 L93 150 M147 110 L117 150" fill="none" stroke="#9fb4ff" />
      <line {...d} x1="105" y1="150" x2="105" y2="186" />
      <path {...d} className="d mv flow" d="M140 150 C190 172 200 150 216 140" fill="none" stroke={SHIP} strokeDasharray="5 6" />
      <rect {...d} x="214" y="118" width="38" height="32" rx="7" fill={GREY} />
      <line {...d} x1="233" y1="118" x2="233" y2="86" />
      <rect {...d} x="221" y="150" width="24" height="36" fill={GREY} />
      <g className="mv spin" style={{ transformOrigin: "233px 80px", transformBox: "view-box" }}>
        {[0, 120, 240].map((a) => (
          <ellipse key={a} {...d} cx="233" cy="57" rx="8" ry="22" fill={PINK} transform={`rotate(${a} 233 80)`} />
        ))}
        <circle {...d} cx="233" cy="80" r="6" fill={INK} />
      </g>
      <Label x={20} y={170}>Solar panel</Label>
      <Label x={258} y={140}>DC motor</Label>
      <Label x={180} y={22}>Sunlight to motion</Label>
    </>
  );
}

function Hydraulic() {
  return (
    <>
      <Ground />
      <path {...d} className="d mv flow" d="M30 131 H16 V70 H150 Q190 70 190 120 V176 H247 V160" fill="none" stroke={VOLT} strokeWidth="4" strokeDasharray="7 6" />
      <rect {...d} x="30" y="120" width="72" height="22" rx="3" fill="#fff" />
      <rect {...d} x="34" y="124" width="40" height="14" fill="#9fdcff" />
      <g className="mv push">
        <rect {...d} x="74" y="125" width="56" height="12" fill={GREY} />
        <line {...d} x1="130" y1="116" x2="130" y2="146" strokeWidth="5" />
      </g>
      <rect {...d} x="170" y="160" width="112" height="24" rx="5" fill={SUN} />
      <rect {...d} x="212" y="108" width="16" height="54" fill={GREY} />
      <rect {...d} x="240" y="120" width="14" height="40" rx="2" fill="#fff" />
      <g className="mv arm" style={{ transformOrigin: "220px 111px", transformBox: "view-box" }}>
        <rect {...d} x="214" y="104" width="86" height="14" rx="7" fill={SHIP} />
        <path {...d} d="M298 104 l12 -10 M298 118 l12 10" fill="none" strokeWidth="4" />
        <circle {...d} cx="220" cy="111" r="4" fill={INK} />
      </g>
      <Label x={30} y={110}>Syringes + tubing</Label>
      <Label x={40} y={62}>Water pushes the arm</Label>
      <Label x={244} y={92}>Arm</Label>
    </>
  );
}

function Crane() {
  return (
    <>
      <Ground />
      <rect {...d} x="20" y="174" width="58" height="12" rx="3" fill={INK} />
      <rect {...d} x="40" y="40" width="16" height="136" fill={SUN} />
      <path {...d} d="M56 74 L120 46 M56 110 L90 46" fill="none" />
      <g className="mv lower">
        <line {...d} x1="190" y1="-20" x2="190" y2="100" strokeWidth="2" />
        <rect {...d} x="170" y="100" width="40" height="20" rx="4" fill={SHIP} />
        <path {...d} d="M174 105 h32 M174 110 h32 M174 115 h32" fill="none" stroke={SUN} strokeWidth="2" />
        <path {...d} className="d mv zap" d="M214 104 l8 6 -6 2 8 6" fill="none" stroke={SUN} strokeWidth="2.5" />
      </g>
      <rect {...d} x="34" y="32" width="210" height="14" rx="3" fill={SUN} />
      <rect {...d} x="180" y="46" width="20" height="9" fill={INK} />
      <g className="mv lift">
        <rect {...d} x="174" y="168" width="32" height="18" rx="2" fill={GREY} />
      </g>
      <rect {...d} x="252" y="152" width="48" height="30" rx="5" fill={OWN} />
      <rect {...d} x="262" y="146" width="10" height="6" fill={INK} />
      <path {...d} d="M252 164 C226 164 232 120 210 112" fill="none" stroke={SHIP} />
      <Label x={214} y={92}>Electromagnet</Label>
      <Label x={252} y={142}>Battery</Label>
      <Label x={66} y={24}>Gear and frame set</Label>
    </>
  );
}

function Chemistry() {
  return (
    <>
      <Ground />
      <rect {...d} x="24" y="124" width="72" height="10" rx="3" fill={SUN} />
      <rect {...d} x="36" y="88" width="14" height="56" rx="7" fill="#ffe4d8" />
      <rect {...d} x="62" y="88" width="14" height="56" rx="7" fill="#d6f5ea" />
      <g className="mv bobble">
        <ellipse {...d} cx="160" cy="12" rx="12" ry="10" fill={PINK} />
        <rect {...d} x="152" y="16" width="16" height="36" rx="4" fill="#fff" />
        <path {...d} d="M156 52 L160 62 L164 52" fill="#fff" />
      </g>
      <circle className="mv drop" cx="160" cy="68" r="4" fill={VOLT} />
      <path className="d liquid" d="M126 140 L194 140 L210 170 a8 8 0 0 1 -7 12 h-86 a8 8 0 0 1 -7 -12 Z" fill="#8b5cf6" />
      {[
        [150, 168, 4, 0],
        [170, 172, 3, 0.7],
        [182, 162, 3.5, 1.4],
      ].map(([cx, cy, r, delay]) => (
        <circle key={cx} className="mv bubble" cx={cx} cy={cy} r={r} fill="#fff" style={{ animationDelay: `${delay}s` }} />
      ))}
      <path {...d} d="M142 80 h36 M146 80 v30 L110 170 a8 8 0 0 0 7 12 h86 a8 8 0 0 0 7 -12 L174 110 V80" fill="none" />
      {["#ff4d4d", SHIP, SUN, OWN, VOLT].map((c, i) => (
        <rect key={c} {...d} x={236 + i * 12} y="112" width="12" height="18" fill={c} />
      ))}
      <Label x={196} y={30}>Indicator drops</Label>
      <Label x={236} y={104}>pH scale</Label>
      <Label x={24} y={160}>Lab set</Label>
    </>
  );
}

function Alarm() {
  return (
    <>
      <Ground />
      <rect {...d} x="30" y="132" width="84" height="42" rx="5" fill={VOLT} />
      <rect {...d} x="56" y="142" width="30" height="18" rx="2" fill={INK} />
      <rect {...d} x="58" y="96" width="66" height="28" rx="4" fill={VOLT} />
      <circle {...d} cx="75" cy="110" r="10" fill="#fff" />
      <circle {...d} cx="107" cy="110" r="10" fill="#fff" />
      {[0, 1, 2].map((i) => (
        <path
          key={i}
          {...d}
          className="d mv wave"
          d={`M${140 + i * 22} 86 q16 24 0 48`}
          fill="none"
          stroke={SHIP}
          style={{ animationDelay: `${i * 0.35}s` }}
        />
      ))}
      <rect {...d} x="252" y="58" width="18" height="128" rx="5" fill={PINK} />
      <circle {...d} cx="156" cy="164" r="15" fill={INK} />
      <circle {...d} cx="156" cy="164" r="4" fill={GREY} />
      {[0, 1].map((i) => (
        <path key={i} {...d} className="d mv ring" d={`M${178 + i * 10} 154 q8 10 0 20`} fill="none" stroke={SUN} style={{ animationDelay: `${i * 0.25}s` }} />
      ))}
      <Label x={58} y={88}>Distance sensor</Label>
      <Label x={130} y={150} anchor="end">Buzzer</Label>
      <Label x={244} y={50} anchor="end">Something close</Label>
    </>
  );
}

function Obstacle() {
  const wheel = (cx: number) => (
    <g key={cx}>
      <circle {...d} cx={cx} cy="168" r="17" fill={INK} />
      <g className="mv wheel" style={{ transformOrigin: `${cx}px 168px`, transformBox: "view-box" }}>
        <circle {...d} cx={cx} cy="168" r="8" fill={GREY} />
        <path {...d} d={`M${cx - 8} 168h16M${cx} 160v16`} fill="none" stroke={INK} strokeWidth="2" />
      </g>
    </g>
  );
  return (
    <>
      <Ground />
      {/* the wall, with the distance the robot keeps from it */}
      <rect {...d} x="262" y="66" width="36" height="120" rx="3" fill={PINK} />
      <path {...d} d="M262 106h36M262 146h36M280 66v40M271 106v40M289 106v40M280 146v40" fill="none" strokeWidth="2.4" />
      <path {...d} d="M178 128h76M178 122v12M254 122v12" fill="none" strokeWidth="2" strokeDasharray="4 4" />

      <g className="mv drive">
        {/* scan waves, only while it is checking the way ahead */}
        <g className="mv scan">
          {[0, 1, 2].map((i) => (
            <path key={i} {...d} className="d mv wave" d={`M${176 + i * 12} 112q9 12 0 24`} fill="none" stroke={SUN} strokeWidth="3" style={{ animationDelay: `${i * 0.18}s` }} />
          ))}
        </g>
        {/* chassis and body */}
        <rect {...d} x="34" y="118" width="108" height="42" rx="13" fill={SHIP} />
        <rect {...d} x="34" y="148" width="108" height="12" rx="5" fill={INK} />
        {/* Arduino Nano and battery pack on the deck */}
        <rect {...d} x="52" y="106" width="34" height="14" rx="2" fill={VOLT} />
        <rect {...d} x="60" y="109" width="12" height="8" rx="1" fill={INK} />
        {[92, 98, 104].map((x) => (
          <circle key={x} {...d} cx={x} cy="113" r="2" fill={SUN} />
        ))}
        <rect {...d} x="92" y="108" width="34" height="12" rx="2" fill={INK} />
        {/* servo mast and ultrasonic sensor at the front */}
        <rect {...d} x="132" y="108" width="14" height="14" rx="2" fill={SUN} />
        <rect {...d} x="128" y="86" width="34" height="22" rx="5" fill={VOLT} />
        <circle {...d} cx="139" cy="97" r="6.5" fill="#fff" />
        <circle {...d} cx="139" cy="97" r="2.4" fill={INK} />
        <circle {...d} cx="152" cy="97" r="6.5" fill="#fff" />
        <circle {...d} cx="152" cy="97" r="2.4" fill={INK} />
        {/* the "wall ahead" warning */}
        <g className="mv alert">
          <circle {...d} cx="146" cy="66" r="11" fill={SUN} />
          <text x="146" y="71" textAnchor="middle" fontSize="15" fontWeight="800" fill={INK} stroke="none" className="alert-mark">!</text>
        </g>
        {wheel(62)}
        {wheel(116)}
      </g>

      <Label x={20} y={74}>Distance sensor on servo</Label>
      <Label x={20} y={196}>Motor driver + 2 motors</Label>
      <Label x={254} y={56} anchor="end">Stops, turns, drives on</Label>
      <Label x={216} y={118} anchor="middle">20 cm</Label>
    </>
  );
}

const TRACK = "M40 150 C40 60 120 40 160 100 S 280 160 280 60";

function Line({ live }: { live: boolean }) {
  return (
    <>
      <path {...d} d={TRACK} fill="none" stroke={INK} strokeWidth="12" />
      <g transform={live ? undefined : "translate(40 150) rotate(-90)"}>
        {live && <animateMotion dur="6s" repeatCount="indefinite" rotate="auto" path={TRACK} keyPoints="0;1;0" keyTimes="0;0.5;1" calcMode="linear" />}
        <rect {...d} x="-12" y="-21" width="12" height="6" rx="2" fill={INK} />
        <rect {...d} x="-12" y="15" width="12" height="6" rx="2" fill={INK} />
        <rect {...d} x="-20" y="-15" width="40" height="30" rx="7" fill={OWN} />
        <circle {...d} cx="17" cy="-6" r="3.5" fill={SHIP} />
        <circle {...d} cx="17" cy="6" r="3.5" fill={SHIP} />
      </g>
      <Label x={64} y={186}>Follows the black line</Label>
      <Label x={196} y={34}>Line sensors &#215; 2</Label>
    </>
  );
}

export type ArtMode = "live" | "blueprint";

export function ProjectArt({ id, mode, className = "" }: { id: string; mode: ArtMode; className?: string }) {
  const svg = useRef<SVGSVGElement>(null);
  const reduced = useSyncExternalStore(subscribeReduced, () => window.matchMedia(REDUCED).matches, () => false);

  // Blueprint: trace each stroke in order, then fade the labels in.
  useEffect(() => {
    if (mode !== "blueprint" || !svg.current) return;
    const shapes = svg.current.querySelectorAll<SVGElement>(".d");
    shapes.forEach((el, i) => (el.style.animationDelay = `${i * 70}ms`));
    const labels = svg.current.querySelectorAll<SVGElement>(".lbl");
    labels.forEach((el, i) => (el.style.animationDelay = `${shapes.length * 70 + 200 + i * 150}ms`));
  }, [mode, id]);

  const live = mode === "live" && !reduced;
  const art: Record<string, React.ReactNode> = {
    traffic: <Traffic />,
    solar: <Solar />,
    hydraulic: <Hydraulic />,
    crane: <Crane />,
    chemistry: <Chemistry />,
    alarm: <Alarm />,
    obstacle: <Obstacle />,
    line: <Line live={live} />,
  };

  return (
    <svg
      key={`${id}-${mode}`}
      ref={svg}
      viewBox="0 0 320 200"
      className={`art art-${mode} ${className}`}
      stroke={INK}
      strokeWidth="3"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      {art[id]}
    </svg>
  );
}
