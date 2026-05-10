"use client";
import { useEffect, useRef } from "react";
import Logo from "./Logo";

export default function Hero() {
  const ruleRef    = useRef<HTMLDivElement>(null);
  const logoRef    = useRef<HTMLDivElement>(null);
  const taglineRef = useRef<HTMLParagraphElement>(null);
  const descRef    = useRef<HTMLParagraphElement>(null);
  const scrollRef  = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    (async () => {
      const { gsap } = await import("gsap");

      const elements = [
        ruleRef.current,
        logoRef.current,
        taglineRef.current,
        descRef.current,
        scrollRef.current,
      ];

      if (prefersReduced) {
        gsap.set(elements, { opacity: 1, y: 0 });
        gsap.set(ruleRef.current, { width: 64 });
        return;
      }

      const tl = gsap.timeline({ delay: 0.15 });

      tl.fromTo(
        ruleRef.current,
        { width: 0, opacity: 1 },
        { width: 64, duration: 1.2, ease: "power3.out" }
      );

      tl.fromTo(
        [
          logoRef.current,
          taglineRef.current,
          descRef.current,
          scrollRef.current,
        ],
        { opacity: 0, y: 10 },
        {
          opacity: 1,
          y: 0,
          duration: 0.9,
          ease: "power3.out",
          stagger: 0.18,
        },
        "-=1.0"
      );
    })();
  }, []);

  return (
    <section
      className="relative min-h-screen flex flex-col items-center justify-center text-center overflow-hidden bg-surface-0"
    >
      {/* Radial glow — subtle accent tint */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute"
        style={{
          width: "min(80vw, 900px)",
          height: "min(80vw, 900px)",
          background:
            "radial-gradient(ellipse, var(--accent-faint) 0%, transparent 70%)",
          top: "5%",
          left: "50%",
          transform: "translateX(-50%)",
        }}
      />

      {/* Content stack */}
      <div className="relative z-10 flex flex-col items-center gap-7">
        {/* Accent rule */}
        <div
          ref={ruleRef}
          style={{
            width: 0,
            height: "2px",
            background: "var(--accent)",
          }}
          aria-hidden="true"
        />

        {/* Logo */}
        <div ref={logoRef} style={{ opacity: 0 }}>
          <Logo size={200} as="span" />
        </div>

        {/* Tagline */}
        <p
          ref={taglineRef}
          style={{ opacity: 0 }}
          className="font-display font-medium text-[clamp(18px,3vw,28px)] tracking-tight text-accent"
        >
          Not managed. Engineered.
        </p>

        {/* Descriptor */}
        <p
          ref={descRef}
          style={{ opacity: 0 }}
          className="font-sans text-[11px] tracking-[0.18em] uppercase text-text-muted"
        >
          Sovereign Wealth Editorial &amp; Intellectual Property
        </p>
      </div>

      {/* Scroll indicator */}
      <div
        ref={scrollRef}
        style={{ opacity: 0 }}
        className="absolute bottom-12 flex flex-col items-center gap-3"
      >
        <span className="font-sans text-[10px] tracking-[0.2em] uppercase text-text-faint">
          Scroll
        </span>
        <div
          style={{
            width: "1px",
            height: "32px",
            background: "linear-gradient(to bottom, var(--accent), transparent)",
          }}
        />
      </div>
    </section>
  );
}
