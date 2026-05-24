"use client";
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { Shader, SimplexNoise, MultiPointGradient, Vignette } from "shaders/react";

// Tonal blues — structured so the mesh has readable direction (dark lower-left → light upper-right)
const LIGHT = {
  a: "#5888c8",  // upper-right: medium-light blue
  b: "#2a50a0",  // right-middle: medium blue
  c: "#1e3d88",  // lower-right: medium-dark navy-blue
  d: "#162060",  // lower-left: deep navy
  e: "#3a68b0",  // upper-left: medium blue
  ribbon: "#7aacdc",  // screen-blend ribbon: lighter blue streaks
};

const DARK = {
  a: "#2a5898",
  b: "#1a3880",
  c: "#102860",
  d: "#060e28",
  e: "#182848",
  ribbon: "#3a68a8",
};

// Structured 2-column lattice → creates readable mesh transitions
//   e ——————— a          (top row)
//         b              (mid right, off-screen for edge fade)
//   d ——————— c          (bottom row)
const BASE = {
  a: { x: 0.96, y: 0.08 },
  b: { x: 1.06, y: 0.50 },
  c: { x: 0.90, y: 0.88 },
  d: { x: 0.62, y: 0.72 },
  e: { x: 0.66, y: 0.16 },
};

// Different influence per point → organic, not uniform sliding
const INFLUENCE = { a: 0.18, b: 0.28, c: 0.14, d: 0.10, e: 0.22 };
const LERP_SPEED = 0.07;
const GRID_PX = 56; // grid cell size

// Autonomous drift — each point orbits its base position on independent sine paths
const PERIODS = { a: 11, b: 8, c: 14, d: 17, e: 10 } as const;
const PHASES  = { a: 0, b: 2.1, c: 4.7, d: 1.3, e: 3.5 } as const;
const DRIFT   = 0.13;

function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t;
}

export default function HeroShader() {
  const [isDark, setIsDark]                 = useState(() => window.matchMedia("(prefers-color-scheme: dark)").matches);
  const [prefersReduced, setPrefersReduced] = useState(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const [isMd, setIsMd]                     = useState(() => window.matchMedia("(min-width: 768px)").matches);
  const [positions, setPositions]           = useState(BASE);

  // Animation state in refs — no React re-renders per tick
  const cursorRef      = useRef({ x: 0.82, y: 0.45 });
  const cursorMovedRef = useRef(false);
  const positionsRef   = useRef({ ...BASE });
  const rafRef         = useRef<number>(0);
  const lastFlushRef   = useRef(0);

  // Grid DOM refs — managed entirely outside React's reconciler
  const baseGridRef     = useRef<HTMLDivElement>(null);
  const enhancedGridRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const update = () => setIsDark(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const handler = (e: MediaQueryListEvent) => setPrefersReduced(e.matches);
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, []);

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 768px)");
    const handler = (e: MediaQueryListEvent) => setIsMd(e.matches);
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, []);

  // Cursor — ref only, never touches React state
  useEffect(() => {
    const handle = (e: MouseEvent) => {
      cursorRef.current = { x: e.clientX / window.innerWidth, y: e.clientY / window.innerHeight };
      cursorMovedRef.current = true;
    };
    window.addEventListener("mousemove", handle, { passive: true });
    return () => window.removeEventListener("mousemove", handle);
  }, []);

  // Initialize enhanced grid mask to off-screen so it starts hidden.
  // maskImage is NEVER in the React style prop — only set via DOM here and in the rAF loop
  // so React re-renders cannot clobber it.
  useLayoutEffect(() => {
    const offscreen = "radial-gradient(circle 0px at -200% -200%, black, transparent)";
    if (enhancedGridRef.current) {
      enhancedGridRef.current.style.maskImage = offscreen;
      enhancedGridRef.current.style.setProperty("-webkit-mask-image", offscreen);
    }
  }, []);

  useEffect(() => {
    if (prefersReduced) return;

    const tick = (now: number) => {
      const c   = cursorRef.current;
      const cur = positionsRef.current;

      // Lerp each gradient point toward: base + autonomous drift + cursor nudge
      const t = now / 1000;
      const orb = (k: keyof typeof BASE) => ({
        x: Math.sin((t / PERIODS[k]) * Math.PI * 2 + PHASES[k]) * DRIFT,
        y: Math.cos((t / PERIODS[k]) * Math.PI * 2 * 1.3 + PHASES[k]) * DRIFT,
      });
      positionsRef.current = {
        a: { x: lerp(cur.a.x, BASE.a.x + orb("a").x + (c.x - 0.5) * INFLUENCE.a, LERP_SPEED), y: lerp(cur.a.y, BASE.a.y + orb("a").y + (c.y - 0.5) * INFLUENCE.a, LERP_SPEED) },
        b: { x: lerp(cur.b.x, BASE.b.x + orb("b").x + (c.x - 0.5) * INFLUENCE.b, LERP_SPEED), y: lerp(cur.b.y, BASE.b.y + orb("b").y + (c.y - 0.5) * INFLUENCE.b, LERP_SPEED) },
        c: { x: lerp(cur.c.x, BASE.c.x + orb("c").x + (c.x - 0.5) * INFLUENCE.c, LERP_SPEED), y: lerp(cur.c.y, BASE.c.y + orb("c").y + (c.y - 0.5) * INFLUENCE.c, LERP_SPEED) },
        d: { x: lerp(cur.d.x, BASE.d.x + orb("d").x + (c.x - 0.5) * INFLUENCE.d, LERP_SPEED), y: lerp(cur.d.y, BASE.d.y + orb("d").y + (c.y - 0.5) * INFLUENCE.d, LERP_SPEED) },
        e: { x: lerp(cur.e.x, BASE.e.x + orb("e").x + (c.x - 0.5) * INFLUENCE.e, LERP_SPEED), y: lerp(cur.e.y, BASE.e.y + orb("e").y + (c.y - 0.5) * INFLUENCE.e, LERP_SPEED) },
      };

      // Flush to React state at max 12fps — prevents 60fps re-renders fighting GSAP/Lenis
      if (now - lastFlushRef.current >= 83) {
        lastFlushRef.current = now;
        setPositions({ ...positionsRef.current });
      }

      // Grid drift — direct DOM, zero React cost
      const drift = (now / 1000) * 1.5;
      const pos   = `${(drift % GRID_PX).toFixed(1)}px ${(drift % GRID_PX).toFixed(1)}px`;
      if (baseGridRef.current)     baseGridRef.current.style.backgroundPosition = pos;
      if (enhancedGridRef.current) enhancedGridRef.current.style.backgroundPosition = pos;

      // Cursor-proximity grid reveal — pure DOM, no React
      if (enhancedGridRef.current && cursorMovedRef.current) {
        const cx   = `${(c.x * 100).toFixed(1)}%`;
        const cy   = `${(c.y * 100).toFixed(1)}%`;
        const mask = `radial-gradient(circle 180px at ${cx} ${cy}, black 0%, transparent 100%)`;
        enhancedGridRef.current.style.maskImage = mask;
        enhancedGridRef.current.style.setProperty("-webkit-mask-image", mask);
      }

      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafRef.current);
  }, [prefersReduced]);

  const colors = isDark ? DARK : LIGHT;

  // Grid colors: black on light, white on dark
  const gridBase     = isDark ? "rgba(255,255,255,0.055)" : "rgba(0,0,0,0.055)";
  const gridEnhanced = isDark ? "rgba(255,255,255,0.22)"  : "rgba(0,0,0,0.22)";
  const gridBg = (color: string) =>
    `linear-gradient(${color} 1px, transparent 1px), linear-gradient(90deg, ${color} 1px, transparent 1px)`;

  // Outer mask: radial oval — organic shape, no hard vertical line
  const wrapperStyle = useMemo<React.CSSProperties>(
    () =>
      isMd
        ? {
            maskImage:
              "radial-gradient(ellipse 72% 95% at 82% 50%, black 15%, rgba(0,0,0,0.55) 45%, transparent 75%)",
            WebkitMaskImage:
              "radial-gradient(ellipse 72% 95% at 82% 50%, black 15%, rgba(0,0,0,0.55) 45%, transparent 75%)",
          }
        : { opacity: 0.08 },
    [isMd]
  );

  return (
    <div className="absolute inset-0" style={wrapperStyle}>
      <Shader className="absolute inset-0">
        {/* Mesh gradient — 5 points in a 2-column lattice */}
        <MultiPointGradient
          colorA={colors.a} positionA={positions.a}
          colorB={colors.b} positionB={positions.b}
          colorC={colors.c} positionC={positions.c}
          colorD={colors.d} positionD={positions.d}
          colorE={colors.e} positionE={positions.e}
          smoothness={5}
        />
        {/* Grain noise — high frequency simplex mimics photographic grain */}
        <SimplexNoise
          colorA={colors.ribbon}
          colorB="#000000"
          scale={22}
          speed={prefersReduced ? 0 : 6}
          balance={-35}
          contrast={55}
          blendMode="screen"
          opacity={0.28}
        />
        <Vignette color="#000000" intensity={0.45} radius={0.6} falloff={0.4} />
      </Shader>

      {/* Base gridlines: always visible, slow diagonal drift, pure CSS */}
      <div
        ref={baseGridRef}
        className="absolute inset-0 pointer-events-none"
        style={{
          backgroundImage: gridBg(gridBase),
          backgroundSize: `${GRID_PX}px ${GRID_PX}px`,
        }}
      />

      {/* Enhanced gridlines: higher opacity, revealed only within cursor proximity.
          maskImage is DOM-managed only — NOT in this style prop — so React
          re-renders cannot reset it. backgroundPosition is also DOM-managed. */}
      <div
        ref={enhancedGridRef}
        className="absolute inset-0 pointer-events-none"
        style={{
          backgroundImage: gridBg(gridEnhanced),
          backgroundSize: `${GRID_PX}px ${GRID_PX}px`,
        }}
      />
    </div>
  );
}
