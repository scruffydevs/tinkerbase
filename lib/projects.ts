import { PART_BY_ID, type Inventory } from "./catalog";

export type Level = "Beginner" | "Intermediate" | "Advanced";

export type Project = {
  id: string;
  name: string;
  level: Level;
  minutes: number;
  concept: string;
  needs: Inventory;
};

export const PROJECTS: Project[] = [
  {
    id: "traffic-light",
    name: "Traffic light system",
    level: "Beginner",
    minutes: 45,
    concept: "Digital outputs and timing",
    needs: { nano: 1, usb: 1, breadboard: 1, jumpers: 1, led: 3, resistor: 3 },
  },
  {
    id: "night-light",
    name: "Automatic night light",
    level: "Beginner",
    minutes: 45,
    concept: "Reading a sensor to make a decision",
    needs: { nano: 1, usb: 1, breadboard: 1, jumpers: 1, ldr: 1, led: 1, resistor: 2 },
  },
  {
    id: "motor-dial",
    name: "Motor speed dial",
    level: "Beginner",
    minutes: 60,
    concept: "Controlling a motor with a knob",
    needs: { nano: 1, usb: 1, breadboard: 1, jumpers: 1, l298n: 1, dcmotor: 1, batteryholder: 1, pot: 1 },
  },
  {
    id: "distance-alarm",
    name: "Distance alarm",
    level: "Beginner",
    minutes: 60,
    concept: "Measuring distance and giving feedback",
    needs: { nano: 1, usb: 1, breadboard: 1, jumpers: 1, hcsr04: 1, buzzer: 1, led: 1, resistor: 1 },
  },
  {
    id: "basic-rover",
    name: "Drive-by-code rover",
    level: "Beginner",
    minutes: 90,
    concept: "Motors, direction and speed",
    needs: { nano: 1, usb: 1, l298n: 1, dcmotor: 2, chassis: 1, batteryholder: 1, jumpers: 1 },
  },
  {
    id: "line-follower",
    name: "Line-following robot",
    level: "Intermediate",
    minutes: 120,
    concept: "Feedback loops and tuning",
    needs: { nano: 1, usb: 1, line: 2, l298n: 1, dcmotor: 2, chassis: 1, batteryholder: 1, jumpers: 1 },
  },
  {
    id: "obstacle-robot",
    name: "Obstacle-avoiding robot",
    level: "Intermediate",
    minutes: 120,
    concept: "Sensing, steering and motor control",
    needs: { nano: 1, usb: 1, hcsr04: 1, servo: 1, l298n: 1, dcmotor: 2, chassis: 1, batteryholder: 1, jumpers: 1, sensormount: 1, breadboard: 1 },
  },
  {
    id: "smart-dustbin",
    name: "Automatic dustbin",
    level: "Intermediate",
    minutes: 150,
    concept: "Servo control and triggering by distance",
    needs: { nano: 1, usb: 1, hcsr04: 1, servo: 1, breadboard: 1, jumpers: 1, servobracket: 1 },
  },
  {
    id: "plant-monitor",
    name: "Plant care monitor",
    level: "Intermediate",
    minutes: 120,
    concept: "Reading the environment and reacting to it",
    needs: { nano: 1, usb: 1, breadboard: 1, jumpers: 1, soil: 1, dht11: 1, led: 1, resistor: 1 },
  },
  {
    id: "bluetooth-car",
    name: "Bluetooth-controlled car",
    level: "Intermediate",
    minutes: 180,
    concept: "Wireless communication and remote control",
    needs: { nano: 1, usb: 1, hc05: 1, l298n: 1, dcmotor: 2, chassis: 1, batteryholder: 1, jumpers: 1 },
  },
];

export const PROJECT_BY_ID: Record<string, Project> = Object.fromEntries(PROJECTS.map((p) => [p.id, p]));

export type Gap = { partId: string; need: number; owned: number; missing: number };

export type ProjectAnalysis = {
  project: Project;
  gaps: Gap[];
  missingTypes: number;
  // Cost of missing parts at illustrative prices, before packaging and delivery.
  missingCost: number;
  buildable: boolean;
};

export function analyseProject(project: Project, inventory: Inventory): ProjectAnalysis {
  const gaps: Gap[] = Object.entries(project.needs).map(([partId, need]) => {
    const owned = inventory[partId] ?? 0;
    return { partId, need, owned, missing: Math.max(0, need - owned) };
  });
  const missing = gaps.filter((g) => g.missing > 0);
  const missingCost = missing.reduce((sum, g) => sum + g.missing * (PART_BY_ID[g.partId]?.price ?? 0), 0);
  return { project, gaps, missingTypes: missing.length, missingCost, buildable: missing.length === 0 };
}
