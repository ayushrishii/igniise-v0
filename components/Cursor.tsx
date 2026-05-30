"use client";
import { useEffect, useRef } from "react";

export default function Cursor() {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const handleMove = (e: PointerEvent) => {
      root.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0)`;
    };

    window.addEventListener("pointermove", handleMove);
    return () => window.removeEventListener("pointermove", handleMove);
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
