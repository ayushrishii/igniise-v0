"use client";
import { useEffect, useState } from "react";

/** A thin gold meridian at the top of the viewport that fills with reading progress. */
export default function ReadingProgress({ targetId = "article-body" }: { targetId?: string }) {
  const [p, setP] = useState(0);

  useEffect(() => {
    const onScroll = () => {
      const el = document.getElementById(targetId);
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const total = el.offsetHeight - window.innerHeight;
      const scrolled = Math.min(Math.max(-rect.top, 0), Math.max(total, 1));
      setP(total > 0 ? scrolled / total : 0);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [targetId]);

  return (
    <div data-testid="reading-progress" className="fixed top-0 left-0 right-0 z-[60] h-[2px] pointer-events-none" aria-hidden="true">
      <div
        className="h-full origin-left"
        style={{
          background: "linear-gradient(90deg, var(--accent), var(--accent-secondary))",
          transform: `scaleX(${p})`,
          transition: "transform 0.1s linear",
        }}
      />
    </div>
  );
}
