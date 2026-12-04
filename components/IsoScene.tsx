"use client";

import { useEffect, useRef, useState } from "react";
import { PARTS, type PartId } from "@/lib/parts";
import { PartIcon } from "./PartIcon";

// A CSS 3D isometric workbench: the child's lab on the left and this month's open box on the right.
// Parts are tiles that glide between the two, drop into the box from above, and glow by state.

export type SceneItem = {
  key: string;
  part: PartId;
  zone: "lab" | "box" | "hidden" | "float";
  slot: number;
  state: "new" | "reused" | "idle";
  qty?: number;
};

const WORLD_W = 700;
const WORLD_H = 420;
const TILE = 68;

const LAB = { x: 20, y: 36, cols: 4, cell: 80, pad: 14 };
const LAB_W = LAB.cols * LAB.cell + LAB.pad * 2 - (LAB.cell - TILE);
const LAB_H = 4 * LAB.cell + LAB.pad * 2 - (LAB.cell - TILE);

const BOX = { x: 420, y: 70, cols: 3, cell: 78, pad: 12, wall: 70 };
const BOX_W = BOX.cols * BOX.cell + BOX.pad * 2 - (BOX.cell - TILE);
const BOX_D = 3 * BOX.cell + BOX.pad * 2 - (BOX.cell - TILE);

function place(item: SceneItem) {
  if (item.zone === "lab") {
    return {
      x: LAB.x + LAB.pad + (item.slot % LAB.cols) * LAB.cell,
      y: LAB.y + LAB.pad + Math.floor(item.slot / LAB.cols) * LAB.cell,
      z: 0,
      opacity: 1,
    };
  }
  const x = BOX.x + BOX.pad + (item.slot % BOX.cols) * BOX.cell;
  const y = BOX.y + BOX.pad + Math.floor(item.slot / BOX.cols) * BOX.cell;
  if (item.zone === "box") return { x, y, z: 0, opacity: 1 };
  if (item.zone === "float") {
    const s = item.slot + 3;
    return {
      x: BOX.x + BOX.pad + (s % BOX.cols) * BOX.cell,
      y: BOX.y + BOX.pad + Math.floor(s / BOX.cols) * BOX.cell,
      z: 60 + (item.slot % 3) * 38 + Math.floor(item.slot / 3) * 30,
      opacity: 1,
    };
  }
  return { x, y, z: 280, opacity: 0 };
}

export function Tile({ part, state, qty }: { part: PartId; state: SceneItem["state"]; qty?: number }) {
  return (
    <div className="tile absolute inset-0" data-state={state}>
      <div className="tile-base" />
      <div className="tile-top">
        <PartIcon id={part} />
        <span className="tile-label">{PARTS[part].short}</span>
        {qty && qty > 1 ? <span className="tile-qty">&times;{qty}</span> : null}
      </div>
    </div>
  );
}

function Box() {
  const { x, y, wall } = BOX;
  const side = "rgba(201, 165, 112, 0.78)";
  const edge = "2.5px solid #11193a";
  return (
    <>
      {/* floor */}
      <div className="absolute rounded-[6px]" style={{ left: x, top: y, width: BOX_W, height: BOX_D, background: "#e6cfa8", border: edge }} />
      {/* far wall (top edge) */}
      <div
        className="absolute"
        style={{
          left: x,
          top: y - wall,
          width: BOX_W,
          height: wall,
          background: side,
          border: edge,
          transformOrigin: "bottom",
          transform: "rotateX(-90deg)",
        }}
      />
      {/* left wall: faces the viewer, so it is lower and see-through to keep the parts visible */}
      <div
        className="absolute"
        style={{
          left: x - wall * 0.55,
          top: y,
          width: wall * 0.55,
          height: BOX_D,
          background: "rgba(214, 180, 128, 0.55)",
          border: edge,
          transformOrigin: "right",
          transform: "rotateY(90deg)",
        }}
      />
      {/* near wall (bottom edge), lower and see-through */}
      <div
        className="absolute"
        style={{
          left: x,
          top: y + BOX_D,
          width: BOX_W,
          height: wall * 0.55,
          background: "rgba(214, 180, 128, 0.55)",
          border: edge,
          transformOrigin: "top",
          transform: "rotateX(90deg)",
        }}
      />
      {/* right wall: at the back, full height */}
      <div
        className="absolute"
        style={{
          left: x + BOX_W,
          top: y,
          width: wall,
          height: BOX_D,
          background: side,
          border: edge,
          transformOrigin: "left",
          transform: "rotateY(-90deg)",
        }}
      />
    </>
  );
}

type Props = {
  items: SceneItem[];
  labLabel?: string;
  boxLabel?: string;
  showLab?: boolean;
  dark?: boolean;
  tiltX?: number;
  rotZ?: number;
  offset?: [number, number];
  zoom?: number;
  className?: string;
  ariaLabel: string;
};

export function IsoScene({
  items,
  labLabel = "Your lab",
  boxLabel = "This month's box",
  showLab = true,
  dark = false,
  tiltX = 56,
  rotZ = -36,
  offset = [0, 0],
  zoom = 1,
  className = "",
  ariaLabel,
}: Props) {
  const wrap = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState<number | null>(null);

  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => setScale(Math.min(1.25, entry.contentRect.width / 760)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const label = dark ? "text-white/70" : "text-ink/70";

  return (
    <div ref={wrap} role="img" aria-label={ariaLabel} className={`relative aspect-[760/520] w-full ${className}`}>
      <div
        className="iso-stage absolute left-1/2 top-1/2"
        style={{ width: WORLD_W, height: WORLD_H, opacity: scale === null ? 0 : 1, transform: `translate(-50%, -54%) scale(${(scale ?? 1) * zoom}) translate(${offset[0]}px, ${offset[1]}px)` }}
      >
        <div className="iso-world" style={{ width: WORLD_W, height: WORLD_H, transform: `rotateX(${tiltX}deg) rotateZ(${rotZ}deg)` }}>
          {showLab && (
            <>
              <div
                className="absolute rounded-2xl"
                style={{
                  left: LAB.x,
                  top: LAB.y,
                  width: LAB_W,
                  height: LAB_H,
                  background: dark ? "rgba(255,255,255,0.04)" : "rgba(255,255,255,0.7)",
                  border: dark ? "2px dashed rgba(255,255,255,0.3)" : "2.5px dashed #11193a",
                }}
              />
              <p className={`eyebrow absolute font-semibold ${label}`} style={{ left: LAB.x + 4, top: LAB.y - 24 }}>
                {labLabel}
              </p>
            </>
          )}
          <Box />
          <p className={`eyebrow absolute font-semibold ${label}`} style={{ left: BOX.x, top: BOX.y + BOX_D + 40 }}>
            {boxLabel}
          </p>

          {items.map((item) => {
            const p = place(item);
            return (
              <div
                key={item.key}
                className="iso-item"
                style={{
                  transform: `translate3d(${p.x}px, ${p.y}px, ${p.z}px)`,
                  opacity: p.opacity,
                  transitionDelay: `${(item.slot % 6) * 45}ms`,
                }}
              >
                <div className={item.zone === "float" ? "bob absolute inset-0" : "absolute inset-0"} style={{ animationDelay: `${item.slot * -0.7}s` }}>
                  <Tile part={item.part} state={item.state} qty={item.qty} />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
