import { PART_BY_ID, type Inventory } from "./catalog";
import { PROJECT_BY_ID, type Project } from "./projects";

// Flat monthly plan for the mentor, projects and progress reports, GST-inclusive. Parts are charged on top.
export const BASE_PRICE = 350;

export type PlanMonth = {
  month: number;
  title: string;
  blurb: string;
  projectIds: string[];
};

// A sample learning path. In the real product the AI mentor would pick each month from the child's progress.
export const PATH: PlanMonth[] = [
  { month: 1, title: "Foundation", blurb: "Circuits, LEDs and a light sensor", projectIds: ["traffic-light", "night-light"] },
  { month: 2, title: "Motors and distance", blurb: "Spin a motor and measure distance", projectIds: ["motor-dial", "distance-alarm"] },
  { month: 3, title: "Build a robot", blurb: "Your first driving robot", projectIds: ["basic-rover"] },
  { month: 4, title: "Smarter robots", blurb: "Follow lines and avoid obstacles", projectIds: ["line-follower", "obstacle-robot"] },
  { month: 5, title: "Sense and respond", blurb: "A smart lid and a plant monitor", projectIds: ["smart-dustbin", "plant-monitor"] },
  { month: 6, title: "Go wireless", blurb: "Drive a car from a phone", projectIds: ["bluetooth-car"] },
];

export function projectsOf(m: PlanMonth): Project[] {
  return m.projectIds.map((id) => PROJECT_BY_ID[id]).filter((p): p is Project => Boolean(p));
}

// Projects are built one after another, so a part is needed once, at the most any one project uses.
export function monthNeeds(m: PlanMonth): Inventory {
  const needs: Inventory = {};
  for (const project of projectsOf(m)) {
    for (const [id, qty] of Object.entries(project.needs)) needs[id] = Math.max(needs[id] ?? 0, qty);
  }
  return needs;
}

export function costOf(items: Inventory): number {
  return Object.entries(items).reduce((sum, [id, qty]) => sum + qty * (PART_BY_ID[id]?.price ?? 0), 0);
}

export type BoxPlan = {
  // Only what the child does not already own.
  items: Inventory;
  cost: number;
  // Parts the child already had that this month's projects reuse, and how many of them.
  reusedItems: Inventory;
  reused: number;
  // What the same month would cost if every part had to be bought again.
  standaloneCost: number;
};

export function planBox(m: PlanMonth, owned: Inventory): BoxPlan {
  const needs = monthNeeds(m);
  const items: Inventory = {};
  const reusedItems: Inventory = {};
  let reused = 0;
  for (const [id, need] of Object.entries(needs)) {
    const have = owned[id] ?? 0;
    const used = Math.min(need, have);
    if (used > 0) {
      reusedItems[id] = used;
      reused += used;
    }
    if (need > have) items[id] = need - have;
  }
  return { items, cost: costOf(items), reusedItems, reused, standaloneCost: costOf(needs) };
}

// Plans every month from startIndex on, assuming each earlier box arrives.
export function projectBoxes(startIndex: number, owned: Inventory): BoxPlan[] {
  const inventory: Inventory = { ...owned };
  const plans: BoxPlan[] = [];
  for (let i = startIndex; i < PATH.length; i++) {
    const plan = planBox(PATH[i], inventory);
    plans.push(plan);
    for (const [id, qty] of Object.entries(plan.items)) inventory[id] = (inventory[id] ?? 0) + qty;
  }
  return plans;
}
