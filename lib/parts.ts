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
  | "solar"
  | "magnet"
  | "syringe"
  | "gears"
  | "flask";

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
  solar: { name: "Solar panel", short: "Solar" },
  magnet: { name: "Magnets and coil", short: "Magnet" },
  syringe: { name: "Syringes and tubing", short: "Syringe" },
  gears: { name: "Gears and frame set", short: "Gears" },
  flask: { name: "Science lab set", short: "Lab set" },
};

export const PART_ORDER: PartId[] = [
  "nano",
  "breadboard",
  "wires",
  "led",
  "resistor",
  "battery",
  "motor",
  "ldr",
  "buzzer",
  "ultrasonic",
  "driver",
  "servo",
  "chassis",
  "line",
  "solar",
  "magnet",
  "syringe",
  "gears",
  "flask",
];

export type Category = "Electronics" | "Robotics" | "Science" | "Engineering";

export type Project = {
  id: string;
  name: string;
  category: Category;
  blurb: string;
  needs: Partial<Record<PartId, number>>;
};

export const PROJECTS: Project[] = [
  {
    id: "traffic",
    name: "Traffic light",
    category: "Electronics",
    blurb: "Timing and digital outputs",
    needs: { nano: 1, breadboard: 1, wires: 1, led: 3, resistor: 3 },
  },
  {
    id: "solar",
    name: "Solar-powered fan",
    category: "Science",
    blurb: "Turn sunlight into motion",
    needs: { solar: 1, motor: 1, wires: 1 },
  },
  {
    id: "hydraulic",
    name: "Hydraulic arm",
    category: "Engineering",
    blurb: "Lift things with water pressure",
    needs: { syringe: 4, gears: 1 },
  },
  {
    id: "crane",
    name: "Electromagnet crane",
    category: "Science",
    blurb: "Make a magnet you can switch on",
    needs: { magnet: 1, battery: 1, wires: 1, gears: 1, motor: 1 },
  },
  {
    id: "chemistry",
    name: "Colour-change chemistry",
    category: "Science",
    blurb: "Acids, bases and indicators",
    needs: { flask: 1 },
  },
  {
    id: "alarm",
    name: "Distance alarm",
    category: "Electronics",
    blurb: "Measure distance with sound",
    needs: { nano: 1, breadboard: 1, wires: 1, ultrasonic: 1, buzzer: 1 },
  },
  {
    id: "obstacle",
    name: "Obstacle-avoiding robot",
    category: "Robotics",
    blurb: "Sense, steer and drive",
    needs: { nano: 1, wires: 1, driver: 1, motor: 2, chassis: 1, battery: 1, ultrasonic: 1, servo: 1 },
  },
  {
    id: "line",
    name: "Line-following robot",
    category: "Robotics",
    blurb: "Feedback loops and tuning",
    needs: { nano: 1, wires: 1, driver: 1, motor: 2, chassis: 1, battery: 1, line: 2 },
  },
];
