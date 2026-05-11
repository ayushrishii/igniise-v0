"use client";
import { useEffect, useRef } from "react";

interface FadeInProps {
  children: React.ReactNode;
  delay?: number;
  threshold?: number;
  as?: keyof React.JSX.IntrinsicElements;
  className?: string;
}

export default function FadeIn({
  children,
  delay = 0,
  threshold = 0.85,
  as: Tag = "div",
  className = "",
}: FadeInProps) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      el.style.clipPath = "inset(0 0 0% 0)";
      el.style.opacity = "1";
      return;
    }

    let revert: (() => void) | undefined;

    (async () => {
      const { gsap } = await import("gsap");
      const { ScrollTrigger } = await import("gsap/ScrollTrigger");
      gsap.registerPlugin(ScrollTrigger);

      const ctx = gsap.context(() => {
        gsap.fromTo(
          el,
          { clipPath: "inset(0 0 100% 0)", opacity: 1 },
          {
            clipPath: "inset(0 0 0% 0)",
            opacity: 1,
            duration: 0.7,
            delay,
            ease: "power3.out",
            scrollTrigger: {
              trigger: el,
              start: `top ${threshold * 100}%`,
              once: true,
            },
          }
        );
      });
      revert = () => ctx.revert();
    })();

    return () => revert?.();
  }, [delay, threshold]);

  // @ts-expect-error — dynamic tag with forwarded ref
  return <Tag ref={ref} className={className} style={{ clipPath: "inset(0 0 100% 0)" }}>{children}</Tag>;
}
