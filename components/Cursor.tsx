"use client";
import { useEffect, useRef } from "react";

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
          // Snap to first position with no smoothing so the ring appears at
          // the actual pointer, not lerping in from (0, 0).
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

      window.addEventListener("pointermove", handleMove);
      document.documentElement.addEventListener("pointerleave", handleLeave);
      document.documentElement.addEventListener("pointerenter", handleEnter);

      cleanup = () => {
        window.removeEventListener("pointermove", handleMove);
        document.documentElement.removeEventListener("pointerleave", handleLeave);
        document.documentElement.removeEventListener("pointerenter", handleEnter);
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
