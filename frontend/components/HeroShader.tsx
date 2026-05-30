"use client";
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import ShaderField from "./ShaderField";

const GRID_PX = 56;
const SHIFT_X = 80;
const SHIFT_Y = 45;
const LERP_SPEED = 0.05;

// Mount the WebGL canvas a beat after entrance so the render loop doesn't
// compete with the hero's GSAP timeline for frame budget.
const SHADER_MOUNT_DELAY = 1200;

export default function HeroShader() {
  const [isDark, setIsDark] = useState(() => window.matchMedia("(prefers-color-scheme: dark)").matches);
  const [prefersReduced, setPrefersReduced] = useState(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const [isMd, setIsMd] = useState(() => window.matchMedia("(min-width: 768px)").matches);
  const [shaderMounted, setShaderMounted] = useState(false);
  const [shaderVisible, setShaderVisible] = useState(false);

  const cursorRef = useRef({ x: 0.5, y: 0.5 });
  const cursorMovedRef = useRef(false);
  const smoothCursorRef = useRef({ x: 0.5, y: 0.5 });
  const maskReadyRef = useRef(false);
  const rafRef = useRef<number>(0);
  const shaderWrapRef = useRef<HTMLDivElement>(null);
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

  useEffect(() => {
    const handle = (e: MouseEvent) => {
      cursorRef.current = { x: e.clientX / window.innerWidth, y: e.clientY / window.innerHeight };
      cursorMovedRef.current = true;
    };
    window.addEventListener("mousemove", handle, { passive: true });
    return () => window.removeEventListener("mousemove", handle);
  }, []);

  useEffect(() => {
    const mountId = setTimeout(() => setShaderMounted(true), SHADER_MOUNT_DELAY);
    return () => clearTimeout(mountId);
  }, []);

  useLayoutEffect(() => {
    if (!shaderMounted) return;
    const el = shaderWrapRef.current;
    if (el) el.style.opacity = "0";
  }, [shaderMounted]);

  useEffect(() => {
    if (!shaderMounted) return;
    const el = shaderWrapRef.current;
    if (!el) return;
    const id = requestAnimationFrame(() => {
      el.style.transition = "opacity 1.4s ease";
      el.style.opacity = "1";
      setShaderVisible(true);
    });
    return () => cancelAnimationFrame(id);
  }, [shaderMounted]);

  useEffect(() => {
    if (!shaderVisible) return;
    const id = setTimeout(() => { maskReadyRef.current = true; }, 500);
    return () => clearTimeout(id);
  }, [shaderVisible]);

  useLayoutEffect(() => {
    const offscreen = "radial-gradient(circle 0px at -200% -200%, black, transparent)";
    if (enhancedGridRef.current) {
      enhancedGridRef.current.style.maskImage = offscreen;
      enhancedGridRef.current.style.setProperty("-webkit-mask-image", offscreen);
    }
  }, []);

  useEffect(() => {
    if (prefersReduced) return;

    const tick = () => {
      const c = cursorRef.current;
      const sc = smoothCursorRef.current;
      smoothCursorRef.current = {
        x: sc.x + (c.x - sc.x) * LERP_SPEED,
        y: sc.y + (c.y - sc.y) * LERP_SPEED,
      };
      if (shaderWrapRef.current) {
        const dx = (smoothCursorRef.current.x - 0.5) * SHIFT_X;
        const dy = (smoothCursorRef.current.y - 0.5) * SHIFT_Y;
        shaderWrapRef.current.style.transform = `translate(${dx.toFixed(2)}px, ${dy.toFixed(2)}px)`;
      }
      if (maskReadyRef.current && enhancedGridRef.current && cursorMovedRef.current) {
        const mask = `radial-gradient(circle 180px at ${(c.x * 100).toFixed(1)}% ${(c.y * 100).toFixed(1)}%, black 0%, transparent 100%)`;
        enhancedGridRef.current.style.maskImage = mask;
        enhancedGridRef.current.style.setProperty("-webkit-mask-image", mask);
      }
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafRef.current);
  }, [prefersReduced]);

  const gridBase = isDark ? "rgba(255,255,255,0.055)" : "rgba(0,0,0,0.055)";
  const gridEnhanced = isDark ? "rgba(255,255,255,0.22)" : "rgba(0,0,0,0.55)";
  const gridBg = (color: string) =>
    `linear-gradient(${color} 1px, transparent 1px), linear-gradient(90deg, ${color} 1px, transparent 1px)`;

  const wrapperStyle = useMemo<React.CSSProperties>(
    () =>
      isMd
        ? {
            maskImage: "radial-gradient(ellipse 80% 108% at 82% 50%, black 6%, transparent 74%)",
            WebkitMaskImage: "radial-gradient(ellipse 80% 108% at 82% 50%, black 6%, transparent 74%)",
            willChange: "transform",
          }
        : { opacity: 0.12, willChange: "transform" },
    [isMd]
  );

  return (
    <div className="absolute inset-0" style={wrapperStyle}>
      {shaderMounted && (
        <div
          ref={shaderWrapRef}
          className="absolute"
          style={{ inset: `-${SHIFT_Y}px -${SHIFT_X}px`, willChange: "transform" }}
        >
          <ShaderField isDark={isDark} reduced={prefersReduced} className="absolute inset-0" />
        </div>
      )}

      {/* Static CSS grids — zero GPU cost; enhanced grid reveals near the cursor */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{ backgroundImage: gridBg(gridBase), backgroundSize: `${GRID_PX}px ${GRID_PX}px` }}
      />
      <div
        ref={enhancedGridRef}
        className="absolute inset-0 pointer-events-none"
        style={{ backgroundImage: gridBg(gridEnhanced), backgroundSize: `${GRID_PX}px ${GRID_PX}px` }}
      />
    </div>
  );
}
