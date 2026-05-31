"use client";
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { Shader, Swirl, SimplexNoise, Vignette } from "shaders/react";

const LIGHT = {
  swirl_a: "#18206f",
  swirl_b: "#a8ccff",
  grain:   "#c0d8ff",
  vignette:"#18206f",
};

const DARK = {
  swirl_a: "#020810",
  swirl_b: "#78a8f0",
  grain:   "#7aaae0",
  vignette:"#020810",
};

const GRID_PX    = 56;
const SHIFT_X    = 80;
const SHIFT_Y    = 45;
const LERP_SPEED = 0.05;

// Hero GSAP entrance animation takes ~2.8s. We mount the WebGL canvas only after
// it completes so the shader's 60fps render loop doesn't compete for frame budget.
const SHADER_MOUNT_DELAY = 3000;

// Resolve current theme considering both explicit user choice (data-theme
// on <html>, set by ThemeToggle) and system preference fallback.
function resolveIsDark(): boolean {
  const explicit = document.documentElement.getAttribute("data-theme");
  if (explicit === "dark") return true;
  if (explicit === "light") return false;
  return window.matchMedia("(prefers-color-scheme: dark)").matches;
}

export default function HeroShader() {
  const [isDark, setIsDark]                 = useState(resolveIsDark);
  const [prefersReduced, setPrefersReduced] = useState(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const [isMd, setIsMd]                     = useState(() => window.matchMedia("(min-width: 768px)").matches);
  const [shaderMounted, setShaderMounted]   = useState(false);
  const [shaderVisible, setShaderVisible]   = useState(false);

  const cursorRef       = useRef({ x: 0.5, y: 0.5 });
  const cursorMovedRef  = useRef(false);
  const smoothCursorRef = useRef({ x: 0.5, y: 0.5 });
  const maskReadyRef    = useRef(false);
  const rafRef          = useRef<number>(0);
  const shaderWrapRef   = useRef<HTMLDivElement>(null);
  const enhancedGridRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const update = () => setIsDark(resolveIsDark());
    update();
    // Watch for explicit theme changes (ThemeToggle setting data-theme).
    const html = document.documentElement;
    const observer = new MutationObserver(update);
    observer.observe(html, { attributes: true, attributeFilter: ["data-theme"] });
    // Watch for system preference changes — only takes effect when no explicit
    // data-theme is set, but the resolver handles that.
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    mq.addEventListener("change", update);
    return () => {
      observer.disconnect();
      mq.removeEventListener("change", update);
    };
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

  // Mount the WebGL canvas only after the hero entrance animation finishes
  useEffect(() => {
    const mountId = setTimeout(() => setShaderMounted(true), SHADER_MOUNT_DELAY);
    return () => clearTimeout(mountId);
  }, []);

  // Set opacity=0 before first paint so shader div never flashes in
  useLayoutEffect(() => {
    if (!shaderMounted) return;
    const el = shaderWrapRef.current;
    if (el) el.style.opacity = "0";
  }, [shaderMounted]);

  // One rAF tick after mount triggers the CSS opacity transition (fade-in)
  useEffect(() => {
    if (!shaderMounted) return;
    const el = shaderWrapRef.current;
    if (!el) return;
    const id = requestAnimationFrame(() => {
      el.style.transition = "opacity 1.2s ease";
      el.style.opacity = "1";
      setShaderVisible(true);
    });
    return () => cancelAnimationFrame(id);
  }, [shaderMounted]);

  // Cursor mask enabled 500ms after shader fades in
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
      const c  = cursorRef.current;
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

  const colors = isDark ? DARK : LIGHT;

  const gridBase     = isDark ? "rgba(255,255,255,0.055)" : "rgba(0,0,0,0.055)";
  const gridEnhanced = isDark ? "rgba(255,255,255,0.22)"  : "rgba(0,0,0,0.55)";
  const gridBg = (color: string) =>
    `linear-gradient(${color} 1px, transparent 1px), linear-gradient(90deg, ${color} 1px, transparent 1px)`;

  const wrapperStyle = useMemo<React.CSSProperties>(
    () =>
      isMd
        ? {
            maskImage:       "radial-gradient(ellipse 78% 105% at 84% 50%, black 5%, transparent 72%)",
            WebkitMaskImage: "radial-gradient(ellipse 78% 105% at 84% 50%, black 5%, transparent 72%)",
            willChange:      "transform",
          }
        : { opacity: 0.08, willChange: "transform" },
    [isMd]
  );

  return (
    <div className="absolute inset-0" style={wrapperStyle}>
      {shaderMounted && (
        <div
          ref={shaderWrapRef}
          className="absolute"
          style={{
            inset: `-${SHIFT_Y}px -${SHIFT_X}px`,
            willChange: "transform",
            // opacity managed via DOM (useLayoutEffect + scroll handler, not React state)
          }}
        >
          {/*
           * Half-resolution render: Shader fills a 50%-sized div scaled up 2×.
           * Three.js renders at ¼ the pixel count; bilinear upscale is free on GPU.
           * Saves ~75% GPU fill rate vs. native DPR=2 full canvas.
           */}
          <div
            style={{
              position: "absolute",
              left: 0, top: 0,
              width: "50%", height: "50%",
              transformOrigin: "top left",
              transform: "scale(2)",
            }}
          >
          <Shader className="absolute inset-0">
            <Swirl
              colorA={colors.swirl_a}
              colorB={colors.swirl_b}
              speed={prefersReduced ? 0 : 0.45}
              detail={1.2}
              blend={isDark ? 38 : 44}
              colorSpace="oklch"
            />
            <SimplexNoise
              colorA={colors.grain}
              colorB={colors.swirl_a}
              scale={26}
              speed={prefersReduced ? 0 : 9}
              balance={-15}
              contrast={80}
              blendMode="overlay"
              opacity={0.75}
            />
            <Vignette color={colors.vignette} intensity={0.4} radius={0.85} falloff={0.5} />
          </Shader>
          </div>
        </div>
      )}

      {/* Grids are always present — static CSS, zero GPU cost */}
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
