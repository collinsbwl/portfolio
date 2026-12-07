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

// CrewMate: an isometric line drawing of the rover, in the same style as the
// chess set on the home page. When the card scrolls into view the rover
// assembles itself, one part at a time like the chess pieces: six wheels and
// the rocker-bogie links, the chassis, the material totes, the twin arms and
// the sensor mast. Then its LiDAR sweeps back and forth across the ground in
// front of it, leaving scan points that fade. Everything is SVG animation, so
// no JavaScript runs per frame.

const W = 208;
const H = 156;
const S = 12; // pixels per world unit
const CX = 74;
const CY = 50;
const COS = 0.866;

// World (x, y, z) to screen. x runs down-right (the rover faces +x), y
// down-left, z up.
type Pt = [number, number];
const P = (x: number, y: number, z: number): Pt => [
  CX + (x - y) * COS * S,
  CY + (x + y) * 0.5 * S - z * S,
];
const pts = (a: Pt[]) =>
  a.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
const quad = (x: number, y: number, z: number, w: number, d: number) =>
  pts([P(x, y, z), P(x + w, y, z), P(x + w, y + d, z), P(x, y + d, z)]);
// Rounded, because Math.sin/cos can differ in the last digit between the
// server and the browser, which would break hydration.
const round = (n: number) => Math.round(n * 100) / 100;

// Maps a vertical plane at depth y0 into the scene: local u is world x, local
// v is -z. Round things on the rover's side (wheels, links) are drawn in it.
const sidePlane = (y0: number) =>
  `matrix(${COS * S} ${0.5 * S} 0 ${S} ${CX - y0 * COS * S} ${CY + y0 * 0.5 * S})`;

// An axis-aligned block. Only the three faces seen from the camera are drawn.
function Box({
  x,
  y,
  z,
  w,
  d,
  h,
  c,
  top,
}: {
  x: number;
  y: number;
  z: number;
  w: number;
  d: number;
  h: number;
  c: Palette;
  top?: string;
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
      <polygon points={quad(x, y, z + h, w, d)} fill={top ?? c.top} {...s} />
    </>
  );
}

// Strokes inside a scaled plane keep their on-screen width.
const fixed = { vectorEffect: "non-scaling-stroke" as const };

// Wheel hubs along the rover, in world x, and their height.
const HUBS = [0.6, 2.5, 4.4];
const HUB_Z = 0.75;
const WHEEL_R = 0.75;
const TIRE = 0.45; // tyre width

// One wheel: the inner and outer faces of the tyre, a hub, and chevron tread
// marks round the rim.
function Wheel({ x, y0, c }: { x: number; y0: number; c: Palette }) {
  const face = (y: number, fill: string, detail: boolean) => (
    <g transform={sidePlane(y)}>
      <circle
        cx={x}
        cy={-HUB_Z}
        r={WHEEL_R}
        fill={fill}
        stroke={c.ink}
        strokeWidth={STROKE}
        {...fixed}
      />
      {detail && (
        <>
          <circle
            cx={x}
            cy={-HUB_Z}
            r={WHEEL_R * 0.78}
            fill="none"
            stroke={c.ink}
            strokeWidth={DETAIL}
            {...fixed}
          />
          <circle
            cx={x}
            cy={-HUB_Z}
            r={0.22}
            fill={c.right}
            stroke={c.ink}
            strokeWidth={STROKE}
            {...fixed}
          />
          {Array.from({ length: 12 }, (_, i) => {
            const t = (i / 12) * Math.PI * 2;
            const a = WHEEL_R * 0.82;
            const b = WHEEL_R * 0.98;
            return (
              <line
                key={i}
                x1={round(x + a * Math.cos(t))}
                y1={round(-HUB_Z + a * Math.sin(t))}
                x2={round(x + b * Math.cos(t + 0.18))}
                y2={round(-HUB_Z + b * Math.sin(t + 0.18))}
                stroke={c.ink}
                strokeWidth={DETAIL}
                {...fixed}
              />
            );
          })}
        </>
      )}
    </g>
  );
  return (
    <>
      {face(y0, c.right, false)}
      {face(y0 + TIRE, c.top, true)}
    </>
  );
}

// Rocker-bogie links on the near side: a bogie joining the back two wheels,
// and a rocker joining the bogie to the front wheel and the chassis.
function Links({ y0, c }: { y0: number; c: Palette }) {
  const bogie: Pt = [1.55, -1.3];
  const rocker: Pt = [3.0, -1.6];
  const hub = (x: number): Pt => [x, -HUB_Z];
  const segs: [Pt, Pt][] = [
    [bogie, hub(HUBS[0])],
    [bogie, hub(HUBS[1])],
    [rocker, bogie],
    [rocker, hub(HUBS[2])],
  ];
  return (
    <g transform={sidePlane(y0)}>
      {segs.map(([a, b], i) => (
        <g key={i}>
          <line
            x1={a[0]}
            y1={a[1]}
            x2={b[0]}
            y2={b[1]}
            stroke={c.ink}
            strokeWidth={2.6}
            strokeLinecap="round"
            {...fixed}
          />
          <line
            x1={a[0]}
            y1={a[1]}
            x2={b[0]}
            y2={b[1]}
            stroke={c.top}
            strokeWidth={1.3}
            strokeLinecap="round"
            {...fixed}
          />
        </g>
      ))}
      {[bogie, rocker].map(([u, v]) => (
        <circle
          key={u}
          cx={u}
          cy={v}
          r={0.13}
          fill={c.top}
          stroke={c.ink}
          strokeWidth={STROKE}
          {...fixed}
        />
      ))}
    </g>
  );
}

// A tube between two points: an ink outline with a lighter core.
function Tube({ a, b, c }: { a: Pt; b: Pt; c: Palette }) {
  return (
    <>
      <line
        x1={a[0]}
        y1={a[1]}
        x2={b[0]}
        y2={b[1]}
        stroke={c.ink}
        strokeWidth={2.8}
        strokeLinecap="round"
      />
      <line
        x1={a[0]}
        y1={a[1]}
        x2={b[0]}
        y2={b[1]}
        stroke={c.top}
        strokeWidth={1.5}
        strokeLinecap="round"
      />
    </>
  );
}

// One of the twin arms: shoulder on the chassis, up to the elbow, down to a
// two-pronged gripper.
function Arm({ y, c }: { y: number; c: Palette }) {
  const shoulder = P(4.9, y, 2.15);
  const elbow = P(5.85, y, 2.75);
  const wrist = P(6.5, y, 1.8);
  const joint = (p: Pt, r = 1.7) => (
    <circle
      cx={p[0]}
      cy={p[1]}
      r={r}
      fill={c.top}
      stroke={c.ink}
      strokeWidth={STROKE}
    />
  );
  return (
    <>
      <Tube a={shoulder} b={elbow} c={c} />
      <Tube a={elbow} b={wrist} c={c} />
      {[-0.18, 0.18].map((dy) => {
        const tip = P(6.8, y + dy, 1.35);
        return (
          <line
            key={dy}
            x1={wrist[0]}
            y1={wrist[1]}
            x2={tip[0]}
            y2={tip[1]}
            stroke={c.ink}
            strokeWidth={1.1}
            strokeLinecap="round"
          />
        );
      })}
      {joint(shoulder, 2)}
      {joint(elbow)}
      {joint(wrist, 1.4)}
    </>
  );
}

// An open storage tote: a box with an inset rim and a shaded inside.
function Tote({ x, y, c }: { x: number; y: number; c: Palette }) {
  const z = 2.3;
  const h = 0.7;
  return (
    <>
      <Box x={x} y={y} z={z} w={1.6} d={1.05} h={h} c={c} />
      <polygon
        points={quad(x + 0.12, y + 0.12, z + h, 1.36, 0.81)}
        fill={c.road}
        stroke={c.ink}
        strokeWidth={DETAIL}
      />
    </>
  );
}

// The sensor mast: a post, a head with two stereo cameras on its face, and a
// LiDAR puck on top.
const MAST_X = 2.75;
const MAST_Y = 1.5;
const PUCK_Z = 4.75;
function Mast({ c }: { c: Palette }) {
  const head = { x: 2.3, y: 1.1, z: 4.0, w: 0.9, d: 0.8, h: 0.45 };
  const face = head.y + head.d;
  const puck = P(MAST_X, MAST_Y, head.z + head.h);
  const rx = 0.3 * S * 1.2247;
  const ry = rx * 0.577;
  const ph = 0.3 * S;
  return (
    <>
      <Box
        x={MAST_X - 0.12}
        y={MAST_Y - 0.12}
        z={2.3}
        w={0.24}
        d={0.24}
        h={1.7}
        c={c}
      />
      <Box {...head} c={c} />
      <g transform={sidePlane(face)}>
        {[2.52, 2.98].map((u) => (
          <circle
            key={u}
            cx={u}
            cy={-(head.z + head.h / 2)}
            r={0.11}
            fill={c.ink}
            {...fixed}
          />
        ))}
      </g>
      <path
        d={`M ${puck[0] - rx} ${puck[1]} L ${puck[0] - rx} ${puck[1] - ph} A ${rx} ${ry} 0 0 0 ${puck[0] + rx} ${puck[1] - ph} L ${puck[0] + rx} ${puck[1]} A ${rx} ${ry} 0 0 1 ${puck[0] - rx} ${puck[1]} Z`}
        fill={c.left}
        stroke={c.ink}
        strokeWidth={STROKE}
      />
      <ellipse
        cx={puck[0]}
        cy={puck[1] - ph}
        rx={rx}
        ry={ry}
        fill={c.top}
        stroke={c.ink}
        strokeWidth={STROKE}
      />
    </>
  );
}

// LiDAR sweep: a beam from the puck to the ground, swinging across a 90°
// arc in front of the rover and back. Scan points along the arc light up as
// the beam passes and fade.
const SCAN_R = 6;
const SCAN_BEGIN = 2.2;
const SCAN_DUR = 5;
const SCAN_HALF = Math.PI / 4;
const arcPoint = (f: number): Pt => {
  const t = -SCAN_HALF + f * 2 * SCAN_HALF;
  return P(
    round(MAST_X + SCAN_R * Math.cos(t)),
    round(MAST_Y + SCAN_R * Math.sin(t)),
    0,
  );
};
const SWEEP_STEPS = 16;
const sweep = [
  ...Array.from({ length: SWEEP_STEPS + 1 }, (_, i) =>
    arcPoint(i / SWEEP_STEPS),
  ),
  ...Array.from({ length: SWEEP_STEPS }, (_, i) =>
    arcPoint(1 - (i + 1) / SWEEP_STEPS),
  ),
];
const SCAN_POINTS = 21;
const scanPoints = Array.from({ length: SCAN_POINTS }, (_, i) => {
  const f = i / (SCAN_POINTS - 1);
  const lit = f / 2; // the beam reaches this point at this fraction of the loop
  const keyTimes =
    lit === 0
      ? [0, 0.3, 1]
      : [0, lit - 0.001, lit, Math.min(lit + 0.3, 0.999), 1];
  const values = lit === 0 ? [1, 0, 0] : [0, 0, 1, 0, 0];
  return {
    at: arcPoint(f),
    keyTimes: keyTimes.map((t) => t.toFixed(3)).join(";"),
    values: values.join(";"),
  };
});

export function CrewMateScene({ dark }: { dark: boolean }) {
  const ref = useRef<SVGSVGElement>(null);
  const id = useId();
  const c = dark ? DARK : LIGHT;
  useSceneClock(ref, SCAN_BEGIN);

  const blur = `${id}-blur`;
  const contact = `${id}-contact`;
  const puck = P(MAST_X, MAST_Y, PUCK_Z);
  const near = 3.0 + 0.3; // y of the near-side wheels
  const far = -0.3 - TIRE; // y of the far-side wheels
  const scan = `${SCAN_BEGIN}s`;

  const arcD =
    "M" +
    Array.from({ length: 31 }, (_, i) => arcPoint(i / 30))
      .map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`)
      .join(" L");

  return (
    <svg
      ref={ref}
      viewBox={`0 0 ${W} ${H}`}
      className="h-full w-full"
      role="img"
      aria-label="Isometric line drawing of the CrewMate rover assembling itself, then sweeping its LiDAR across the ground"
    >
      <defs>
        <filter id={blur} x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="1.6" />
        </filter>
        <filter id={contact} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="0.7" />
        </filter>
      </defs>

      {/* Shadow under the rover, following its outline on the ground: the
          chassis, the wheels on both sides and the two arms reaching ahead.
          The shapes share one group so overlaps don't darken. */}
      <g fill={c.ink} opacity={0.09} filter={`url(#${blur})`}>
        <polygon points={quad(0, 0, 0, 5, 3)} />
        {HUBS.flatMap((x) =>
          [far, near].map((y0) => (
            <polygon
              key={`${x}-${y0}`}
              points={quad(x - WHEEL_R, y0, 0, WHEEL_R * 2, TIRE)}
            />
          )),
        )}
        {[0.75, 2.25].map((y) => (
          <polygon
            key={y}
            points={pts([
              P(4.6, y - 0.22, 0),
              P(6.85, y - 0.14, 0),
              P(6.85, y + 0.14, 0),
              P(4.6, y + 0.22, 0),
            ])}
          />
        ))}
      </g>
      {/* Darker contact patches where each tyre meets the ground. */}
      <g fill={c.ink} opacity={0.16} filter={`url(#${contact})`}>
        {HUBS.flatMap((x) =>
          [far, near].map((y0) => (
            <polygon
              key={`${x}-${y0}`}
              points={quad(x - 0.35, y0 + 0.05, 0, 0.7, TIRE - 0.1)}
            />
          )),
        )}
      </g>

      {/* Scan range on the ground and the points the LiDAR picks up. */}
      <g opacity={0}>
        <path
          d={arcD}
          fill="none"
          stroke={c.soft}
          strokeWidth={DETAIL}
          strokeDasharray="1.5 2"
        />
        <animate
          attributeName="opacity"
          from="0"
          to="1"
          dur="0.4s"
          begin={`${SCAN_BEGIN - 0.3}s`}
          fill="freeze"
        />
      </g>
      {scanPoints.map((p, i) => (
        <circle
          key={i}
          cx={p.at[0]}
          cy={p.at[1]}
          r={1.1}
          fill={c.ink}
          opacity={0}
        >
          <animate
            attributeName="opacity"
            values={p.values}
            keyTimes={p.keyTimes}
            dur={`${SCAN_DUR}s`}
            begin={scan}
            repeatCount="indefinite"
          />
        </circle>
      ))}

      {/* Far-side wheels, mostly hidden by the chassis. */}
      {HUBS.map((x, i) => (
        <Drop key={`far${x}`} delay={0.15 + i * 0.08}>
          <Wheel x={x} y0={far} c={c} />
        </Drop>
      ))}

      {/* Chassis, with a skirt band and an inset panel on its near side. */}
      <Drop delay={0.85}>
        <Box x={0} y={0} z={1.3} w={5} d={3} h={1.0} c={c} />
        <polygon
          points={pts([P(0, 3, 1.3), P(5, 3, 1.3), P(5, 3, 1.5), P(0, 3, 1.5)])}
          fill={c.road}
          stroke={c.ink}
          strokeWidth={DETAIL}
        />
        <polygon
          points={pts([P(5, 0, 1.3), P(5, 3, 1.3), P(5, 3, 1.5), P(5, 0, 1.5)])}
          fill={c.road}
          stroke={c.ink}
          strokeWidth={DETAIL}
        />
        <polygon
          points={pts([
            P(0.4, 3, 1.75),
            P(4.6, 3, 1.75),
            P(4.6, 3, 2.1),
            P(0.4, 3, 2.1),
          ])}
          fill="none"
          stroke={c.ink}
          strokeWidth={DETAIL}
        />
      </Drop>

      <Drop delay={1.0}>
        <Tote x={0.35} y={0.3} c={c} />
      </Drop>
      <Drop delay={1.1}>
        <Tote x={0.35} y={1.55} c={c} />
      </Drop>

      <Drop delay={1.45}>
        <Mast c={c} />
      </Drop>

      <Drop delay={1.25}>
        <Arm y={0.75} c={c} />
      </Drop>
      <Drop delay={1.32}>
        <Arm y={2.25} c={c} />
      </Drop>

      {/* Near side: rocker-bogie links, then the wheels over them. */}
      <Drop delay={0.6}>
        <Links y0={3.12} c={c} />
      </Drop>
      {HUBS.map((x, i) => (
        <Drop key={`near${x}`} delay={0.35 + i * 0.08}>
          <Wheel x={x} y0={near} c={c} />
        </Drop>
      ))}

      {/* The LiDAR beam and where it touches the ground. */}
      <g opacity={0}>
        <line
          x1={puck[0]}
          y1={puck[1]}
          x2={sweep[0][0]}
          y2={sweep[0][1]}
          stroke={c.ink}
          strokeWidth={0.5}
          strokeDasharray="2 1.5"
        >
          <animate
            attributeName="x2"
            values={sweep.map((p) => p[0].toFixed(1)).join(";")}
            dur={`${SCAN_DUR}s`}
            begin={scan}
            repeatCount="indefinite"
          />
          <animate
            attributeName="y2"
            values={sweep.map((p) => p[1].toFixed(1)).join(";")}
            dur={`${SCAN_DUR}s`}
            begin={scan}
            repeatCount="indefinite"
          />
        </line>
        <circle
          cx={sweep[0][0]}
          cy={sweep[0][1]}
          r={1.6}
          fill="none"
          stroke={c.ink}
          strokeWidth={STROKE}
        >
          <animate
            attributeName="cx"
            values={sweep.map((p) => p[0].toFixed(1)).join(";")}
            dur={`${SCAN_DUR}s`}
            begin={scan}
            repeatCount="indefinite"
          />
          <animate
            attributeName="cy"
            values={sweep.map((p) => p[1].toFixed(1)).join(";")}
            dur={`${SCAN_DUR}s`}
            begin={scan}
            repeatCount="indefinite"
          />
        </circle>
        <set attributeName="opacity" to="1" begin={scan} />
      </g>
    </svg>
  );
}
