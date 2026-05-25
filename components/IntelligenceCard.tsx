"use client";
import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { formatDate, getTypeLabel } from "@/lib/content";
import type { IntelligenceMeta } from "@/lib/types";

interface IntelligenceCardProps extends IntelligenceMeta {
  featured?: boolean;
}

export default function IntelligenceCard({
  slug,
  type,
  title,
  excerpt,
  publishedAt,
  readTime,
  image,
  featured = false,
}: IntelligenceCardProps) {
  const [isTouch, setIsTouch] = useState(false);
  const [isReduced, setIsReduced] = useState(false);
  const [open, setOpen] = useState(false);
  const articleRef = useRef<HTMLElement>(null);

  // Detect touch (no hover) and reduced motion on mount
  useEffect(() => {
    const touchMq = window.matchMedia("(hover: none)");
    const reducedMq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      setIsTouch(touchMq.matches);
      setIsReduced(reducedMq.matches);
      if (reducedMq.matches) setOpen(true);
    };
    update();
    touchMq.addEventListener("change", update);
    reducedMq.addEventListener("change", update);
    return () => {
      touchMq.removeEventListener("change", update);
      reducedMq.removeEventListener("change", update);
    };
  }, []);

  // Outside-tap closes the card on touch devices.
  // We allow multiple open cards by NOT closing when the tap is inside any
  // .intelligence-card — only when the tap is fully outside the card grid.
  useEffect(() => {
    if (!isTouch || !open) return;
    const handler = (e: MouseEvent) => {
      const target = e.target as Element | null;
      if (!target) return;
      if (articleRef.current?.contains(target)) return; // inside this card
      if (target.closest?.(".intelligence-card")) return; // inside another card
      setOpen(false);
    };
    document.addEventListener("click", handler);
    return () => document.removeEventListener("click", handler);
  }, [isTouch, open]);

  const onCardClick = useCallback(
    (e: React.MouseEvent<HTMLAnchorElement>) => {
      if (!isTouch || isReduced) return; // desktop: native navigation; reduced-motion: card is always open, never toggle
      const target = e.target as Element | null;
      // Read → tap navigates normally; everything else toggles
      if (target?.closest("[data-read-link]")) return;
      e.preventDefault();
      setOpen((o) => !o);
    },
    [isTouch, isReduced]
  );

  const thumbSize = featured ? 72 : 52;
  const expandedImageWidthPct = featured ? 42 : 38;

  return (
    <article
      ref={articleRef}
      data-open={open ? "true" : "false"}
      data-featured={featured ? "true" : "false"}
      className="intelligence-card group relative"
    >
      <Link
        href={`/intelligence/${slug}`}
        onClick={onCardClick}
        aria-expanded={open}
        className={`block ${featured ? "py-10" : "py-8"}`}
      >
        {/* Metadata strip */}
        <div className="flex flex-wrap items-center gap-3 mb-4">
          <span className="font-sans text-[11px] uppercase tracking-[0.2em] text-accent">
            {getTypeLabel(type)}
          </span>
          <span className="font-sans text-[11px] text-text-faint">
            {formatDate(publishedAt)}
          </span>
          <span className="font-sans text-[11px] text-text-faint">
            {readTime} min read
          </span>
        </div>

        {/* Title row + thumbnail */}
        <div className="flex items-start gap-6">
          <h2
            className={`flex-1 font-display font-semibold leading-[1.25] tracking-tight text-text-primary group-hover:text-accent-secondary transition-colors duration-300 ${
              featured
                ? "text-[clamp(22px,3vw,34px)]"
                : "text-[clamp(18px,2vw,24px)]"
            }`}
          >
            {title}
          </h2>

          {/* Thumb (collapsed) — fades out as expanded image fades in */}
          <div
            className="intelligence-card-thumb shrink-0 overflow-hidden"
            style={{
              width: `${thumbSize}px`,
              height: `${thumbSize}px`,
            }}
          >
            {image ? (
              <Image
                src={image.src}
                alt={image.alt}
                width={1600}
                height={1200}
                sizes={featured ? "72px" : "52px"}
                className="w-full h-full object-cover object-center"
                priority={featured}
              />
            ) : (
              <FallbackImage />
            )}
          </div>
        </div>

        {/* Expandable panel: grid-rows trick for smooth height animation.
            Initial grid-template-rows is set in CSS (.intelligence-card-panel)
            so it lives in the base layer and can be overridden by the
            :hover / :focus-within / [data-open] rules without fighting a
            Tailwind utility-layer class. */}
        <div className="intelligence-card-panel grid overflow-hidden">
          <div className="min-h-0">
            <div className="pt-6 flex flex-col gap-8 md:grid md:grid-cols-[minmax(0,1fr)_minmax(0,auto)] md:items-start">
              {/* Excerpt + Read link */}
              <div className="flex flex-col gap-6 max-w-reader order-2 md:order-1">
                <p className="intelligence-card-excerpt font-serif text-[15px] text-text-muted leading-[1.7] text-left">
                  {excerpt}
                </p>
                <span
                  data-read-link
                  className="intelligence-card-read link-sweep relative font-sans text-[11px] uppercase tracking-[0.18em] text-accent w-fit"
                >
                  Read →
                </span>
              </div>

              {/* Expanded image: full-width on mobile, right column on md+ */}
              <div
                className="intelligence-card-expanded-image overflow-hidden order-1 md:order-2 w-full md:w-[var(--exp-w)]"
                style={
                  {
                    "--exp-w": `${expandedImageWidthPct}%`,
                    aspectRatio: "4 / 3",
                  } as React.CSSProperties
                }
              >
                {image ? (
                  <Image
                    src={image.src}
                    alt=""
                    width={1600}
                    height={1200}
                    sizes={`(min-width: 768px) ${expandedImageWidthPct}vw, 100vw`}
                    className="w-full h-full object-cover object-center"
                  />
                ) : (
                  <FallbackImage />
                )}
              </div>
            </div>
          </div>
        </div>
      </Link>
    </article>
  );
}

function FallbackImage() {
  return (
    <div
      className="w-full h-full relative"
      style={{ background: "var(--surface-2)" }}
      aria-hidden="true"
    >
      <div
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(135deg, transparent calc(50% - 0.5px), var(--text-faint) calc(50% - 0.5px), var(--text-faint) calc(50% + 0.5px), transparent calc(50% + 0.5px))",
        }}
      />
    </div>
  );
}
