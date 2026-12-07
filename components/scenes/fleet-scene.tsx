"use client";

import { useId, useRef } from "react";
import {
  DARK,
  DETAIL,
  Drop,
  dropAnimation,
  LIGHT,
  STROKE,
  useSceneClock,
  type Palette,
} from "@/components/scenes/shared";

// Fleet Pulse: an isometric line drawing of a small city block, in the same
// style as the chess set on the home page (ink outlines, white tops, pale
// sides, a soft shadow underneath). When the card scrolls into view the
// buildings and trees drop onto the tile one diagonal at a time, then a
// truck drives the ring road leaving a trail of fading GPS points.
//
// Everything is SVG animation, so no JavaScript runs per frame. The truck
// can't rotate in isometric view, so it is drawn once per direction and the
// copy for the current leg of the loop is the one shown.

const W = 208;
const H = 156;
const S = 10; // pixels per world unit
const CX = 104;
const CY = 33;
const COS = 0.866;

// World (x, y, z) to screen. x runs down-right, y down-left, z up.
type Pt = [number, number];
const P = (x: number, y: number, z: number): Pt => [
  CX + (x - y) * COS * S,
  CY + (x + y) * 0.5 * S - z * S,
];
const pts = (a: Pt[]) =>
  a.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
const pathD = (a: Pt[]) =>
  "M" + a.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join(" L");

// An axis-aligned block. Only the three faces seen from the camera are drawn.
function Box({
  x,
  y,
  z,
  w,
  d,
  h,
  c,
  topFill,
}: {
  x: number;
  y: number;
  z: number;
  w: number;
  d: number;
  h: number;
  c: Palette;
  topFill?: string;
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
      <polygon
        points={pts([
          P(x, y, z + h),
          P(x + w, y, z + h),
          P(x + w, y + d, z + h),
          P(x, y + d, z + h),
        ])}
        fill={topFill ?? c.top}
        {...s}
      />
    </>
  );
}

function Line({
  a,
  b,
  c,
  w = DETAIL,
  o = 1,
}: {
  a: Pt;
  b: Pt;
  c: Palette;
  w?: number;
  o?: number;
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
      opacity={o}
    />
  );
}

const TILE_Z = 0.8;
const ROAD_Z = TILE_Z;

// Stagger along the diagonal from the back corner, like the chess pieces.
const dropDelay = (x: number, y: number) => 0.15 + (x + y) * 0.07;

type Building = [
  x: number,
  y: number,
  w: number,
  d: number,
  h: number,
  roof: boolean,
];

function BuildingShape({ b, c }: { b: Building; c: Palette }) {
  const [x, y, w, d, h, roof] = b;
  const z = TILE_Z;
  const floors: number[] = [];
  for (let f = z + 0.45; f < z + h - 0.2; f += 0.45) floors.push(f);
  return (
    <>
      <Box x={x} y={y} z={z} w={w} d={d} h={h} c={c} />
      {/* Floor lines on both visible walls. */}
      {floors.map((f) => (
        <g key={f}>
          <Line
            a={P(x + 0.15, y + d, f)}
            b={P(x + w - 0.15, y + d, f)}
            c={c}
            o={0.55}
          />
          <Line
            a={P(x + w, y + 0.15, f)}
            b={P(x + w, y + d - 0.15, f)}
            c={c}
            o={0.55}
          />
        </g>
      ))}
      {roof && (
        <Box
          x={x + 0.25}
          y={y + 0.25}
          z={z + h}
          w={0.45}
          d={0.45}
          h={0.3}
          c={c}
        />
      )}
    </>
  );
}

// Buildings behind and left of the ring road: the truck always passes in
// front of these.
const BACK: Building[] = (
  [
    [0.3, 0.3, 1.3, 1.2, 1.5, true],
    [2.3, 0.3, 1.4, 1.2, 2.3, false],
    [4.2, 0.4, 1.1, 1.1, 1.2, true],
    [5.9, 0.3, 1.4, 1.2, 1.8, false],
    [8.3, 0.4, 1.3, 1.1, 1.0, true],
    [0.4, 2.4, 1.1, 1.3, 1.8, false],
    [0.4, 4.4, 1.2, 1.2, 1.1, true],
    [0.3, 6.3, 1.2, 1.3, 1.5, false],
  ] as Building[]
).sort((a, b) => a[0] + a[1] - (b[0] + b[1]));

// Low things in front of and right of the ring road: the truck always passes
// behind these.
const FRONT_BUILDINGS: Building[] = [
  [0.4, 8.4, 1.1, 1.1, 0.8, false],
  [8.4, 8.4, 1.2, 1.2, 0.9, true],
];
// Trees in the park inside the loop.
const TREES: Pt[] = [
  [3.8, 3.75],
  [5.1, 3.7],
  [6.3, 3.8],
  [3.9, 6.3],
  [5.4, 6.25],
  [6.4, 6.3],
];

// The loop the truck drives, on the centre line of the ring road.
const X0 = 2.5;
const X1 = 7.5;
const SIDE = X1 - X0;
const DUR = 12;
const INTRO = 1.9; // the truck drops in once the block has landed
const LOOP_D = pathD([
  P(X0, X0, ROAD_Z),
  P(X1, X0, ROAD_Z),
  P(X1, X1, ROAD_Z),
  P(X0, X1, ROAD_Z),
  P(X0, X0, ROAD_Z),
]);

// Trail dots: each lights up as the truck passes and fades over TRAIL of the
// loop. Their keyframes are worked out here once.
const DOTS = 36;
const TRAIL = 0.28;
const trailDots = Array.from({ length: DOTS }, (_, i) => {
  const f = i / DOTS;
  const along = f * 4 * SIDE;
  const leg = Math.floor(along / SIDE);
  const u = along - leg * SIDE;
  const [x, y] = [
    [X0 + u, X0],
    [X1, X0 + u],
    [X1 - u, X1],
    [X0, X1 - u],
  ][leg];
  const glow = (t: number) => {
    const age = (((t - f) % 1) + 1) % 1;
    return age < TRAIL ? 1 - age / TRAIL : 0;
  };
  const times = new Set([0, 1, f, (f + TRAIL) % 1]);
  if (f > 0) times.add(f - 0.002);
  const keyTimes = [...times].sort((a, b) => a - b);
  const values = keyTimes.map((t) => (f > 0 && t === f - 0.002 ? 0 : glow(t)));
  return {
    at: P(x, y, ROAD_Z),
    keyTimes: keyTimes.map((t) => t.toFixed(3)).join(";"),
    values: values.map((v) => v.toFixed(2)).join(";"),
  };
});

// One truck per direction: +x, +y, -x, -y (the four legs, in loop order).
// The cab is always at the front, and whichever part is nearer the camera is
// drawn last.
function Truck({ dir, c }: { dir: number; c: Palette }) {
  const tr = [
    [-0.8, -0.35, 1.1, 0.7],
    [-0.35, -0.8, 0.7, 1.1],
    [-0.3, -0.35, 1.1, 0.7],
    [-0.35, -0.3, 0.7, 1.1],
  ][dir];
  const cb = [
    [0.35, -0.32, 0.45, 0.64],
    [-0.32, 0.35, 0.64, 0.45],
    [-0.8, -0.32, 0.45, 0.64],
    [-0.32, -0.8, 0.64, 0.45],
  ][dir];
  const cabFill = { ...c, top: c.cab, left: c.cab, right: c.cab };
  const trailer = (
    <Box x={tr[0]} y={tr[1]} z={0} w={tr[2]} d={tr[3]} h={0.7} c={c} />
  );
  const cab = (
    <Box x={cb[0]} y={cb[1]} z={0} w={cb[2]} d={cb[3]} h={0.55} c={cabFill} />
  );
  return (
    // Shift so world (0, 0, 0) lands on the origin: animateMotion then moves
    // the truck's base along the loop.
    <g transform={`translate(${-CX} ${-CY})`}>
      {dir >= 2 ? cab : trailer}
      {dir >= 2 ? trailer : cab}
    </g>
  );
}

function MovingTruck({ dir, c }: { dir: number; c: Palette }) {
  const begin = `${INTRO}s`;
  return (
    <g opacity={0}>
      <g>
        <Truck dir={dir} c={c} />
        {/* Drops onto the road as it sets off. */}
        {dropAnimation(begin)}
      </g>
      <animateMotion
        dur={`${DUR}s`}
        begin={begin}
        repeatCount="indefinite"
        path={LOOP_D}
      />
      <animate
        attributeName="opacity"
        values={[0, 1, 2, 3].map((k) => (k === dir ? 1 : 0)).join(";")}
        keyTimes="0;0.25;0.5;0.75"
        calcMode="discrete"
        dur={`${DUR}s`}
        begin={begin}
        repeatCount="indefinite"
      />
    </g>
  );
}

export function FleetScene({ dark }: { dark: boolean }) {
  const ref = useRef<SVGSVGElement>(null);
  const id = useId();
  const c = dark ? DARK : LIGHT;

  useSceneClock(ref, INTRO + 0.6);

  const hatch = `${id}-hatch`;
  const blur = `${id}-blur`;
  const shade = `${id}-shade`;
  const face = {
    stroke: c.ink,
    strokeWidth: STROKE,
    strokeLinejoin: "round" as const,
  };

  return (
    <svg
      ref={ref}
      viewBox={`0 0 ${W} ${H}`}
      className="h-full w-full"
      role="img"
      aria-label="Isometric line drawing of a city block with a truck driving the ring road, leaving a trail of GPS points"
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
        <filter id={blur} x="-10%" y="-10%" width="120%" height="120%">
          <feGaussianBlur stdDeviation="4" />
        </filter>
        <linearGradient id={shade} x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor="#000" stopOpacity="0" />
          <stop offset="0.55" stopColor="#000" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity="0.17" />
        </linearGradient>
      </defs>

      {/* Soft shadow under the tile. */}
      <polygon
        points={pts([
          P(0.4, 0.8, -0.5),
          P(10.4, 0.8, -0.5),
          P(10.4, 10.4, -0.5),
          P(0.4, 10.4, -0.5),
        ])}
        fill={c.ink}
        opacity={0.04}
        filter={`url(#${blur})`}
      />

      {/* The tile, with an inset panel line on each side like the chess table. */}
      <Box x={0} y={0} z={0} w={10} d={10} h={TILE_Z} c={c} />
      <polygon
        points={pts([
          P(0.3, 10, 0.18),
          P(9.7, 10, 0.18),
          P(9.7, 10, TILE_Z - 0.18),
          P(0.3, 10, TILE_Z - 0.18),
        ])}
        fill="none"
        stroke={c.ink}
        strokeWidth={DETAIL}
      />
      <polygon
        points={pts([
          P(10, 0.3, 0.18),
          P(10, 9.7, 0.18),
          P(10, 9.7, TILE_Z - 0.18),
          P(10, 0.3, TILE_Z - 0.18),
        ])}
        fill="none"
        stroke={c.ink}
        strokeWidth={DETAIL}
      />

      {/* Ring road and one cross street, hatched like the chess board's dark squares. */}
      {(
        [
          [1.9, 1.9, 6.2, 1.2],
          [1.9, 6.9, 6.2, 1.2],
          [1.9, 3.1, 1.2, 3.8],
          [6.9, 3.1, 1.2, 3.8],
          [3.1, 4.4, 3.8, 1.2],
        ] as const
      ).map(([x, y, w, d]) => {
        const q = pts([
          P(x, y, ROAD_Z),
          P(x + w, y, ROAD_Z),
          P(x + w, y + d, ROAD_Z),
          P(x, y + d, ROAD_Z),
        ]);
        return (
          <g key={`${x}-${y}`}>
            <polygon points={q} fill={c.road} />
            <polygon points={q} fill={`url(#${hatch})`} />
          </g>
        );
      })}
      <path
        d={pathD([
          P(1.9, 1.9, ROAD_Z),
          P(8.1, 1.9, ROAD_Z),
          P(8.1, 8.1, ROAD_Z),
          P(1.9, 8.1, ROAD_Z),
          P(1.9, 1.9, ROAD_Z),
        ])}
        fill="none"
        {...face}
        strokeWidth={DETAIL}
      />
      {/* Kerbs around the two park blocks inside the loop. */}
      {[3.1, 5.6].map((y) => (
        <polygon
          key={y}
          points={pts([
            P(3.1, y, ROAD_Z),
            P(6.9, y, ROAD_Z),
            P(6.9, y + 1.3, ROAD_Z),
            P(3.1, y + 1.3, ROAD_Z),
          ])}
          fill="none"
          {...face}
          strokeWidth={DETAIL}
        />
      ))}
      {/* Dashed centre line. */}
      <path
        d={LOOP_D}
        fill="none"
        stroke={c.soft}
        strokeWidth={DETAIL}
        strokeDasharray="1.5 2"
      />

      {BACK.map((b) => (
        <Drop key={`${b[0]}-${b[1]}`} delay={dropDelay(b[0], b[1])}>
          <BuildingShape b={b} c={c} />
        </Drop>
      ))}

      {trailDots.map((dot, i) => (
        <circle
          key={i}
          cx={dot.at[0]}
          cy={dot.at[1]}
          r={1.1}
          fill={c.ink}
          opacity={0}
        >
          <animate
            attributeName="opacity"
            values={dot.values}
            keyTimes={dot.keyTimes}
            dur={`${DUR}s`}
            begin={`${INTRO}s`}
            repeatCount="indefinite"
          />
        </circle>
      ))}

      {/* Pulse ring at the truck's position. */}
      <g opacity={0}>
        <ellipse
          rx={3}
          ry={3 * 0.577}
          fill="none"
          stroke={c.ink}
          strokeWidth={0.6}
        >
          <animate
            attributeName="rx"
            values="3;11"
            dur="1.6s"
            repeatCount="indefinite"
          />
          <animate
            attributeName="ry"
            values={`${3 * 0.577};${11 * 0.577}`}
            dur="1.6s"
            repeatCount="indefinite"
          />
          <animate
            attributeName="opacity"
            values="0.8;0"
            dur="1.6s"
            repeatCount="indefinite"
          />
        </ellipse>
        <animateMotion
          dur={`${DUR}s`}
          begin={`${INTRO}s`}
          repeatCount="indefinite"
          path={LOOP_D}
        />
        <set attributeName="opacity" to="1" begin={`${INTRO + 0.4}s`} />
      </g>

      {/* Truck on the back and left legs passes behind the park. */}
      <MovingTruck dir={0} c={c} />
      <MovingTruck dir={3} c={c} />

      {TREES.map(([x, y]) => {
        const base = P(x, y, ROAD_Z);
        const top = P(x, y, ROAD_Z + 0.55);
        const crown = P(x, y, ROAD_Z + 1.0);
        return (
          <g key={`${x}-${y}`}>
            <ellipse
              cx={base[0]}
              cy={base[1]}
              rx={4}
              ry={2.3}
              fill={c.ink}
              opacity={0.12}
            />
            <Drop delay={dropDelay(x, y)}>
              <Line a={base} b={top} c={c} w={STROKE} />
              <circle
                cx={crown[0]}
                cy={crown[1]}
                r={4.2}
                fill={c.top}
                {...face}
              />
              <circle
                cx={crown[0]}
                cy={crown[1]}
                r={4.2}
                fill={`url(#${shade})`}
              />
            </Drop>
          </g>
        );
      })}

      {/* Truck on the right and front legs passes in front of the park. */}
      <MovingTruck dir={1} c={c} />
      <MovingTruck dir={2} c={c} />

      {[
        ...FRONT_BUILDINGS.map((b) => ({
          key: `b${b[0]}-${b[1]}`,
          x: b[0],
          y: b[1],
          el: <BuildingShape b={b} c={c} />,
        })),
      ]
        .sort((a, b) => a.x + a.y - (b.x + b.y))
        .map((item) => (
          <Drop key={item.key} delay={dropDelay(item.x, item.y)}>
            {item.el}
          </Drop>
        ))}
    </svg>
  );
}
