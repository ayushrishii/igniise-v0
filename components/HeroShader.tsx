"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { Shader, SimplexNoise, MultiPointGradient, CursorRipples, Vignette } from "shaders/react";

const LIGHT = {
  surface0: "#fcfffc",
  noiseB:   "#1a3a6e",
  a: "#18206f",
  b: "#628be4",
  c: "#7ec8e3",
  d: "#a8c4f0",
};

const DARK = {
  surface0: "#041007",
  noiseB:   "#0d1f3c",
  a: "#0f1854",
  b: "#4a72cc",
  c: "#3a8fa8",
  d: "#6a9fd8",
};

const BASE = {
  a: { x: 0.72, y: 0.18 },
  b: { x: 0.95, y: 0.45 },
  c: { x: 0.85, y: 0.82 },
  d: { x: 0.65, y: 0.60 },
};

const PERIODS = { a: 18, b: 22, c: 26, d: 30 } as const;
const PHASES  = { a: 0, b: 2.1, c: 4.7, d: 1.3 } as const;
const DRIFT   = 0.12;

export default function HeroShader() {
  const [isDark, setIsDark]                 = useState(() => window.matchMedia("(prefers-color-scheme: dark)").matches);
  const [surface0, setSurface0]             = useState(() => {
    const s0 = getComputedStyle(document.documentElement).getPropertyValue("--surface-0").trim();
    return s0 || LIGHT.surface0;
  });
  const [prefersReduced, setPrefersReduced] = useState(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const [isMd, setIsMd]                     = useState(() => window.matchMedia("(min-width: 768px)").matches);
  const [positions, setPositions]           = useState(BASE);
  const rafRef                              = useRef<number>(0);

  // Dark mode + CSS var resolution
  useEffect(() => {
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const update = () => {
      setIsDark(mq.matches);
      const s0 = getComputedStyle(document.documentElement)
        .getPropertyValue("--surface-0")
        .trim();
      setSurface0(s0 || (mq.matches ? DARK.surface0 : LIGHT.surface0));
    };
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  // Reduced motion
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const handler = (e: MediaQueryListEvent) => setPrefersReduced(e.matches);
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, []);

  // Viewport breakpoint tracking (for mobile vs desktop mask behaviour)
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 768px)");
    const handler = (e: MediaQueryListEvent) => setIsMd(e.matches);
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, []);

  useEffect(() => {
    if (prefersReduced) return;

    const tick = () => {
      const t = performance.now() / 1000;
      setPositions({
        a: {
          x: BASE.a.x + Math.sin((t / PERIODS.a) * Math.PI * 2 + PHASES.a) * DRIFT,
          y: BASE.a.y + Math.cos((t / PERIODS.a) * Math.PI * 2 * 1.3 + PHASES.a) * DRIFT,
        },
        b: {
          x: BASE.b.x + Math.sin((t / PERIODS.b) * Math.PI * 2 + PHASES.b) * DRIFT,
          y: BASE.b.y + Math.cos((t / PERIODS.b) * Math.PI * 2 * 1.3 + PHASES.b) * DRIFT,
        },
        c: {
          x: BASE.c.x + Math.sin((t / PERIODS.c) * Math.PI * 2 + PHASES.c) * DRIFT,
          y: BASE.c.y + Math.cos((t / PERIODS.c) * Math.PI * 2 * 1.3 + PHASES.c) * DRIFT,
        },
        d: {
          x: BASE.d.x + Math.sin((t / PERIODS.d) * Math.PI * 2 + PHASES.d) * DRIFT,
          y: BASE.d.y + Math.cos((t / PERIODS.d) * Math.PI * 2 * 1.3 + PHASES.d) * DRIFT,
        },
      });
      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafRef.current);
  }, [prefersReduced]);

  const colors = isDark ? DARK : LIGHT;

  const wrapperStyle = useMemo<React.CSSProperties>(
    () =>
      isMd
        ? {
            maskImage: "linear-gradient(to right, transparent 0%, transparent 42%, black 68%)",
            WebkitMaskImage: "linear-gradient(to right, transparent 0%, transparent 42%, black 68%)",
          }
        : { opacity: 0.08 },
    [isMd]
  );

  return (
    <div className="absolute inset-0 -z-10" style={wrapperStyle}>
      <Shader className="absolute inset-0">
        <SimplexNoise
          colorA={surface0}
          colorB={colors.noiseB}
          scale={2.5}
          speed={prefersReduced ? 0 : 0.4}
          balance={-15}
          contrast={8}
        />
        <MultiPointGradient
          colorA={colors.a}
          positionA={positions.a}
          colorB={colors.b}
          positionB={positions.b}
          colorC={colors.c}
          positionC={positions.c}
          colorD={colors.d}
          positionD={positions.d}
          smoothness={2.5}
          blendMode="screen"
          opacity={0.72}
        />
        <CursorRipples
          intensity={prefersReduced ? 0 : 4}
          decay={6}
          radius={0.35}
          chromaticSplit={0.5}
        />
        <Vignette
          color={isDark ? DARK.surface0 : "#000000"}
          intensity={0.45}
          radius={0.6}
          falloff={0.4}
        />
      </Shader>
    </div>
  );
}
