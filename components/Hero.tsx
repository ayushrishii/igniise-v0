"use client";
import { useEffect, useRef } from "react";
import Link from "next/link";

export default function Hero() {
  const eyebrowRef = useRef<HTMLParagraphElement>(null);
  const line1Ref   = useRef<HTMLDivElement>(null);
  const line2Ref   = useRef<HTMLDivElement>(null);
  const ruleRef    = useRef<HTMLDivElement>(null);
  const descRef    = useRef<HTMLParagraphElement>(null);
  const ctasRef    = useRef<HTMLDivElement>(null);
  const scrollRef  = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    (async () => {
      const { gsap } = await import("gsap");

      const all = [
        eyebrowRef.current,
        line1Ref.current,
        line2Ref.current,
        ruleRef.current,
        descRef.current,
        ctasRef.current,
        scrollRef.current,
      ];

      if (prefersReduced) {
        gsap.set(all, { opacity: 1, clipPath: "none" });
        gsap.set(ruleRef.current, { width: 48 });
        return;
      }

      const tl = gsap.timeline({ delay: 0.1 });

      // Eyebrow wipes in from left
      tl.fromTo(
        eyebrowRef.current,
        { clipPath: "inset(0 100% 0 0)", opacity: 1 },
        { clipPath: "inset(0 0% 0 0)", duration: 0.7, ease: "power3.out" }
      );

      // Line 1 — slides up from within overflow-hidden container
      tl.fromTo(
        line1Ref.current,
        { y: "110%", opacity: 1 },
        { y: "0%", duration: 0.8, ease: "power3.out" },
        "-=0.4"
      );

      // Line 2 — Ledger italic, 120ms after line 1
      tl.fromTo(
        line2Ref.current,
        { y: "110%", opacity: 1 },
        { y: "0%", duration: 0.8, ease: "power3.out" },
        "-=0.65"
      );

      // Rule grows from 0 to 48px
      tl.fromTo(
        ruleRef.current,
        { width: 0, opacity: 1 },
        { width: 48, duration: 0.9, ease: "power3.out" },
        "-=0.5"
      );

      // Descriptor + CTAs + scroll fade in
      tl.fromTo(
        [descRef.current, ctasRef.current, scrollRef.current],
        { opacity: 0, y: 8 },
        { opacity: 1, y: 0, duration: 0.7, ease: "power3.out", stagger: 0.1 },
        "-=0.4"
      );
    })();
  }, []);

  return (
    <section
      className="relative min-h-screen flex flex-col justify-center overflow-hidden bg-surface-0"
      style={{ padding: "0 clamp(48px, 8vw, 120px)" }}
    >
      {/* Secondary blue radial — bottom right, very subtle */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 right-0"
        style={{
          width: "min(60vw, 700px)",
          height: "min(60vw, 700px)",
          background:
            "radial-gradient(ellipse at bottom right, rgba(98,139,228,0.06) 0%, transparent 70%)",
        }}
      />

      {/* Content */}
      <div className="relative z-10 flex flex-col items-start gap-7 max-w-[820px]">
        {/* Eyebrow */}
        <p
          ref={eyebrowRef}
          className="font-sans text-[10px] uppercase tracking-[0.25em]"
          style={{ color: "var(--accent-secondary)", clipPath: "inset(0 100% 0 0)" }}
        >
          igniise · Sovereign Wealth Editorial
        </p>

        {/* Headline */}
        <div className="flex flex-col gap-1 w-full">
          {/* Line 1 — Space Grotesk 300 */}
          <div className="overflow-hidden">
            <div ref={line1Ref}>
              <h1 className="font-display font-light text-[clamp(40px,6vw,80px)] leading-[1.05] tracking-tight text-text-primary">
                Most wealth is managed.
              </h1>
            </div>
          </div>

          {/* Line 2 — Ledger italic */}
          <div className="overflow-hidden">
            <div ref={line2Ref}>
              <p className="font-serif italic text-[clamp(36px,5.5vw,72px)] leading-[1.1] text-text-secondary">
                The kind that lasts is engineered.
              </p>
            </div>
          </div>
        </div>

        {/* Rule */}
        <div
          ref={ruleRef}
          aria-hidden="true"
          style={{ width: 0, height: "1px", background: "var(--accent)" }}
        />

        {/* Descriptor */}
        <p
          ref={descRef}
          className="font-sans text-[12px] tracking-[0.15em] uppercase text-text-muted"
          style={{ opacity: 0 }}
        >
          Sovereign Wealth Editorial &amp; Intellectual Property
        </p>

        {/* CTAs */}
        <div
          ref={ctasRef}
          className="flex items-center gap-6 flex-wrap"
          style={{ opacity: 0 }}
        >
          <Link
            href="/intelligence"
            className="btn-sweep inline-flex items-center px-6 py-3 font-sans text-[11px] uppercase tracking-[0.18em] bg-accent text-surface-0"
          >
            <span>Read the Intelligence</span>
          </Link>
          <Link
            href="/thesis"
            className="link-sweep relative inline-flex items-center gap-2 font-sans text-[11px] uppercase tracking-[0.18em] text-text-primary hover:text-accent transition-colors duration-300"
          >
            The Thesis <span aria-hidden="true">→</span>
          </Link>
        </div>
      </div>

      {/* Scroll indicator — bottom left */}
      <div
        ref={scrollRef}
        className="absolute bottom-10 flex flex-col items-center gap-3"
        style={{
          opacity: 0,
          left: "clamp(48px, 8vw, 120px)",
        }}
      >
        <div
          style={{
            width: "1px",
            height: "40px",
            background: "linear-gradient(to bottom, var(--accent), transparent)",
          }}
        />
        <span
          className="font-sans text-[9px] tracking-[0.25em] uppercase text-text-faint"
          style={{ writingMode: "vertical-rl" }}
        >
          Scroll
        </span>
      </div>
    </section>
  );
}
