"use client";

import { useCallback, useMemo, useSyncExternalStore } from "react";
import { PART_BY_ID, type Inventory } from "./catalog";
import { PATH, planBox } from "./plan";

// The lab is never typed in. It is the sum of the boxes that arrived, minus anything reported broken or lost.
export type Box = {
  month: number;
  items: Inventory;
  cost: number;
  reusedItems: Inventory;
  reused: number;
  standaloneCost: number;
};

type LabState = { boxes: Box[]; lost: Inventory };

const KEY = "tinkerbase.lab.v4";
const EMPTY = JSON.stringify({ boxes: [], lost: {} });
const listeners = new Set<() => void>();
let current: string | null = null;

function readStored(): string {
  try {
    return window.localStorage.getItem(KEY) ?? EMPTY;
  } catch {
    return EMPTY;
  }
}

function subscribe(onChange: () => void) {
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY || e.key === null) {
      current = null;
      onChange();
    }
  };
  listeners.add(onChange);
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(onChange);
    window.removeEventListener("storage", onStorage);
  };
}

function getSnapshot(): string {
  if (current === null) current = readStored();
  return current;
}

function getServerSnapshot(): string {
  return EMPTY;
}

function write(next: LabState) {
  current = JSON.stringify(next);
  try {
    window.localStorage.setItem(KEY, current);
  } catch {
    // Storage can be blocked (private windows, site data off). The demo still works until the tab closes.
  }
  listeners.forEach((l) => l());
}

function cleanItems(value: unknown): Inventory {
  const out: Inventory = {};
  if (value && typeof value === "object") {
    for (const [id, qty] of Object.entries(value as Record<string, unknown>)) {
      if (PART_BY_ID[id] && typeof qty === "number" && qty > 0) out[id] = Math.floor(qty);
    }
  }
  return out;
}

function parse(raw: string): LabState {
  try {
    const data = JSON.parse(raw) as { boxes?: unknown; lost?: unknown };
    const boxes: Box[] = Array.isArray(data.boxes)
      ? data.boxes.flatMap((b: Partial<Box>) =>
          typeof b?.month === "number"
            ? [
                {
                  month: b.month,
                  items: cleanItems(b.items),
                  cost: Number(b.cost) || 0,
                  reusedItems: cleanItems(b.reusedItems),
                  reused: Number(b.reused) || 0,
                  standaloneCost: Number(b.standaloneCost) || 0,
                },
              ]
            : [],
        )
      : [];
    return { boxes, lost: cleanItems(data.lost) };
  } catch {
    return { boxes: [], lost: {} };
  }
}

function derive(state: LabState): Inventory {
  const inventory: Inventory = {};
  for (const box of state.boxes) {
    for (const [id, qty] of Object.entries(box.items)) inventory[id] = (inventory[id] ?? 0) + qty;
  }
  for (const [id, qty] of Object.entries(state.lost)) {
    const left = (inventory[id] ?? 0) - qty;
    if (left > 0) inventory[id] = left;
    else delete inventory[id];
  }
  return inventory;
}

export function useLab() {
  const raw = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const state = useMemo(() => parse(raw), [raw]);
  const inventory = useMemo(() => derive(state), [state]);

  // Demo control: stands in for a delivery. The box holds only what the month's projects need that the lab lacks.
  const receiveNextBox = useCallback(() => {
    const s = parse(getSnapshot());
    const month = PATH[s.boxes.length];
    if (!month) return;
    const plan = planBox(month, derive(s));
    write({ ...s, boxes: [...s.boxes, { month: month.month, ...plan }] });
  }, []);

  // A broken or lost part drops out of the lab, so a later box replaces it if a project still needs it.
  const reportLost = useCallback((partId: string) => {
    const s = parse(getSnapshot());
    if ((derive(s)[partId] ?? 0) <= 0) return;
    write({ ...s, lost: { ...s.lost, [partId]: (s.lost[partId] ?? 0) + 1 } });
  }, []);

  const reset = useCallback(() => write({ boxes: [], lost: {} }), []);

  return { boxes: state.boxes, inventory, receiveNextBox, reportLost, reset };
}
