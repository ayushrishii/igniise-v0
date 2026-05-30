"use client";
import { useEffect, useRef } from "react";

interface HorizonDividerProps {
  triggerSelector: string; // CSS selector for the hero section
}

export default function HorizonDivider({ triggerSelector }: HorizonDividerProps) {
  const lineRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = lineRef.current;
    if (!el) return;

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const isTouch = window.matchMedia("(hover: none)").matches;

    // Reduced motion: line is already at full width via static style. No JS.
    if (prefersReduced) {
      el.style.transform = "scaleX(1)";
      return;
    }

    // Touch: one-shot draw via IntersectionObserver (avoids scrub jitter on mobile).
    if (isTouch) {
      const trigger = document.querySelector(triggerSelector) as HTMLElement | null;
      if (!trigger) return;

      const io = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting) {
              el.style.transition = "transform 800ms var(--ease-igniise)";
              el.style.transform = "scaleX(1)";
              io.disconnect();
              return;
            }
          }
        },
        { rootMargin: "-50% 0px 0px 0px" } // fires when trigger bottom passes viewport midpoint
      );
      io.observe(trigger);
      return () => io.disconnect();
    }

    // Desktop: GSAP ScrollTrigger scrub
    let cleanup: (() => void) | undefined;
    (async () => {
      const { gsap } = await import("gsap");
      const { ScrollTrigger } = await import("gsap/ScrollTrigger");
      gsap.registerPlugin(ScrollTrigger);

      const tween = gsap.fromTo(
        el,
        { scaleX: 0 },
        {
          scaleX: 1,
          ease: "none",
          scrollTrigger: {
            trigger: triggerSelector,
            start: "bottom 75%",
            end: "bottom 50%",
            scrub: 0.5,
          },
        }
      );

      cleanup = () => {
        tween.scrollTrigger?.kill();
        tween.kill();
      };
    })();

    return () => cleanup?.();
  }, [triggerSelector]);

  return (
    <div
      ref={lineRef}
      aria-hidden="true"
      className="absolute bottom-0 left-0 w-full pointer-events-none"
      style={{
        height: "1px",
        background: "var(--accent)",
        transform: "scaleX(0)",
        transformOrigin: "center",
        zIndex: 20,
      }}
    />
  );
}
