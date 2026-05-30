"use client";
import { useEffect, useRef } from "react";

const HOVER_SELECTOR =
  'a, button, [role="button"], [data-interactive], input, textarea, label, select, .intelligence-card';

export default function Cursor() {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    let cleanup = () => {};

    (async () => {
      const { gsap } = await import("gsap");

      const clickEl = root.querySelector<HTMLDivElement>(".cursor-click");

      const quickX = gsap.quickTo(root, "x", { duration: 0.18, ease: "power3" });
      const quickY = gsap.quickTo(root, "y", { duration: 0.18, ease: "power3" });

      let firstMove = true;

      const MAGNET_RADIUS = 40;
      const MAGNET_STRENGTH = 0.35;

      const computeMagnet = (px: number, py: number): { x: number; y: number } => {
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
          root.dataset.ready = "true";
          firstMove = false;
        } else {
          quickX(x);
          quickY(y);
        }
      };

      const handleLeave = () => {
        root.dataset.offscreen = "true";
      };

      const handleEnter = () => {
        root.dataset.offscreen = "false";
      };

      const handleOver = (e: PointerEvent) => {
        const target = e.target as Element | null;
        if (target?.closest?.(HOVER_SELECTOR)) {
          root.dataset.hovered = "true";
        }
      };

      const handleOut = (e: PointerEvent) => {
        const target = e.target as Element | null;
        const relatedInteractive =
          e.relatedTarget instanceof Element &&
          e.relatedTarget.closest(HOVER_SELECTOR);
        if (target?.closest?.(HOVER_SELECTOR) && !relatedInteractive) {
          root.dataset.hovered = "false";
        }
      };

      const handleDown = () => {
        if (!clickEl) return;
        gsap.to(clickEl, { scale: 0.85, duration: 0.12, ease: "power2.out" });
      };

      const handleUp = () => {
        if (!clickEl) return;
        gsap.to(clickEl, { scale: 1, duration: 0.2, ease: "power2.out" });
      };

      window.addEventListener("pointermove", handleMove);
      document.documentElement.addEventListener("pointerleave", handleLeave);
      document.documentElement.addEventListener("pointerenter", handleEnter);
      document.addEventListener("pointerover", handleOver);
      document.addEventListener("pointerout", handleOut);
      window.addEventListener("pointerdown", handleDown);
      window.addEventListener("pointerup", handleUp);

      cleanup = () => {
        window.removeEventListener("pointermove", handleMove);
        document.documentElement.removeEventListener("pointerleave", handleLeave);
        document.documentElement.removeEventListener("pointerenter", handleEnter);
        document.removeEventListener("pointerover", handleOver);
        document.removeEventListener("pointerout", handleOut);
        window.removeEventListener("pointerdown", handleDown);
        window.removeEventListener("pointerup", handleUp);
      };
    })();

    return () => cleanup();
  }, []);

  return (
    <div ref={rootRef} className="cursor-root" aria-hidden="true">
      <div className="cursor-hover-scale">
        <div className="cursor-click">
          <div className="cursor-ring" />
        </div>
      </div>
    </div>
  );
}
