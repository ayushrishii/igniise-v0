"use client";

import { useEffect, useRef } from "react";

type Direction = "up" | "down" | "flat";

type Indicator = {
  label: string;
  value: string;
  direction: Direction;
};

const INDICATORS: Indicator[] = [
  { label: "GDPNow", value: "2.4%", direction: "up" },
  { label: "Fed Funds", value: "5.25%", direction: "flat" },
  { label: "10Y Yield", value: "4.38%", direction: "up" },
  { label: "2Y/10Y", value: "+0.31%", direction: "up" },
  { label: "CPI YoY", value: "3.2%", direction: "down" },
  { label: "VIX", value: "18.4", direction: "down" },
  { label: "Gold", value: "$2,341", direction: "up" },
  { label: "DXY", value: "104.2", direction: "flat" },
];

const DIRECTION_COLOR: Record<Direction, string> = {
  up: "#22c55e",
  down: "#ef4444",
  flat: "color-mix(in srgb, var(--text-primary) 60%, transparent)",
};

const ARROW: Record<Direction, string> = {
  up: "↑",
  down: "↓",
  flat: "→",
};

function TickerItems({ prefix }: { prefix: string }) {
  return (
    <>
      {INDICATORS.map((ind, i) => (
        <span
          key={`${prefix}-${i}`}
          className="group inline-flex items-baseline gap-2"
          style={{ marginInline: "2rem" }}
        >
          <span
            className="font-sans uppercase transition-colors duration-200 group-hover:text-accent"
            style={{
              fontSize: "11px",
              letterSpacing: "0.08em",
              color: "color-mix(in srgb, var(--text-primary) 50%, transparent)",
            }}
          >
            {ind.label}
          </span>
          <span
            className="font-sans"
            style={{
              fontSize: "13px",
              color: DIRECTION_COLOR[ind.direction],
            }}
          >
            {ind.value} {ARROW[ind.direction]}
          </span>
        </span>
      ))}
      <span
        aria-hidden="true"
        className="font-sans"
        style={{
          marginInline: "2rem",
          fontSize: "13px",
          color: "color-mix(in srgb, var(--text-primary) 25%, transparent)",
        }}
      >
        ·
      </span>
    </>
  );
}

export default function MacroTicker() {
  const trackRef = useRef<HTMLDivElement>(null);
  const tweenRef = useRef<gsap.core.Tween | null>(null);
  const isPausedRef = useRef(false);
  const currentScaleRef = useRef(1);
  const prevYRef = useRef(0);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let cleanup: (() => void) | undefined;

    (async () => {
      const { gsap } = await import("gsap");
      const track = trackRef.current;
      if (!track) return;

      const tween = gsap.to(track, {
        xPercent: -50,
        duration: 30,
        ease: "none",
        repeat: -1,
      });
      tweenRef.current = tween;
      if (isPausedRef.current) tween.pause();

      prevYRef.current = window.scrollY;
      let targetScale = 1;

      const tickerFn = () => {
        if (isPausedRef.current) return;

        const currY = window.scrollY;
        const delta = currY - prevYRef.current;
        prevYRef.current = currY;

        targetScale = 1 + delta * 0.5;
        targetScale = Math.max(-4, Math.min(5, targetScale));

        currentScaleRef.current +=
          (targetScale - currentScaleRef.current) * 0.1;
        tween.timeScale(currentScaleRef.current);
      };

      gsap.ticker.add(tickerFn);

      cleanup = () => {
        gsap.ticker.remove(tickerFn);
        tween.kill();
      };
    })();

    return () => cleanup?.();
  }, []);

  const handleMouseEnter = () => {
    isPausedRef.current = true;
    tweenRef.current?.pause();
  };

  const handleMouseLeave = () => {
    prevYRef.current = window.scrollY;
    isPausedRef.current = false;
    tweenRef.current?.resume();
  };

  return (
    <div
      className="w-full overflow-hidden flex items-center border-t border-b"
      aria-label="Live market signals"
      style={{
        height: "64px",
        borderColor: "var(--surface-2)",
        background: "var(--surface-1)",
      }}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      {/* Fixed label — desktop only; background covers scrolling track that transforms underneath */}
      <div
        className="hidden md:flex flex-none items-center h-full border-r px-6 relative z-10"
        style={{ width: "140px", borderColor: "var(--surface-2)", background: "var(--surface-1)" }}
      >
        <span
          className="font-sans uppercase"
          style={{
            fontSize: "11px",
            letterSpacing: "0.12em",
            color: "color-mix(in srgb, var(--text-primary) 45%, transparent)",
          }}
        >
          Live Signal
        </span>
      </div>

      {/* Scrolling track — duplicated for seamless loop */}
      <div
        ref={trackRef}
        aria-hidden="true"
        className="flex items-center whitespace-nowrap"
        style={{ willChange: "transform" }}
      >
        <TickerItems prefix="a" />
        <TickerItems prefix="b" />
      </div>
    </div>
  );
}
