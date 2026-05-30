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

      const quickX = gsap.quickTo(root, "x", { duration: 0.18, ease: "power3" });
      const quickY = gsap.quickTo(root, "y", { duration: 0.18, ease: "power3" });

      let firstMove = true;

      const handleMove = (e: PointerEvent) => {
        if (firstMove) {
          gsap.set(root, { x: e.clientX, y: e.clientY });
          root.dataset.ready = "true";
          firstMove = false;
        } else {
          quickX(e.clientX);
          quickY(e.clientY);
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
        // relatedTarget is where the pointer is going. If it's still inside an
        // interactive element, stay hovered.
        const relatedInteractive =
          e.relatedTarget instanceof Element &&
          e.relatedTarget.closest(HOVER_SELECTOR);
        if (target?.closest?.(HOVER_SELECTOR) && !relatedInteractive) {
          root.dataset.hovered = "false";
        }
      };

      window.addEventListener("pointermove", handleMove);
      document.documentElement.addEventListener("pointerleave", handleLeave);
      document.documentElement.addEventListener("pointerenter", handleEnter);
      document.addEventListener("pointerover", handleOver);
      document.addEventListener("pointerout", handleOut);

      cleanup = () => {
        window.removeEventListener("pointermove", handleMove);
        document.documentElement.removeEventListener("pointerleave", handleLeave);
        document.documentElement.removeEventListener("pointerenter", handleEnter);
        document.removeEventListener("pointerover", handleOver);
        document.removeEventListener("pointerout", handleOut);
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
