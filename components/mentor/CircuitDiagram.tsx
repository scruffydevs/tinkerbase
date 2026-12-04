// Static concept drawing in the style of a breadboard-view wiring diagram: the obstacle-avoiding robot.
// Arduino Nano, L298N motor driver, two motors, HC-SR04 sensor, SG90 servo, 4 x AA holder and a breadboard power rail.
// Pin positions are simplified; the page tells the child to follow the labels printed on their own board.

const INK = "var(--ink)";
const MUTED = "var(--muted)";
const OUTLINE = "#14181f";

const RED = "#d62828";
const BLACK = "#2b2f36";
const YELLOW = "#f2c200";
const GREEN = "#2fa36b";
const BLUE = "#2a7de1";
const PURPLE = "#8a4fff";
const ORANGE = "#f08a00";
const CYAN = "#19b5c9";
const BROWN = "#8a5a2b";

function Wire({ d, color }: { d: string; color: string }) {
  return (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d={d} stroke={OUTLINE} strokeWidth="6" />
      <path d={d} stroke={color} strokeWidth="3.4" />
    </g>
  );
}

function Joint({ x, y, color }: { x: number; y: number; color: string }) {
  return <circle cx={x} cy={y} r="4.5" fill={color} stroke={OUTLINE} strokeWidth="1.5" />;
}

function Pin({ x, y }: { x: number; y: number }) {
  return <circle cx={x} cy={y} r="3.6" fill="#d9b44a" stroke="#8a6d1e" strokeWidth="1" />;
}

// Sticky-note label, like the labels in breadboard-view diagrams.
function Note({ x, y, w, text }: { x: number; y: number; w: number; text: string }) {
  return (
    <g>
      <rect x={x} y={y} width={w} height="26" fill="#fdebc3" stroke="#f0d595" />
      <rect x={x} y={y + 20} width={w} height="6" fill="#f5b942" />
      <path d={`M${x + w - 9} ${y}L${x + w} ${y + 9}L${x + w - 9} ${y + 9}Z`} fill="#f0d595" />
      <text x={x + 10} y={y + 16} fontSize="12" fill="#3a2f12">
        {text}
      </text>
    </g>
  );
}

const CONTROL_Y = [75, 100, 125, 150, 175, 200];

export function CircuitDiagram() {
  return (
    <svg
      viewBox="0 0 900 520"
      role="img"
      aria-label="Wiring diagram of the obstacle-avoiding robot: an Arduino Nano controls an L298N motor driver that runs two motors from a 4 x AA battery holder, with an ultrasonic sensor and a servo sharing 5 volt and ground rails."
      className="h-auto w-full"
      fontSize="12"
    >
      {/* Breadboard power rails */}
      <rect x="287" y="90" width="48" height="204" rx="6" fill="#efe6d2" stroke="#cdbf9f" strokeWidth="1.5" />
      <rect x="295" y="96" width="10" height="190" rx="5" fill={BLACK} />
      <rect x="315" y="96" width="10" height="190" rx="5" fill={RED} />
      <text x="300" y="86" textAnchor="middle" fontSize="13" fontWeight="700" fill={INK}>
        {"−"}
      </text>
      <text x="320" y="86" textAnchor="middle" fontSize="13" fontWeight="700" fill={INK}>
        +
      </text>

      {/* SG90 servo */}
      <rect x="60" y="60" width="135" height="65" rx="6" fill="#1f5fbf" stroke="#103a78" strokeWidth="2" />
      <path d="M86 92L50 76" stroke="#f4f4f4" strokeWidth="11" strokeLinecap="round" />
      <circle cx="86" cy="92" r="15" fill="#f4f4f4" stroke="#9aa3ad" strokeWidth="1.5" />
      <circle cx="86" cy="92" r="5" fill="#9aa3ad" />
      <rect x="195" y="62" width="30" height="64" rx="3" fill="#1b1f27" />

      {/* HC-SR04 ultrasonic sensor, turned so its pins face the board */}
      <rect x="110" y="150" width="110" height="105" rx="6" fill="#1b6fd1" stroke="#0e4a95" strokeWidth="2" />
      <circle cx="150" cy="178" r="21" fill="#c9d3dc" stroke="#5b6670" strokeWidth="1.5" />
      <circle cx="150" cy="178" r="14" fill="#2b2f36" />
      <circle cx="150" cy="227" r="21" fill="#c9d3dc" stroke="#5b6670" strokeWidth="1.5" />
      <circle cx="150" cy="227" r="14" fill="#2b2f36" />
      {[
        { y: 165, label: "VCC" },
        { y: 190, label: "Trig" },
        { y: 215, label: "Echo" },
        { y: 240, label: "GND" },
      ].map((p) => (
        <g key={p.label}>
          <line x1="220" y1={p.y} x2="230" y2={p.y} stroke="#d9b44a" strokeWidth="3" />
          <text x="214" y={p.y + 4} textAnchor="end" fontSize="10.5" fill="#ffffff">
            {p.label}
          </text>
        </g>
      ))}

      {/* Arduino Nano */}
      <rect x="361" y="38" width="38" height="22" rx="2" fill="#c8ced6" stroke="#7b8590" strokeWidth="1.5" />
      <rect x="340" y="55" width="80" height="240" rx="6" fill="#15539c" stroke="#0b2f5c" strokeWidth="2" />
      <rect x="358" y="130" width="44" height="44" rx="3" fill="#1b1f27" />
      <circle cx="372" cy="82" r="3" fill="#7cf29a" />
      <circle cx="386" cy="82" r="3" fill="#f2c200" />
      {[
        { y: 70, label: "D3" },
        { y: 140, label: "5V" },
        { y: 190, label: "D11" },
        { y: 215, label: "D12" },
        { y: 265, label: "GND" },
      ].map((p) => (
        <g key={p.label}>
          <Pin x={340} y={p.y} />
          <text x="347" y={p.y + 4} fontSize="11" fill="#ffffff">
            {p.label}
          </text>
        </g>
      ))}
      {[
        { y: CONTROL_Y[0], label: "D5" },
        { y: CONTROL_Y[1], label: "D7" },
        { y: CONTROL_Y[2], label: "D8" },
        { y: CONTROL_Y[3], label: "D9" },
        { y: CONTROL_Y[4], label: "D10" },
        { y: CONTROL_Y[5], label: "D6" },
      ].map((p) => (
        <g key={p.label}>
          <Pin x={420} y={p.y} />
          <text x="413" y={p.y + 4} textAnchor="end" fontSize="11" fill="#ffffff">
            {p.label}
          </text>
        </g>
      ))}
      <path d="M380 38V22" stroke="#8a929b" strokeWidth="6" strokeLinecap="round" fill="none" />
      <text x="380" y="14" textAnchor="middle" fontSize="11" fill={MUTED}>
        USB: code and power
      </text>

      {/* L298N motor driver */}
      <rect x="500" y="55" width="140" height="235" rx="6" fill="#b3282d" stroke="#6e1519" strokeWidth="2" />
      <rect x="535" y="120" width="70" height="80" rx="3" fill="#1b1f27" />
      {[134, 146, 158, 170, 182].map((y) => (
        <line key={y} x1="541" y1={y} x2="599" y2={y} stroke="#3a414c" strokeWidth="2" />
      ))}
      {["ENA", "IN1", "IN2", "IN3", "IN4", "ENB"].map((label, i) => (
        <g key={label}>
          <Pin x={500} y={CONTROL_Y[i]} />
          <text x="507" y={CONTROL_Y[i] + 4} fontSize="10.5" fill="#ffffff">
            {label}
          </text>
        </g>
      ))}
      {[
        { top: 72, labels: ["OUT1", "OUT2"], ys: [85, 115] },
        { top: 172, labels: ["OUT3", "OUT4"], ys: [185, 215] },
      ].map((block) => (
        <g key={block.top}>
          <rect x="618" y={block.top} width="26" height="58" rx="3" fill={BLUE} stroke="#194c96" strokeWidth="1.5" />
          {block.ys.map((y, i) => (
            <g key={y}>
              <circle cx="631" cy={y} r="6" fill="#d7dde4" stroke="#6b7480" strokeWidth="1" />
              <line x1="627" y1={y} x2="635" y2={y} stroke="#6b7480" strokeWidth="1.5" />
              <text x="614" y={y + 4} textAnchor="end" fontSize="10" fill="#ffffff">
                {block.labels[i]}
              </text>
            </g>
          ))}
        </g>
      ))}
      <rect x="515" y="268" width="90" height="24" rx="3" fill={BLUE} stroke="#194c96" strokeWidth="1.5" />
      {[
        { x: 530, label: "5V" },
        { x: 560, label: "GND" },
        { x: 590, label: "12V" },
      ].map((t) => (
        <g key={t.label}>
          <circle cx={t.x} cy="280" r="6" fill="#d7dde4" stroke="#6b7480" strokeWidth="1" />
          <line x1={t.x - 4} y1="280" x2={t.x + 4} y2="280" stroke="#6b7480" strokeWidth="1.5" />
          <text x={t.x} y="263" textAnchor="middle" fontSize="10" fill="#ffffff">
            {t.label}
          </text>
        </g>
      ))}

      {/* Motors */}
      {[
        { top: 65, name: "left" },
        { top: 165, name: "right" },
      ].map((m) => (
        <g key={m.name}>
          <rect x="752" y={m.top} width="110" height="70" rx="8" fill="#5b6068" stroke="#2b2f36" strokeWidth="2" />
          <rect x="752" y={m.top + 6} width="110" height="14" rx="6" fill="#7a808a" />
          <rect x="738" y={m.top} width="14" height="70" fill="#f2d21b" stroke="#b39a0b" strokeWidth="1.5" />
          <rect x="862" y={m.top + 27} width="26" height="16" rx="3" fill="#b8bec6" stroke="#6b7480" strokeWidth="1" />
          <rect x="730" y={m.top + 17} width="8" height="6" fill="#d98e4a" />
          <rect x="730" y={m.top + 47} width="8" height="6" fill="#d98e4a" />
        </g>
      ))}

      {/* 4 x AA battery holder */}
      <rect x="640" y="350" width="240" height="100" rx="10" fill="#1d2128" stroke="#0b0d11" strokeWidth="2" />
      {[0, 1, 2, 3].map((k) => (
        <g key={k}>
          <rect x={652 + 55 * k} y="360" width="46" height="80" rx="7" fill="#2d6a3e" stroke="#173a22" strokeWidth="1.5" />
          <rect x={662 + 55 * k} y="360" width="26" height="9" rx="2" fill="#d98e4a" />
          <text x={675 + 55 * k} y="408" textAnchor="middle" fontSize="12" fontWeight="700" fill="#ffffff">
            AA
          </text>
        </g>
      ))}

      {/* Wires: sensor and servo to the board and rails */}
      <Wire d="M225 70H340" color={ORANGE} />
      <Wire d="M225 100H320" color={RED} />
      <Wire d="M225 120H300" color={BROWN} />
      <Wire d="M230 165H320" color={RED} />
      <Wire d="M230 190H340" color={BLUE} />
      <Wire d="M230 215H340" color={CYAN} />
      <Wire d="M230 240H300" color={BLACK} />
      <Wire d="M340 140H320" color={RED} />
      <Wire d="M340 265H300" color={BLACK} />

      {/* Wires: board to motor driver (D5 to ENA, D7 to IN1, D8 to IN2, D9 to IN3, D10 to IN4, D6 to ENB) */}
      <Wire d={`M420 ${CONTROL_Y[0]}H500`} color={YELLOW} />
      <Wire d={`M420 ${CONTROL_Y[1]}H500`} color={GREEN} />
      <Wire d={`M420 ${CONTROL_Y[2]}H500`} color={BLUE} />
      <Wire d={`M420 ${CONTROL_Y[3]}H500`} color={PURPLE} />
      <Wire d={`M420 ${CONTROL_Y[4]}H500`} color={ORANGE} />
      <Wire d={`M420 ${CONTROL_Y[5]}H500`} color={CYAN} />

      {/* Wires: motor driver to motors */}
      <Wire d="M646 85H730" color={RED} />
      <Wire d="M646 115H730" color={BLACK} />
      <Wire d="M646 185H730" color={RED} />
      <Wire d="M646 215H730" color={BLACK} />

      {/* Wires: battery to motor driver, and driver ground to the ground rail */}
      <Wire d="M640 385H590V292" color={RED} />
      <Wire d="M640 415H570V292" color={BLACK} />
      <Wire d="M550 292V330H300V285" color={BLACK} />

      {/* Joints on the rails */}
      <Joint x={320} y={100} color={RED} />
      <Joint x={300} y={120} color={BLACK} />
      <Joint x={320} y={140} color={RED} />
      <Joint x={320} y={165} color={RED} />
      <Joint x={300} y={240} color={BLACK} />
      <Joint x={300} y={265} color={BLACK} />

      {/* The step the child is on: power and shared ground (step 4) */}
      <rect x="504" y="254" width="152" height="50" rx="10" fill="none" stroke="var(--brand)" strokeWidth="2.5" strokeDasharray="7 5" />
      <circle cx="504" cy="254" r="11" fill="var(--brand)" />
      <text x="504" y="258.5" textAnchor="middle" fontSize="13" fontWeight="700" fill="#ffffff">
        4
      </text>

      {/* Labels */}
      <Note x={50} y={20} w={100} text="SG90 servo" />
      <Note x={30} y={262} w={188} text="HC-SR04 ultrasonic sensor" />
      <Note x={335} y={300} w={112} text="Arduino Nano" />
      <Note x={505} y={20} w={140} text="L298N motor driver" />
      <Note x={752} y={30} w={92} text="Left motor" />
      <Note x={752} y={242} w={98} text="Right motor" />
      <Note x={702} y={316} w={168} text="4 × AA battery holder" />

      {/* Legend */}
      <g transform="translate(24 470)">
        <line x1="0" y1="0" x2="26" y2="0" stroke={RED} strokeWidth="4" />
        <text x="34" y="4" fontSize="11.5" fill={INK}>
          Red: 5V and battery +
        </text>
        <line x1="186" y1="0" x2="212" y2="0" stroke={BLACK} strokeWidth="4" />
        <text x="220" y="4" fontSize="11.5" fill={INK}>
          Black: ground
        </text>
        <line x1="316" y1="0" x2="342" y2="0" stroke={BLUE} strokeWidth="4" />
        <text x="350" y="4" fontSize="11.5" fill={INK}>
          Other colours: signals
        </text>
        <rect x="498" y="-8" width="26" height="16" rx="5" fill="none" stroke="var(--brand)" strokeWidth="2" strokeDasharray="4 3" />
        <text x="532" y="4" fontSize="11.5" fill={INK}>
          The step you are on
        </text>
        <text x="0" y="26" fontSize="11" fill={MUTED}>
          The + and {"−"} rails (a breadboard) join every 5V wire and every ground wire. Pin positions are simplified: follow the
          labels printed on your own board.
        </text>
      </g>
    </svg>
  );
}
