"use client";
import { useEffect, useRef, Fragment } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import HorizonDivider from "./HorizonDivider";
const HeroShader = dynamic(() => import("./HeroShader"), { ssr: false });

const LINE2 = "The kind that lasts is engineered.";
const LINE2_WORDS = LINE2.split(" ");

export default function Hero() {
  const line1Ref  = useRef<HTMLDivElement>(null);
  const line2Ref  = useRef<HTMLSpanElement[]>([]);
  const ruleRef   = useRef<HTMLDivElement>(null);
  const descRef   = useRef<HTMLParagraphElement>(null);
  const ctasRef   = useRef<HTMLDivElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const shaderFadeRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    (async () => {
      const { gsap } = await import("gsap");

      const chars = line2Ref.current.filter(Boolean);

      if (prefersReduced) {
        gsap.set([line1Ref.current, ruleRef.current, descRef.current, ctasRef.current, scrollRef.current], { opacity: 1, y: 0 });
        gsap.set(chars, { y: "0%" });
        gsap.set(ruleRef.current, { width: 48 });
        return;
      }

      const tl = gsap.timeline({ delay: 0.1 });

      // Line 1 — slides up from overflow-hidden container
      tl.fromTo(
        line1Ref.current,
        { y: "110%", opacity: 1 },
        { y: "0%", duration: 0.85, ease: "power3.out" }
      );

      // Line 2 — clip slide-down per character
      tl.fromTo(
        chars,
        { y: "-110%" },
        { y: "0%", duration: 0.65, ease: "power3.out", stagger: 0.03 },
        "+=0.25"
      );

      // Rule grows from 0 to 48px
      tl.fromTo(
        ruleRef.current,
        { width: 0, opacity: 1 },
        { width: 48, duration: 0.9, ease: "power3.out" },
        "-=0.4"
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

  useEffect(() => {
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    let cleanup: (() => void) | undefined;
    // Indicator fade tween is deferred until after the entrance animation completes
    // (~2.8s); otherwise the scroll-driven opacity scrub conflicts with the entrance
    // tween that fades the indicator in from 0 → 1.
    const ENTRANCE_BUDGET_MS = 3000;

    (async () => {
      const { gsap } = await import("gsap");
      const { ScrollTrigger } = await import("gsap/ScrollTrigger");
      gsap.registerPlugin(ScrollTrigger);

      const heroSection = contentRef.current?.parentElement;
      if (!heroSection) return;

      const parallaxTween = gsap.to(contentRef.current, {
        y: () => -heroSection.offsetHeight * 0.5,
        ease: "none",
        scrollTrigger: {
          trigger: heroSection,
          start: "top top",
          end: "bottom top",
          scrub: 0.5,
          invalidateOnRefresh: true,
        },
      });

      const shaderTween = gsap.to(shaderFadeRef.current, {
        opacity: 0,
        ease: "none",
        scrollTrigger: {
          trigger: heroSection,
          start: "top+=50% top",
          end: "bottom top",
          scrub: 0.5,
        },
      });

      let indicatorTween: ReturnType<typeof gsap.to> | null = null;
      const indicatorTimer = window.setTimeout(() => {
        indicatorTween = gsap.to(scrollRef.current, {
          opacity: 0,
          ease: "none",
          scrollTrigger: {
            trigger: heroSection,
            start: "top top",
            end: "top+=25% top",
            scrub: 0.5,
          },
        });
      }, ENTRANCE_BUDGET_MS);

      cleanup = () => {
        window.clearTimeout(indicatorTimer);
        parallaxTween.scrollTrigger?.kill();
        indicatorTween?.scrollTrigger?.kill();
        shaderTween.scrollTrigger?.kill();
        parallaxTween.kill();
        indicatorTween?.kill();
        shaderTween.kill();
      };
    })();

    return () => cleanup?.();
  }, []);

  return (
    <section
      id="hero-section"
      className="relative min-h-screen flex flex-col overflow-hidden bg-surface-0"
      style={{ padding: "96px clamp(48px, 8vw, 120px) 0" }}
    >
      <div ref={shaderFadeRef} className="absolute inset-0">
        <HeroShader />
      </div>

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
      <div
        ref={contentRef}
        className="relative z-10 flex flex-col items-start gap-7 max-w-[820px] flex-1 justify-center"
      >
        {/* Headline */}
        <div className="flex flex-col gap-1 w-full">
          {/* Line 1 — Space Grotesk 300 */}
          <div className="overflow-hidden">
            <div ref={line1Ref}>
              <h1 className="font-display font-bold text-[clamp(40px,6vw,80px)] leading-[1.15] tracking-tight text-text-primary">
                Most wealth is managed.
              </h1>
            </div>
          </div>

          {/* Line 2 — Ledger italic, character-by-character, words never split */}
          <p className="font-serif italic text-[clamp(36px,5.5vw,72px)] leading-[1.4] text-accent">
            {(() => {
              let idx = 0;
              return LINE2_WORDS.map((word, wi) => (
                <Fragment key={wi}>
                  <span style={{ whiteSpace: "nowrap" }}>
                    {word.split("").map((char) => {
                      const i = idx++;
                      return (
                        <span
                          key={i}
                          style={{ display: "inline-block", clipPath: "inset(0 -0.25em -0.2em 0)", verticalAlign: "bottom" }}
                        >
                          <span
                            ref={(el) => { if (el) line2Ref.current[i] = el; }}
                            style={{ display: "inline-block", transform: "translateY(-110%)" }}
                          >
                            {char}
                          </span>
                        </span>
                      );
                    })}
                    {wi < LINE2_WORDS.length - 1 && (
                      <span style={{ display: "inline-block" }}>&nbsp;</span>
                    )}
                  </span>
                </Fragment>
              ));
            })()}
          </p>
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

      {/* Scroll indicator — hidden on mobile */}
      <div
        ref={scrollRef}
        className="hidden md:flex flex-col items-center gap-3 pb-10 pt-8"
        style={{ opacity: 0 }}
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

      <HorizonDivider triggerSelector="#hero-section" />
    </section>
  );
}
