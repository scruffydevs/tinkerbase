// Parts and example projects used across the landing page. Illustrative, not a final catalogue.

export type PartId =
  | "nano"
  | "breadboard"
  | "wires"
  | "led"
  | "resistor"
  | "ldr"
  | "buzzer"
  | "ultrasonic"
  | "driver"
  | "motor"
  | "chassis"
  | "servo"
  | "battery"
  | "line"
  | "bluetooth";

export const PARTS: Record<PartId, { name: string; short: string }> = {
  nano: { name: "Arduino Nano", short: "Nano" },
  breadboard: { name: "Breadboard", short: "Breadboard" },
  wires: { name: "Jumper wires", short: "Wires" },
  led: { name: "LEDs", short: "LED" },
  resistor: { name: "Resistors", short: "Resistor" },
  ldr: { name: "Light sensor", short: "Light" },
  buzzer: { name: "Buzzer", short: "Buzzer" },
  ultrasonic: { name: "Distance sensor", short: "Distance" },
  driver: { name: "Motor driver", short: "Driver" },
  motor: { name: "DC motor", short: "Motor" },
  chassis: { name: "Robot chassis", short: "Chassis" },
  servo: { name: "Servo motor", short: "Servo" },
  battery: { name: "Battery pack", short: "Battery" },
  line: { name: "Line sensor", short: "Line" },
  bluetooth: { name: "Bluetooth module", short: "Bluetooth" },
};

export const PART_ORDER: PartId[] = [
  "nano",
  "breadboard",
  "wires",
  "led",
  "resistor",
  "ldr",
  "buzzer",
  "ultrasonic",
  "driver",
  "motor",
  "battery",
  "chassis",
  "servo",
  "line",
  "bluetooth",
];

export type Project = {
  id: string;
  name: string;
  level: "Starter" | "Builder" | "Maker";
  blurb: string;
  needs: Partial<Record<PartId, number>>;
};

export const PROJECTS: Project[] = [
  {
    id: "traffic",
    name: "Traffic light",
    level: "Starter",
    blurb: "Timing and digital outputs",
    needs: { nano: 1, breadboard: 1, wires: 1, led: 3, resistor: 3 },
  },
  {
    id: "night",
    name: "Automatic night light",
    level: "Starter",
    blurb: "Read a sensor, make a decision",
    needs: { nano: 1, breadboard: 1, wires: 1, ldr: 1, led: 1, resistor: 1 },
  },
  {
    id: "alarm",
    name: "Distance alarm",
    level: "Builder",
    blurb: "Measure distance with sound",
    needs: { nano: 1, breadboard: 1, wires: 1, ultrasonic: 1, buzzer: 1 },
  },
  {
    id: "obstacle",
    name: "Obstacle-avoiding robot",
    level: "Maker",
    blurb: "Sense, steer and drive",
    needs: { nano: 1, wires: 1, driver: 1, motor: 2, chassis: 1, battery: 1, ultrasonic: 1, servo: 1 },
  },
  {
    id: "line",
    name: "Line-following robot",
    level: "Maker",
    blurb: "Feedback loops and tuning",
    needs: { nano: 1, wires: 1, driver: 1, motor: 2, chassis: 1, battery: 1, line: 2 },
  },
  {
    id: "bluetooth",
    name: "Bluetooth car",
    level: "Maker",
    blurb: "Drive it from a phone",
    needs: { nano: 1, wires: 1, driver: 1, motor: 2, chassis: 1, battery: 1, bluetooth: 1 },
  },
];
