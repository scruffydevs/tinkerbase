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
  steps: string[];
};

export const PROJECTS: Project[] = [
  {
    id: "traffic",
    name: "Traffic light",
    category: "Electronics",
    blurb: "Timing and digital outputs",
    needs: { nano: 1, breadboard: 1, wires: 1, led: 3, resistor: 3 },
    steps: ["Push the Nano and three LEDs into the breadboard","Add a resistor to each LED and wire them to pins","Upload the timing code and watch the lights cycle"],
  },
  {
    id: "solar",
    name: "Solar-powered fan",
    category: "Science",
    blurb: "Turn sunlight into motion",
    needs: { solar: 1, motor: 1, wires: 1 },
    steps: ["Clip the fan blade onto the motor shaft","Connect the solar panel wires to the motor","Take it into the sun and watch it spin"],
  },
  {
    id: "hydraulic",
    name: "Hydraulic arm",
    category: "Engineering",
    blurb: "Lift things with water pressure",
    needs: { syringe: 4, gears: 1 },
    steps: ["Build the arm frame and hinge from the gear set","Fill two syringes with water and join them with tubing","Push one plunger to lift the arm"],
  },
  {
    id: "crane",
    name: "Electromagnet crane",
    category: "Science",
    blurb: "Make a magnet you can switch on",
    needs: { magnet: 1, battery: 1, wires: 1, gears: 1, motor: 1 },
    steps: ["Wind the coil around the iron core to make an electromagnet","Hang it from the crane and connect the battery","Switch on to pick up, switch off to drop"],
  },
  {
    id: "chemistry",
    name: "Colour-change chemistry",
    category: "Science",
    blurb: "Acids, bases and indicators",
    needs: { flask: 1 },
    steps: ["Make the indicator from the lab set","Add drops of lemon juice, then soap water","Watch the colour change and record the pH"],
  },
  {
    id: "alarm",
    name: "Distance alarm",
    category: "Electronics",
    blurb: "Measure distance with sound",
    needs: { nano: 1, breadboard: 1, wires: 1, ultrasonic: 1, buzzer: 1 },
    steps: ["Fit the distance sensor and buzzer to the breadboard","Wire them to the Nano pins","Upload the code: it beeps faster as things get closer"],
  },
  {
    id: "obstacle",
    name: "Obstacle-avoiding robot",
    category: "Robotics",
    blurb: "Sense, steer and drive",
    needs: { nano: 1, wires: 1, driver: 1, motor: 2, chassis: 1, battery: 1, ultrasonic: 1, servo: 1 },
    steps: ["Mount the motors, wheels and sensor on the chassis","Wire the motor driver, battery and Nano","Upload the code: it drives, spots walls and turns"],
  },
  {
    id: "line",
    name: "Line-following robot",
    category: "Robotics",
    blurb: "Feedback loops and tuning",
    needs: { nano: 1, wires: 1, driver: 1, motor: 2, chassis: 1, battery: 1, line: 2 },
    steps: ["Fix two line sensors under the front of the chassis","Wire the sensors and motor driver to the Nano","Draw a black track and tune it to follow the line"],
  },
];
