"use client";
import { useEffect, useRef } from "react";

const HOVER_SELECTOR =
  'a, button, [role="button"], [data-interactive], input, textarea, [contenteditable], label, select, .intelligence-card';

const MAGNET_RADIUS = 40;
const MAGNET_STRENGTH = 0.35;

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

      const clickEl = root.querySelector<HTMLDivElement>(".cursor-click");

      // Position drivers. Two pairs — one for the ring stack, one for the
      // glass disc. They take the same input every frame and stay in sync.
      // Glass MUST be a top-level sibling of cursor-root (not a descendant)
      // so its backdrop-filter samples the actual page, not the cursor's
      // own transparent transformed ancestors (which create backdrop roots).
      const quickX = reduced
        ? null
        : gsap.quickTo(root, "x", { duration: 0.32, ease: "power2.out" });
      const quickY = reduced
        ? null
        : gsap.quickTo(root, "y", { duration: 0.32, ease: "power2.out" });

      const glassQuickX = reduced
        ? null
        : gsap.quickTo(glass, "x", { duration: 0.32, ease: "power2.out" });
      const glassQuickY = reduced
        ? null
        : gsap.quickTo(glass, "y", { duration: 0.32, ease: "power2.out" });

      let firstMove = true;
      let hoverState = false;
      let clickState = false;

      const applyGlassScale = () => {
        if (reduced) return;
        const scale = (hoverState ? 1.5 : 1) * (clickState ? 0.85 : 1);
        gsap.to(glass, {
          scale,
          duration: hoverState !== clickState ? 0.28 : 0.18,
          ease: "power2.out",
          overwrite: "auto",
        });
      };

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
          gsap.set(glass, { x, y });
          root.dataset.ready = "true";
          glass.dataset.ready = "true";
          firstMove = false;
          return;
        }
        if (reduced || !quickX || !quickY || !glassQuickX || !glassQuickY) {
          gsap.set(root, { x, y });
          gsap.set(glass, { x, y });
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
          hoverState = true;
          applyGlassScale();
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
          hoverState = false;
          applyGlassScale();
        }
      };

      const handleDown = () => {
        if (!clickEl || reduced) return;
        gsap.to(clickEl, { scale: 0.85, duration: 0.12, ease: "power2.out" });
        clickState = true;
        applyGlassScale();
      };

      const handleUp = () => {
        if (!clickEl || reduced) return;
        gsap.to(clickEl, { scale: 1, duration: 0.2, ease: "power2.out" });
        clickState = false;
        applyGlassScale();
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
          <div className="cursor-click">
            <div className="cursor-ring" />
          </div>
        </div>
      </div>
    </>
  );
}
