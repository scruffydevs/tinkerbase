export type CategoryId =
  | "microcontrollers"
  | "sensors"
  | "motors"
  | "electronics"
  | "power"
  | "mechanical"
  | "accessories"
  | "communication";

export type Category = {
  id: CategoryId;
  name: string;
  blurb: string;
  // Tailwind classes for the part tile, kept as full strings so Tailwind can see them.
  tone: string;
};

export const CATEGORIES: Category[] = [
  { id: "microcontrollers", name: "Microcontrollers", blurb: "The brain of every project", tone: "bg-teal text-white" },
  { id: "sensors", name: "Sensors", blurb: "How your build sees and feels", tone: "bg-sun text-ink" },
  { id: "motors", name: "Motors & actuators", blurb: "Things that move, buzz and turn", tone: "bg-brand text-white" },
  { id: "electronics", name: "Electronic components", blurb: "LEDs, buttons, wires and more", tone: "bg-brand-tint text-brand-dark" },
  { id: "power", name: "Power", blurb: "Batteries and cables", tone: "bg-teal-tint text-teal-dark" },
  { id: "mechanical", name: "Mechanical", blurb: "Frames, wheels and fasteners", tone: "bg-sun-tint text-sun-dark" },
  { id: "accessories", name: "Robotics accessories", blurb: "Mounts and extras that complete a robot", tone: "bg-ink text-white" },
  { id: "communication", name: "Communication modules", blurb: "Bluetooth and wireless", tone: "bg-teal-dark text-white" },
];

export type Part = {
  id: string;
  name: string;
  category: CategoryId;
  code: string;
  blurb: string;
  unit: "pcs" | "pack";
  // Illustrative price in rupees per unit. Placeholder, not a supplier quote.
  price: number;
  max: number;
};

export const PARTS: Part[] = [
  // Microcontrollers
  { id: "uno", name: "Arduino Uno (compatible)", category: "microcontrollers", code: "UNO", blurb: "The main board that runs your code.", unit: "pcs", price: 450, max: 5 },
  { id: "nano", name: "Arduino Nano (compatible)", category: "microcontrollers", code: "NANO", blurb: "The small board that runs your code.", unit: "pcs", price: 300, max: 5 },

  // Sensors
  { id: "hcsr04", name: "Ultrasonic sensor (HC-SR04)", category: "sensors", code: "US", blurb: "Measures distance with sound waves.", unit: "pcs", price: 100, max: 5 },
  { id: "irobs", name: "IR obstacle sensor", category: "sensors", code: "IR", blurb: "Notices when something is right in front of it.", unit: "pcs", price: 60, max: 5 },
  { id: "line", name: "Line-tracking sensor", category: "sensors", code: "LT", blurb: "Sees dark lines on a light floor.", unit: "pcs", price: 70, max: 6 },
  { id: "ldr", name: "Light sensor (LDR)", category: "sensors", code: "LDR", blurb: "Knows whether it is bright or dark.", unit: "pcs", price: 15, max: 5 },
  { id: "dht11", name: "Temperature & humidity sensor (DHT11)", category: "sensors", code: "DHT", blurb: "Reads how warm and damp the air is.", unit: "pcs", price: 120, max: 5 },
  { id: "soil", name: "Soil moisture sensor", category: "sensors", code: "SOIL", blurb: "Tells you when a plant needs water.", unit: "pcs", price: 80, max: 5 },
  { id: "pir", name: "PIR motion sensor", category: "sensors", code: "PIR", blurb: "Detects someone moving nearby.", unit: "pcs", price: 110, max: 5 },

  // Motors and actuators
  { id: "dcmotor", name: "Geared DC motor", category: "motors", code: "DC", blurb: "Spins the wheels of a robot car.", unit: "pcs", price: 90, max: 8 },
  { id: "servo", name: "Servo motor (SG90)", category: "motors", code: "SV", blurb: "Turns to an exact angle and holds it.", unit: "pcs", price: 150, max: 6 },
  { id: "l298n", name: "Motor driver (L298N)", category: "motors", code: "L298", blurb: "Lets the Arduino control motors safely.", unit: "pcs", price: 200, max: 4 },
  { id: "buzzer", name: "Buzzer", category: "motors", code: "BZ", blurb: "Makes beeps, alarms and tunes.", unit: "pcs", price: 25, max: 5 },

  // Electronic components
  { id: "led", name: "LED (assorted colours)", category: "electronics", code: "LED", blurb: "A small light you can switch on and off.", unit: "pcs", price: 5, max: 30 },
  { id: "resistor", name: "Resistor (220 ohm)", category: "electronics", code: "R", blurb: "Protects LEDs by limiting the current.", unit: "pcs", price: 2, max: 30 },
  { id: "button", name: "Push button", category: "electronics", code: "BTN", blurb: "Gives your project a button to press.", unit: "pcs", price: 8, max: 10 },
  { id: "pot", name: "Potentiometer", category: "electronics", code: "POT", blurb: "A turning knob that gives a changing value.", unit: "pcs", price: 30, max: 5 },
  { id: "breadboard", name: "Breadboard (400 points)", category: "electronics", code: "BB", blurb: "Build circuits with no soldering.", unit: "pcs", price: 90, max: 4 },
  { id: "jumpers", name: "Jumper wire pack (40 wires)", category: "electronics", code: "JW", blurb: "The wires that connect everything together.", unit: "pack", price: 120, max: 4 },

  // Power
  { id: "batteryholder", name: "4 x AA battery holder", category: "power", code: "AA", blurb: "Powers motors without a cable to a laptop.", unit: "pcs", price: 40, max: 3 },
  { id: "usb", name: "USB cable (for your board)", category: "power", code: "USB", blurb: "Powers the board and uploads your code.", unit: "pcs", price: 80, max: 3 },

  // Mechanical
  { id: "chassis", name: "2WD robot chassis (frame and wheels)", category: "mechanical", code: "CH", blurb: "The frame and wheels of a robot car. Motors are separate.", unit: "pcs", price: 350, max: 3 },
  { id: "screws", name: "Screws & standoffs set", category: "mechanical", code: "SCR", blurb: "Holds boards and parts firmly in place.", unit: "pack", price: 60, max: 3 },

  // Robotics accessories
  { id: "servobracket", name: "Servo bracket kit", category: "accessories", code: "BRK", blurb: "Mounts a servo to lids, arms and frames.", unit: "pcs", price: 70, max: 4 },
  { id: "sensormount", name: "Ultrasonic sensor mount", category: "accessories", code: "MNT", blurb: "Holds a distance sensor at the right angle.", unit: "pcs", price: 30, max: 4 },

  // Communication modules
  { id: "hc05", name: "Bluetooth module (HC-05)", category: "communication", code: "BT", blurb: "Lets a phone talk to your project.", unit: "pcs", price: 250, max: 3 },
];

export const PART_BY_ID: Record<string, Part> = Object.fromEntries(PARTS.map((p) => [p.id, p]));

// Part id -> how many. Used for what a child owns, what a box contains and what a project needs.
export type Inventory = Record<string, number>;

// Short names for tight layouts such as the one-screen dashboard.
const SHORT_NAMES: Record<string, string> = {
  uno: "Arduino Uno",
  nano: "Arduino Nano",
  hcsr04: "Ultrasonic sensor",
  irobs: "IR obstacle sensor",
  line: "Line sensor",
  ldr: "Light sensor",
  dht11: "DHT11 sensor",
  soil: "Soil sensor",
  pir: "Motion sensor",
  dcmotor: "DC motor",
  servo: "Servo motor",
  l298n: "Motor driver",
  buzzer: "Buzzer",
  led: "LED",
  resistor: "Resistor",
  button: "Push button",
  pot: "Potentiometer",
  breadboard: "Breadboard",
  jumpers: "Jumper wires",
  batteryholder: "AA battery holder",
  usb: "USB cable",
  chassis: "Robot chassis",
  screws: "Screws set",
  servobracket: "Servo bracket",
  sensormount: "Sensor mount",
  hc05: "Bluetooth module",
};

export function shortName(partId: string): string {
  return SHORT_NAMES[partId] ?? PART_BY_ID[partId]?.name ?? partId;
}
