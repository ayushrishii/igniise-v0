"use client";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { formatDate, getTypeLabel } from "@/lib/content";
import type { IntelligenceMeta } from "@/lib/types";

/**
 * Sticky scroll card stack. Each piece pins as you scroll; outgoing cards scale,
 * rotate and dim under GSAP ScrollTrigger scrub as the next card slides over them.
 * Cards carry a mouse-following gradient (.spotlight-card). Pure CSS sticky keeps
 * the motion jitter-free; GSAP only adds the scale/rotate falloff on desktop.
 */
export default function StickyCardStack({ pieces }: { pieces: IntelligenceMeta[] }) {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced || window.innerWidth < 768 || !rootRef.current) return;

    let cleanup: (() => void) | undefined;
    (async () => {
      const { gsap } = await import("gsap");
      const { ScrollTrigger } = await import("gsap/ScrollTrigger");
      gsap.registerPlugin(ScrollTrigger);

      const cards = gsap.utils.toArray<HTMLElement>(".stack-card", rootRef.current!);
      const tweens = cards.map((card, i) => {
        if (i === cards.length - 1) return null;
        const next = cards[i + 1]!;
        return gsap.to(card, {
          scale: 0.92,
          rotateX: 4,
          opacity: 0.55,
          ease: "none",
          scrollTrigger: {
            trigger: next,
            start: "top bottom",
            end: "top top",
            scrub: 0.6,
          },
        });
      });

      cleanup = () => {
        tweens.forEach((t) => {
          t?.scrollTrigger?.kill();
          t?.kill();
        });
      };
    })();

    return () => cleanup?.();
  }, [pieces.length]);

  return (
    <div ref={rootRef} data-testid="intelligence-sticky-stack" style={{ perspective: "1400px" }}>
      {pieces.map((p, i) => (
        <div
          key={p.slug}
          className="stack-card"
          style={{
            position: "sticky",
            top: `calc(104px + ${i * 16}px)`,
            zIndex: i + 1,
            transformStyle: "preserve-3d",
            willChange: "transform",
            marginBottom: i === pieces.length - 1 ? 0 : "8vh",
          }}
        >
          <StackCard piece={p} index={i} />
        </div>
      ))}
    </div>
  );
}

function StackCard({ piece, index }: { piece: IntelligenceMeta; index: number }) {
  const onMove = (e: React.PointerEvent<HTMLAnchorElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--mx", `${e.clientX - r.left}px`);
    e.currentTarget.style.setProperty("--my", `${e.clientY - r.top}px`);
  };

  return (
    <Link
      href={`/intelligence/${piece.slug}`}
      onPointerMove={onMove}
      data-testid={`intelligence-card-item-${index}`}
      data-cursor
      className="spotlight-card group block overflow-hidden border"
      style={{
        borderColor: "var(--hairline)",
        background: "var(--surface-0)",
        boxShadow: "0 30px 70px -34px rgba(4,16,7,0.32)",
      }}
    >
      <div className="grid items-stretch md:grid-cols-2 min-h-[clamp(330px,44vh,440px)]">
        <div className="flex flex-col justify-between p-8 md:p-10">
          <div className="flex flex-wrap items-center gap-3">
            <span className="font-sans text-[11px] uppercase tracking-[0.2em] text-accent">
              {getTypeLabel(piece.type)}
            </span>
            <span className="font-sans text-[11px] text-text-faint">{formatDate(piece.publishedAt)}</span>
            <span className="font-sans text-[11px] text-text-faint">{piece.readTime} min read</span>
          </div>

          <div className="mt-6 flex flex-1 flex-col justify-center gap-5">
            <h3 className="font-display font-semibold tracking-tight text-text-primary leading-[1.16] text-[clamp(23px,2.6vw,38px)] transition-colors duration-300 group-hover:text-accent-secondary">
              {piece.title}
            </h3>
            <p className="font-serif text-[15px] leading-[1.7] text-text-muted max-w-reader">
              {piece.excerpt}
            </p>
          </div>

          <span className="link-sweep relative mt-8 inline-flex w-fit items-center gap-2 font-sans text-[11px] uppercase tracking-[0.18em] text-accent">
            Read <span aria-hidden="true">→</span>
          </span>
        </div>

        <div className="relative hidden overflow-hidden md:block" style={{ background: "var(--surface-2)" }}>
          {piece.image ? (
            <Image
              src={piece.image.src}
              alt={piece.image.alt}
              fill
              sizes="(min-width: 768px) 44vw, 100vw"
              className="object-cover object-center transition-transform duration-700 group-hover:scale-[1.04]"
              priority={index === 0}
              unoptimized={piece.image.src.startsWith("/api/")}
            />
          ) : (
            <div
              className="absolute inset-0"
              aria-hidden="true"
              style={{
                background:
                  "linear-gradient(135deg, transparent calc(50% - 0.5px), var(--text-faint) calc(50% - 0.5px), var(--text-faint) calc(50% + 0.5px), transparent calc(50% + 0.5px))",
              }}
            />
          )}
        </div>
      </div>
    </Link>
  );
}
