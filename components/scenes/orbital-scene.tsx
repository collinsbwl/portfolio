"use client";

import { useId, useRef } from "react";
import {
  DARK,
  DETAIL,
  dropAnimation,
  LIGHT,
  STROKE,
  useSceneClock,
  type Palette,
} from "@/components/scenes/shared";

// Orbital Archipelago: an isometric line drawing of an orrery, in the same
// style as the chess set on the home page. A round plate carries three orbit
// lines; the sun stands on a short post in the middle and three planets float
// just above the plate, each casting a small shadow onto it. When the card
// scrolls into view the sun and then the planets drop into place, lined up on
// the right, and start to orbit at their own speeds.
//
// A circle on the isometric ground plane projects to an ellipse 0.577 times
// as tall as it is wide, so every round thing here is a plain ellipse.
// Planets move with <animateMotion>, so no JavaScript runs per frame. SVG
// can't re-order drawing, so each planet is drawn twice: one copy behind the
// sun (shown on the back half of its orbit) and one in front.

const W = 208;
const H = 156;
const CX = W / 2;
const CY = 62; // centre of the plate's top face
const SQUASH = 0.577;

const PLATE_R = 92;
const PLATE_T = 7; // plate thickness
const FOOT_H = 9; // the plate stands on short feet, like the chess table
const RIM_R = 84; // inner edge of the hatched rim
const LIFT = 9; // how high the planets float above the plate

const SUN_R = 11;
const SUN_Y = CY - 24; // sun centre
const INTRO = 1.4; // planets start orbiting once everything has landed

const planets = [
  { rx: 32, r: 4.5, dur: 9, delay: 0.55 },
  { rx: 53, r: 7, dur: 15, delay: 0.7, ring: true },
  { rx: 74, r: 5, dur: 24, delay: 0.85 },
];

// A full orbit as a path relative to its start (the right end), running
// across the front (lower) half first, then the back half. Relative, so the
// planet can sit at its start before the motion begins.
function orbitPath(rx: number) {
  const ry = rx * SQUASH;
  return `M 0 0 A ${rx} ${ry} 0 0 1 ${-2 * rx} 0 A ${rx} ${ry} 0 0 1 0 0`;
}

// A point on the plate at radius r and angle t (0 = right, clockwise).
// Rounded, because Math.sin/cos can differ in the last digit between the
// server and the browser, which would break hydration.
const round = (n: number) => Math.round(n * 100) / 100;
const onPlate = (r: number, t: number): [number, number] => [
  round(CX + r * Math.cos(t)),
  round(CY + r * SQUASH * Math.sin(t)),
];

function Sphere({
  cx = 0,
  cy = 0,
  r,
  c,
  shade,
}: {
  cx?: number;
  cy?: number;
  r: number;
  c: Palette;
  shade: string;
}) {
  return (
    <>
      <circle
        cx={cx}
        cy={cy}
        r={r}
        fill={c.top}
        stroke={c.ink}
        strokeWidth={STROKE}
      />
      <circle cx={cx} cy={cy} r={r} fill={`url(#${shade})`} />
    </>
  );
}

function Planet({
  p,
  front,
  c,
  shade,
}: {
  p: (typeof planets)[number];
  front: boolean;
  c: Palette;
  shade: string;
}) {
  const start = `${INTRO}s`;
  // A flat, tilted band, like Saturn's rings. Its back half is drawn behind
  // the sphere and its front half across it, so the planet sits halfway
  // through the ring.
  const outer = p.r * 2.3;
  const inner = p.r * 1.4;
  const gap = p.r * 1.85; // the dark line between the two bands
  const FLAT = 0.28; // how open the ring looks: 0 is edge-on
  const half = (back: boolean) => {
    // Back half runs over the top, front half under the bottom.
    const [from, to] = back ? [-1, 1] : [1, -1];
    return (
      `M ${from * outer} 0 A ${outer} ${outer * FLAT} 0 0 1 ${to * outer} 0 ` +
      `L ${to * inner} 0 A ${inner} ${inner * FLAT} 0 0 0 ${from * inner} 0 Z`
    );
  };
  const gapArc = (back: boolean) => {
    const [from, to] = back ? [-1, 1] : [1, -1];
    return `M ${from * gap} 0 A ${gap} ${gap * FLAT} 0 0 1 ${to * gap} 0`;
  };
  const ring = (back: boolean) => (
    <g transform="rotate(-14)">
      <path
        d={half(back)}
        fill={back ? c.left : c.top}
        stroke={c.ink}
        strokeWidth={STROKE}
        strokeLinejoin="round"
      />
      <path d={gapArc(back)} fill="none" stroke={c.ink} strokeWidth={DETAIL} />
    </g>
  );
  return (
    // Front copy is the one showing at the start, on the right end of the orbit.
    <g opacity={front ? 1 : 0}>
      <g transform={`translate(${CX + p.rx} ${CY - LIFT})`}>
        <g>
          <g opacity={0}>
            {p.ring && ring(true)}
            <Sphere r={p.r} c={c} shade={shade} />
            {p.ring && ring(false)}
            <animate
              attributeName="opacity"
              from="0"
              to="1"
              dur="0.15s"
              begin={`${p.delay}s`}
              fill="freeze"
            />
            {dropAnimation(`${p.delay}s`)}
          </g>
          <animateMotion
            dur={`${p.dur}s`}
            begin={start}
            repeatCount="indefinite"
            path={orbitPath(p.rx)}
          />
        </g>
      </g>
      {/* Front copy shows for the first half of each loop, back copy for the second. */}
      <animate
        attributeName="opacity"
        values={front ? "1;0" : "0;1"}
        keyTimes="0;0.5"
        calcMode="discrete"
        dur={`${p.dur}s`}
        begin={start}
        repeatCount="indefinite"
      />
    </g>
  );
}

// The planet's shadow on the plate, following it round.
function PlanetShadow({ p, c }: { p: (typeof planets)[number]; c: Palette }) {
  return (
    <g transform={`translate(${CX + p.rx} ${CY})`}>
      <g opacity={0}>
        <ellipse
          rx={p.r * 1.1}
          ry={p.r * 1.1 * SQUASH}
          fill={c.ink}
          opacity={0.14}
        />
        <animate
          attributeName="opacity"
          from="0"
          to="1"
          dur="0.4s"
          begin={`${p.delay + 0.2}s`}
          fill="freeze"
        />
        <animateMotion
          dur={`${p.dur}s`}
          begin={`${INTRO}s`}
          repeatCount="indefinite"
          path={orbitPath(p.rx)}
        />
      </g>
    </g>
  );
}

export function OrbitalScene({ dark }: { dark: boolean }) {
  const ref = useRef<SVGSVGElement>(null);
  const id = useId();
  const c = dark ? DARK : LIGHT;
  useSceneClock(ref, INTRO + 0.2);

  const hatch = `${id}-hatch`;
  const blur = `${id}-blur`;
  const shade = `${id}-shade`;
  const ink = {
    stroke: c.ink,
    strokeWidth: STROKE,
    strokeLinejoin: "round" as const,
  };

  const pr = PLATE_R;
  const pry = pr * SQUASH;
  const rr = RIM_R;
  const rry = rr * SQUASH;

  // Rim ticks, like the markings on a dial: long every quarter, short between.
  const ticks = Array.from({ length: 48 }, (_, i) => {
    const t = (i / 48) * Math.PI * 2;
    const long = i % 12 === 0;
    return {
      a: onPlate(rr + 1, t),
      b: onPlate(long ? pr - 1 : rr + 4, t),
      long,
    };
  });

  return (
    <svg
      ref={ref}
      viewBox={`0 0 ${W} ${H}`}
      className="h-full w-full"
      role="img"
      aria-label="Isometric line drawing of an orrery: three planets orbiting a sun on a round plate"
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

      {/* Soft shadow under the plate. */}
      <ellipse
        cx={CX + 6}
        cy={CY + PLATE_T + FOOT_H + 6}
        rx={pr}
        ry={pry}
        fill={c.ink}
        opacity={0.08}
        filter={`url(#${blur})`}
      />

      {/* Feet, the two at the front; the back one is hidden by the plate. */}
      {[Math.PI * 0.2, Math.PI * 0.8].map((t) => {
        const [fx, fy] = onPlate(PLATE_R * 0.8, t);
        const top = fy + PLATE_T;
        // Reach FOOT_H below the plate's bottom edge at this x.
        const dx = (fx - CX) / PLATE_R;
        const edge = CY + PLATE_T + PLATE_R * SQUASH * Math.sqrt(1 - dx * dx);
        const bottom = edge + FOOT_H;
        const r = 5;
        return (
          <path
            key={t}
            d={`M ${fx - r} ${top} L ${fx - r} ${bottom} A ${r} ${r * SQUASH} 0 0 0 ${fx + r} ${bottom} L ${fx + r} ${top}`}
            fill={c.right}
            {...ink}
          />
        );
      })}

      {/* The plate's edge, with an inset line round it like the chess table's panels. */}
      <path
        d={`M ${CX - pr} ${CY} A ${pr} ${pry} 0 0 0 ${CX + pr} ${CY} L ${CX + pr} ${CY + PLATE_T} A ${pr} ${pry} 0 0 1 ${CX - pr} ${CY + PLATE_T} Z`}
        fill={c.left}
        {...ink}
      />
      <path
        d={`M ${CX - pr + 3} ${CY + PLATE_T / 2 + 1} A ${pr - 3} ${(pr - 3) * SQUASH} 0 0 0 ${CX + pr - 3} ${CY + PLATE_T / 2 + 1}`}
        fill="none"
        stroke={c.ink}
        strokeWidth={DETAIL}
      />

      {/* Top face, with a hatched rim like the chess board's dark squares. */}
      <ellipse cx={CX} cy={CY} rx={pr} ry={pry} fill={c.top} {...ink} />
      <path
        d={`M ${CX - pr} ${CY} A ${pr} ${pry} 0 1 0 ${CX + pr} ${CY} A ${pr} ${pry} 0 1 0 ${CX - pr} ${CY} Z M ${CX - rr} ${CY} A ${rr} ${rry} 0 1 0 ${CX + rr} ${CY} A ${rr} ${rry} 0 1 0 ${CX - rr} ${CY} Z`}
        fill={`url(#${hatch})`}
        fillRule="evenodd"
      />
      <ellipse
        cx={CX}
        cy={CY}
        rx={rr}
        ry={rry}
        fill="none"
        stroke={c.ink}
        strokeWidth={DETAIL}
      />
      {ticks.map((t, i) => (
        <line
          key={i}
          x1={t.a[0]}
          y1={t.a[1]}
          x2={t.b[0]}
          y2={t.b[1]}
          stroke={c.ink}
          strokeWidth={t.long ? STROKE : DETAIL}
          opacity={t.long ? 1 : 0.6}
        />
      ))}

      {/* Orbit lines. */}
      {planets.map((p) => (
        <ellipse
          key={p.rx}
          cx={CX}
          cy={CY}
          rx={p.rx}
          ry={p.rx * SQUASH}
          fill="none"
          stroke={c.soft}
          strokeWidth={DETAIL}
          strokeDasharray="1.5 2"
        />
      ))}

      {/* Base the sun's post stands in. */}
      <ellipse cx={CX} cy={CY} rx={9} ry={9 * SQUASH} fill={c.right} {...ink} />
      <ellipse
        cx={CX}
        cy={CY}
        rx={3}
        ry={3 * SQUASH}
        fill={c.ink}
        opacity={0.2}
      />

      {planets.map((p) => (
        <PlanetShadow key={p.rx} p={p} c={c} />
      ))}

      {planets.map((p) => (
        <Planet key={p.rx} p={p} front={false} c={c} shade={shade} />
      ))}

      {/* The sun on its post, with a line round its middle like a globe. */}
      <g opacity={0}>
        <line
          x1={CX}
          y1={CY}
          x2={CX}
          y2={SUN_Y + SUN_R}
          {...ink}
          strokeWidth={1.2}
        />
        <Sphere cx={CX} cy={SUN_Y} r={SUN_R} c={c} shade={shade} />
        <path
          d={`M ${CX - SUN_R} ${SUN_Y} A ${SUN_R} ${SUN_R * 0.32} 0 0 0 ${CX + SUN_R} ${SUN_Y}`}
          fill="none"
          stroke={c.ink}
          strokeWidth={DETAIL}
        />
        <animate
          attributeName="opacity"
          from="0"
          to="1"
          dur="0.15s"
          begin="0.2s"
          fill="freeze"
        />
        {dropAnimation("0.2s")}
      </g>

      {planets.map((p) => (
        <Planet key={p.rx} p={p} front c={c} shade={shade} />
      ))}
    </svg>
  );
}
