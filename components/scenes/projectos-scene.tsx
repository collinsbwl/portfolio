"use client";

import { useId, useRef } from "react";
import {
  DARK,
  DETAIL,
  Drop,
  LIGHT,
  STROKE,
  useSceneClock,
  type Palette,
} from "@/components/scenes/shared";

// Azure ProjectOS: an isometric line drawing of a Gantt chart laid out like
// the chessboard on the home page: a board with a grid of days and one row per
// task, sitting on a small table. When the card scrolls into view the task
// bars drop onto their rows one by one, then a "today" flag sweeps slowly
// across the board. Everything is SVG animation, so no JavaScript runs per
// frame.

const W = 208;
const H = 156;
const S = 10; // pixels per world unit (one day wide, one task row deep)
const CX = 87;
const CY = 30;
const COS = 0.866;

// World (x, y, z) to screen. x runs down-right (days), y down-left (rows), z up.
type Pt = [number, number];
const P = (x: number, y: number, z: number): Pt => [
  CX + (x - y) * COS * S,
  CY + (x + y) * 0.5 * S - z * S,
];
const pts = (a: Pt[]) =>
  a.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
const quad = (x: number, y: number, z: number, w: number, d: number) =>
  pts([P(x, y, z), P(x + w, y, z), P(x + w, y + d, z), P(x, y + d, z)]);

const DAYS = 10;
const ROWS = 6;
const BOARD_H = 0.25;
const BAR_H = 0.3;
const WEEKEND = [5, 7]; // hatched columns, like the chessboard's dark squares

// [start day, length in days], one per row.
const BARS: [number, number][] = [
  [0.4, 3],
  [2, 4],
  [3.5, 2.5],
  [1, 2],
  [5, 3.5],
  [6.5, 3],
];
const barDelay = (row: number, start: number) =>
  0.2 + row * 0.12 + start * 0.03;

const SWEEP_BEGIN = 1.3; // once the bars have landed
const SWEEP_DUR = 9;

// An axis-aligned block. Only the three faces seen from the camera are drawn.
function Box({
  x,
  y,
  z,
  w,
  d,
  h,
  c,
}: {
  x: number;
  y: number;
  z: number;
  w: number;
  d: number;
  h: number;
  c: Palette;
}) {
  const s = {
    stroke: c.ink,
    strokeWidth: STROKE,
    strokeLinejoin: "round" as const,
  };
  return (
    <>
      <polygon
        points={pts([
          P(x, y + d, z),
          P(x + w, y + d, z),
          P(x + w, y + d, z + h),
          P(x, y + d, z + h),
        ])}
        fill={c.left}
        {...s}
      />
      <polygon
        points={pts([
          P(x + w, y, z),
          P(x + w, y + d, z),
          P(x + w, y + d, z + h),
          P(x + w, y, z + h),
        ])}
        fill={c.right}
        {...s}
      />
      <polygon points={quad(x, y, z + h, w, d)} fill={c.top} {...s} />
    </>
  );
}

function Line({
  a,
  b,
  c,
  w = DETAIL,
  dash,
}: {
  a: Pt;
  b: Pt;
  c: Palette;
  w?: number;
  dash?: string;
}) {
  return (
    <line
      x1={a[0]}
      y1={a[1]}
      x2={b[0]}
      y2={b[1]}
      stroke={c.ink}
      strokeWidth={w}
      strokeLinecap="round"
      strokeDasharray={dash}
    />
  );
}

export function ProjectOSScene({ dark }: { dark: boolean }) {
  const ref = useRef<SVGSVGElement>(null);
  const id = useId();
  const c = dark ? DARK : LIGHT;
  useSceneClock(ref, SWEEP_BEGIN);

  const hatch = `${id}-hatch`;
  const zb = BOARD_H;

  // One day along x, in screen pixels: the today flag moves by this per day.
  const day = [COS * S, 0.5 * S];

  return (
    <svg
      ref={ref}
      viewBox={`0 0 ${W} ${H}`}
      className="h-full w-full"
      role="img"
      aria-label="Isometric line drawing of a Gantt chart board on a small table, with a today marker sweeping across the task bars"
    >
      <defs>
        <pattern
          id={hatch}
          width="2.4"
          height="2.4"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(-30)"
        >
          <line
            x1="0"
            y1="0"
            x2="0"
            y2="2.4"
            stroke={c.ink}
            strokeWidth="0.3"
            opacity="0.22"
          />
        </pattern>
      </defs>

      {/* Table: feet (the back one is hidden), slab, and an inset panel on each side. */}
      {(
        [
          [9.2, -0.4],
          [-0.4, 5.2],
          [9.2, 5.2],
        ] as const
      ).map(([x, y]) => (
        <Box
          key={`${x}-${y}`}
          x={x}
          y={y}
          z={-2.3}
          w={0.8}
          d={0.8}
          h={1.3}
          c={c}
        />
      ))}
      <Box x={-0.8} y={-0.8} z={-1} w={11.6} d={7.6} h={1} c={c} />
      <polygon
        points={pts([
          P(-0.4, 6.8, -0.8),
          P(10.4, 6.8, -0.8),
          P(10.4, 6.8, -0.2),
          P(-0.4, 6.8, -0.2),
        ])}
        fill="none"
        stroke={c.ink}
        strokeWidth={DETAIL}
      />
      <polygon
        points={pts([
          P(10.8, -0.4, -0.8),
          P(10.8, 6.4, -0.8),
          P(10.8, 6.4, -0.2),
          P(10.8, -0.4, -0.2),
        ])}
        fill="none"
        stroke={c.ink}
        strokeWidth={DETAIL}
      />

      {/* The board: a grid of days by task rows, with hatched weekend columns. */}
      <Box x={0} y={0} z={0} w={DAYS} d={ROWS} h={BOARD_H} c={c} />
      {WEEKEND.map((x) => (
        <g key={x}>
          <polygon points={quad(x, 0, zb, 1, ROWS)} fill={c.road} />
          <polygon points={quad(x, 0, zb, 1, ROWS)} fill={`url(#${hatch})`} />
        </g>
      ))}
      {Array.from({ length: DAYS - 1 }, (_, i) => i + 1).map((x) => (
        <Line key={`d${x}`} a={P(x, 0, zb)} b={P(x, ROWS, zb)} c={c} />
      ))}
      {Array.from({ length: ROWS - 1 }, (_, i) => i + 1).map((y) => (
        <Line key={`r${y}`} a={P(0, y, zb)} b={P(DAYS, y, zb)} c={c} />
      ))}
      <polygon
        points={quad(0, 0, zb, DAYS, ROWS)}
        fill="none"
        stroke={c.ink}
        strokeWidth={STROKE}
      />

      {/* Today marker: a dashed line across the board and a flag on a pole at
          the back edge. Drawn before the bars so the bars hide it where they
          cross it, as they would on a real board. */}
      <g opacity={0}>
        <Line
          a={P(0, -0.4, zb)}
          b={P(0, ROWS + 0.3, zb)}
          c={c}
          w={0.5}
          dash="1.5 2"
        />
        <Line a={P(0, -0.4, zb)} b={P(0, -0.4, zb + 1.5)} c={c} w={STROKE} />
        <polygon
          points={pts([
            P(0, -0.4, zb + 1.5),
            P(0.8, -0.4, zb + 1.27),
            P(0, -0.4, zb + 1.05),
          ])}
          fill={c.top}
          stroke={c.ink}
          strokeWidth={STROKE}
          strokeLinejoin="round"
        />
        <animate
          attributeName="opacity"
          values="0;1;1;0"
          keyTimes="0;0.05;0.93;1"
          dur={`${SWEEP_DUR}s`}
          begin={`${SWEEP_BEGIN}s`}
          repeatCount="indefinite"
        />
        <animateTransform
          attributeName="transform"
          type="translate"
          values={`0 0;${(day[0] * DAYS).toFixed(1)} ${(day[1] * DAYS).toFixed(1)}`}
          dur={`${SWEEP_DUR}s`}
          begin={`${SWEEP_BEGIN}s`}
          repeatCount="indefinite"
        />
      </g>

      {/* Task bars, back row first so nearer rows overlap them. */}
      {BARS.map(([x, w], row) => (
        <Drop key={row} delay={barDelay(row, x)}>
          <Box x={x} y={row + 0.2} z={zb} w={w} d={0.6} h={BAR_H} c={c} />
        </Drop>
      ))}
    </svg>
  );
}
