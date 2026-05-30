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

  useEffect(() => {
    if (!isTouch || !open) return;
    const handler = (e: MouseEvent) => {
      const target = e.target as Element | null;
      if (!target) return;
      if (articleRef.current?.contains(target)) return;
      if (target.closest?.(".intelligence-card")) return;
      setOpen(false);
    };
    document.addEventListener("click", handler);
    return () => document.removeEventListener("click", handler);
  }, [isTouch, open]);

  const onCardClick = useCallback(
    (e: React.MouseEvent<HTMLAnchorElement>) => {
      if (!isTouch || isReduced) return;
      const target = e.target as Element | null;
      if (target?.closest("[data-read-link]")) return;
      e.preventDefault();
      setOpen((o) => !o);
    },
    [isTouch, isReduced]
  );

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
        className={`block relative px-6 ${featured ? "py-6" : "py-5"}`}
      >
        {/* Metadata strip */}
        <div className="flex flex-wrap items-center gap-3 mb-3">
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

        {/* Title area — image is absolutely positioned inside this container so
            it can grow down past the title row into the panel area below. */}
        <div className="intelligence-card-title-area relative">
          <h2
            className={`font-display font-semibold leading-[1.25] tracking-tight text-text-primary group-hover:text-accent-secondary transition-colors duration-300 ${
              featured
                ? "text-[clamp(22px,3vw,34px)]"
                : "text-[clamp(18px,2vw,24px)]"
            }`}
          >
            {title}
          </h2>

          {/* Single image — grows from small thumb to right-anchored panel image */}
          <div className="intelligence-card-image absolute top-0 right-0 overflow-hidden">
            {image ? (
              <Image
                src={image.src}
                alt={image.alt}
                width={1600}
                height={1200}
                sizes="(min-width: 768px) 40vw, 100vw"
                className="w-full h-full object-cover object-center"
                priority={featured}
                unoptimized={image.src.startsWith("/api/")}
              />
            ) : (
              <FallbackImage />
            )}
          </div>
        </div>

        {/* Expandable panel — grid-rows trick for smooth height animation */}
        <div className="intelligence-card-panel grid overflow-hidden">
          <div className="min-h-0">
            <div className="intelligence-card-content pt-6">
              <p className="intelligence-card-excerpt font-serif text-[15px] text-text-muted leading-[1.7] text-left max-w-reader">
                {excerpt}
              </p>
              <span
                data-read-link
                className="intelligence-card-read link-sweep relative font-sans text-[11px] uppercase tracking-[0.18em] text-accent mt-6 inline-block"
              >
                Read →
              </span>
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
