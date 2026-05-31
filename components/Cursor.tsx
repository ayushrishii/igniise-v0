"use client";
import { useEffect, useRef } from "react";

const HOVER_SELECTOR =
  'a, button, [role="button"], [data-interactive], input, textarea, [contenteditable], label, select, .intelligence-card';

const MAGNET_RADIUS = 40;
const MAGNET_STRENGTH = 0.35;
const POSITION_DURATION = 0.5;
const POSITION_EASE = "power2.out";

export default function Cursor() {
  const rootRef = useRef<HTMLDivElement>(null);
  const glassRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Touch / no-hover devices: do not mount any logic. CSS also hides the
    // elements via @media (hover: none).
    if (typeof window === "undefined") return;
    if (!window.matchMedia("(hover: hover)").matches) return;

    const root = rootRef.current;
    const glass = glassRef.current;
    if (!root || !glass) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let cleanup = () => {};

    (async () => {
      const { gsap } = await import("gsap");

      // Two parallel position drivers. Ring uses transform (cheaper, works
      // because the ring doesn't need backdrop-filter). Disc uses top/left
      // to stay on the main compositor layer so backdrop-filter samples the
      // page correctly on Chromium browsers (Dia, Arc).
      const quickX = reduced
        ? null
        : gsap.quickTo(root, "x", { duration: POSITION_DURATION, ease: POSITION_EASE });
      const quickY = reduced
        ? null
        : gsap.quickTo(root, "y", { duration: POSITION_DURATION, ease: POSITION_EASE });

      const glassQuickX = reduced
        ? null
        : gsap.quickTo(glass, "left", { duration: POSITION_DURATION, ease: POSITION_EASE });
      const glassQuickY = reduced
        ? null
        : gsap.quickTo(glass, "top", { duration: POSITION_DURATION, ease: POSITION_EASE });

      let firstMove = true;

      const computeMagnet = (px: number, py: number): { x: number; y: number } => {
        if (reduced) return { x: px, y: py };
        const magnetics = document.querySelectorAll<HTMLElement>("[data-magnetic]");
        for (const el of magnetics) {
          const rect = el.getBoundingClientRect();
          const cx = rect.left + rect.width / 2;
          const cy = rect.top + rect.height / 2;
          const dx = cx - px;
          const dy = cy - py;
          const dist = Math.hypot(dx, dy);
          if (dist < MAGNET_RADIUS) {
            return {
              x: px + dx * MAGNET_STRENGTH,
              y: py + dy * MAGNET_STRENGTH,
            };
          }
        }
        return { x: px, y: py };
      };

      const handleMove = (e: PointerEvent) => {
        const { x, y } = computeMagnet(e.clientX, e.clientY);
        if (firstMove) {
          gsap.set(root, { x, y });
          gsap.set(glass, { left: x, top: y });
          root.dataset.ready = "true";
          glass.dataset.ready = "true";
          firstMove = false;
          return;
        }
        if (reduced || !quickX || !quickY || !glassQuickX || !glassQuickY) {
          gsap.set(root, { x, y });
          gsap.set(glass, { left: x, top: y });
        } else {
          quickX(x);
          quickY(y);
          glassQuickX(x);
          glassQuickY(y);
        }
      };

      const handleLeave = () => {
        root.dataset.offscreen = "true";
        glass.dataset.offscreen = "true";
      };

      const handleEnter = () => {
        root.dataset.offscreen = "false";
        glass.dataset.offscreen = "false";
      };

      const handleOver = (e: PointerEvent) => {
        const target = e.target as Element | null;
        if (target?.closest?.(HOVER_SELECTOR)) {
          root.dataset.hovered = "true";
          glass.dataset.hovered = "true";
        }
      };

      const handleOut = (e: PointerEvent) => {
        const target = e.target as Element | null;
        const relatedInteractive =
          e.relatedTarget instanceof Element &&
          e.relatedTarget.closest(HOVER_SELECTOR);
        if (target?.closest?.(HOVER_SELECTOR) && !relatedInteractive) {
          root.dataset.hovered = "false";
          glass.dataset.hovered = "false";
        }
      };

      const handleDown = () => {
        if (reduced) return;
        root.dataset.clicked = "true";
      };

      const handleUp = () => {
        if (reduced) return;
        root.dataset.clicked = "false";
      };

      const handleVisibility = () => {
        if (document.visibilityState === "hidden") {
          root.dataset.offscreen = "true";
          glass.dataset.offscreen = "true";
        }
      };

      window.addEventListener("pointermove", handleMove);
      document.documentElement.addEventListener("pointerleave", handleLeave);
      document.documentElement.addEventListener("pointerenter", handleEnter);
      document.addEventListener("pointerover", handleOver);
      document.addEventListener("pointerout", handleOut);
      window.addEventListener("pointerdown", handleDown);
      window.addEventListener("pointerup", handleUp);
      document.addEventListener("visibilitychange", handleVisibility);

      cleanup = () => {
        window.removeEventListener("pointermove", handleMove);
        document.documentElement.removeEventListener("pointerleave", handleLeave);
        document.documentElement.removeEventListener("pointerenter", handleEnter);
        document.removeEventListener("pointerover", handleOver);
        document.removeEventListener("pointerout", handleOut);
        window.removeEventListener("pointerdown", handleDown);
        window.removeEventListener("pointerup", handleUp);
        document.removeEventListener("visibilitychange", handleVisibility);
      };
    })();

    return () => cleanup();
  }, []);

  return (
    <>
      <div ref={glassRef} className="cursor-glass" aria-hidden="true" />
      <div ref={rootRef} className="cursor-root" aria-hidden="true">
        <div className="cursor-hover-scale">
          <div className="cursor-ring" />
        </div>
      </div>
    </>
  );
}
