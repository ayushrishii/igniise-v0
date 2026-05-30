"use client";
import { useEffect, useRef } from "react";

/**
 * Canvas-based drawing cursor: smooth, self-fading ink line that trails the pointer.
 * Quadratic-bezier smoothing through point midpoints, age-based alpha + width falloff.
 * Desktop fine-pointer only; disabled under prefers-reduced-motion. DPR-scaled.
 */
export default function DrawingCursorCanvas() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!window.matchMedia("(pointer: fine)").matches) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let w = 0;
    let h = 0;
    const resize = () => {
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const darkMq = window.matchMedia("(prefers-color-scheme: dark)");
    let strokeBase = darkMq.matches ? "rgba(98,139,228," : "rgba(24,32,111,";
    const onTheme = () => {
      strokeBase = darkMq.matches ? "rgba(98,139,228," : "rgba(24,32,111,";
    };
    darkMq.addEventListener("change", onTheme);

    type Pt = { x: number; y: number; t: number };
    const pts: Pt[] = [];
    const LIFE = 360;

    const onMove = (e: PointerEvent) => {
      pts.push({ x: e.clientX, y: e.clientY, t: performance.now() });
      if (pts.length > 80) pts.shift();
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("resize", resize);

    let raf = 0;
    const tick = (now: number) => {
      ctx.clearRect(0, 0, w, h);
      while (pts.length && now - pts[0]!.t > LIFE) pts.shift();

      if (pts.length > 2) {
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        for (let i = 1; i < pts.length - 1; i++) {
          const p = pts[i]!;
          const pn = pts[i + 1]!;
          const pp = pts[i - 1]!;
          const age = (now - p.t) / LIFE;
          const alpha = Math.max(0, 1 - age) * 0.5;
          if (alpha <= 0) continue;
          const midPrev = { x: (pp.x + p.x) / 2, y: (pp.y + p.y) / 2 };
          const midNext = { x: (p.x + pn.x) / 2, y: (p.y + pn.y) / 2 };
          ctx.strokeStyle = strokeBase + alpha.toFixed(3) + ")";
          ctx.lineWidth = 1.5 * (1 - age * 0.55);
          ctx.beginPath();
          ctx.moveTo(midPrev.x, midPrev.y);
          ctx.quadraticCurveTo(p.x, p.y, midNext.x, midNext.y);
          ctx.stroke();
        }
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("resize", resize);
      darkMq.removeEventListener("change", onTheme);
    };
  }, []);

  return (
    <canvas
      ref={ref}
      data-testid="drawing-cursor-canvas"
      aria-hidden="true"
      style={{
        position: "fixed",
        inset: 0,
        width: "100%",
        height: "100%",
        pointerEvents: "none",
        zIndex: 9998,
      }}
    />
  );
}
