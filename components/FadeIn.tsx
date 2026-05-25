"use client";
import { useEffect, useRef } from "react";

interface FadeInProps {
  children: React.ReactNode;
  delay?: number;
  threshold?: number;
  rise?: number; // optional translateY in px (e.g., 40 to rise from 40px below)
  as?: keyof React.JSX.IntrinsicElements;
  className?: string;
}

export default function FadeIn({
  children,
  delay = 0,
  threshold = 0.85,
  rise = 0,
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
      el.style.transform = "translateY(0)";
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
          {
            clipPath: "inset(0 0 100% 0)",
            opacity: 1,
            y: rise,
          },
          {
            clipPath: "inset(0 0 0% 0)",
            opacity: 1,
            y: 0,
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
  }, [delay, threshold, rise]);

  const style: React.CSSProperties = {
    clipPath: "inset(0 0 100% 0)",
  };
  if (rise) {
    style.transform = `translateY(${rise}px)`;
  }

  const props = {
    ref,
    className,
    style,
    children,
  };

  // @ts-expect-error — dynamic tag with forwarded ref
  return <Tag {...props} />;
}
