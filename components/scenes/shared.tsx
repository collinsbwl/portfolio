"use client";

import { useEffect, type ReactNode, type RefObject } from "react";

// Shared pieces for the project scenes. They follow the look of the chess set
// on the home page (public/chess/index.html): ink outlines, white tops, pale
// sides, and pieces that drop into place with a small bounce.

export type Palette = {
  top: string;
  left: string;
  right: string;
  ink: string;
  soft: string;
  road: string;
  cab: string;
};

// The chess page's own colours for each theme.
export const LIGHT: Palette = {
  top: "#ffffff",
  left: "#ededeb",
  right: "#e1e1de",
  ink: "#2b2c2f",
  soft: "#8a8c90",
  road: "#dddcd8",
  cab: "#5b5e64",
};
export const DARK: Palette = {
  top: "#27292d",
  left: "#1f2124",
  right: "#1a1b1e",
  ink: "#c6c8cc",
  soft: "#7e8187",
  road: "#1d1f22",
  cab: "#4b4e55",
};

export const STROKE = 0.6;
export const DETAIL = 0.35;
export const DROP_PX = 26;

// The bounce at the end of a drop, shared by everything that falls in.
export const dropAnimation = (begin: string) => (
  <animateTransform
    attributeName="transform"
    type="translate"
    values={`0 ${-DROP_PX};0 0;0 -1.5;0 0`}
    keyTimes="0;0.7;0.85;1"
    calcMode="spline"
    keySplines="0.5 0 0.75 0;0.2 0 0.4 1;0.5 0 0.8 1"
    dur="0.55s"
    begin={begin}
    fill="freeze"
  />
);

// Drops its children into place `delay` seconds after the scene's clock
// starts. Before that they are hidden.
export function Drop({
  delay,
  children,
}: {
  delay: number;
  children: ReactNode;
}) {
  const begin = `${delay.toFixed(2)}s`;
  return (
    <g opacity={0} transform={`translate(0 ${-DROP_PX})`}>
      {children}
      <animate
        attributeName="opacity"
        from="0"
        to="1"
        dur="0.15s"
        begin={begin}
        fill="freeze"
      />
      {dropAnimation(begin)}
    </g>
  );
}

// Holds a scene at its first frame until it scrolls into view, so the intro
// plays when someone can see it, and pauses it while it's off screen. SMIL
// ignores prefers-reduced-motion, so in that case it jumps to `settled` (the
// finished scene) and stays frozen there.
export function useSceneClock(
  ref: RefObject<SVGSVGElement | null>,
  settled: number,
) {
  useEffect(() => {
    const svg = ref.current;
    if (!svg) return;
    svg.pauseAnimations();
    svg.setCurrentTime(0);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      svg.setCurrentTime(settled);
      return;
    }
    const io = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) svg.unpauseAnimations();
      else svg.pauseAnimations();
    });
    io.observe(svg);
    return () => io.disconnect();
  }, [ref, settled]);
}
