"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import SectionContainer from "./SectionContainer";
import FadeIn from "./FadeIn";
import {
  macroBoard,
  formatReadingValue,
  type MarketReading,
  type ReadingTone,
} from "@/lib/marketData";

const TONE_COLOR: Record<ReadingTone, string> = {
  positive: "var(--signal-positive)",
  negative: "var(--signal-alert)",
  neutral: "var(--text-muted)",
};

const ARROW: Record<MarketReading["delta"]["direction"], string> = {
  up: "▲",
  down: "▼",
  flat: "■",
};

/** Build a normalised SVG points string from a trend array. */
function sparkPoints(spark: number[], w = 100, h = 28, pad = 2): string {
  const min = Math.min(...spark);
  const max = Math.max(...spark);
  const span = max - min || 1;
  const stepX = (w - pad * 2) / (spark.length - 1);
  return spark
    .map((v, i) => {
      const x = pad + i * stepX;
      const y = pad + (h - pad * 2) * (1 - (v - min) / span);
      return `${x.toFixed(2)},${y.toFixed(2)}`;
    })
    .join(" ");
}

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

function ReadingTile({ r, active }: { r: MarketReading; active: boolean }) {
  const [display, setDisplay] = useState(() => formatReadingValue(0, r));
  const tone = TONE_COLOR[r.delta.tone];
  const points = sparkPoints(r.spark);

  // Count-up — runs once when the board scrolls into view. Reduced motion
  // collapses to a zero-duration settle so every setState stays inside the
  // rAF callback (never synchronous in the effect body).
  useEffect(() => {
    if (!active) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const duration = reduced ? 0 : 1150;
    const start = performance.now();
    let raf = requestAnimationFrame(function tick(now: number) {
      const t = duration === 0 ? 1 : Math.min(1, (now - start) / duration);
      setDisplay(formatReadingValue(r.value * easeOutCubic(t), r));
      if (t < 1) raf = requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(raf);
  }, [active, r]);

  return (
    <div className="macro-tile group/tile relative flex flex-col gap-4 bg-surface-0 p-6 md:p-7">
      {/* accent rail — draws on hover */}
      <span aria-hidden="true" className="macro-tile-rail" />

      {/* label + category */}
      <div className="flex items-baseline justify-between gap-3">
        <span className="font-sans text-[11px] uppercase tracking-[0.18em] text-text-secondary">
          {r.label}
        </span>
        <span className="font-sans text-[9px] uppercase tracking-[0.22em] text-text-faint">
          {r.category}
        </span>
      </div>

      {/* value */}
      <div className="flex flex-col gap-1">
        <span
          className="font-display font-semibold leading-none text-text-primary text-[clamp(30px,3.4vw,42px)]"
          style={{ fontVariantNumeric: "tabular-nums", fontFeatureSettings: '"tnum"' }}
        >
          {display}
        </span>
        <span className="font-sans text-[11px] text-text-faint tracking-[0.02em]">
          {r.sublabel}
        </span>
      </div>

      {/* delta + sparkline */}
      <div className="flex items-end justify-between gap-4">
        <span
          className="font-sans text-[11px] tracking-[0.04em] inline-flex items-center gap-1.5"
          style={{ color: tone }}
        >
          <span aria-hidden="true" className="text-[8px]">
            {ARROW[r.delta.direction]}
          </span>
          {r.delta.text}
        </span>
        <svg
          className="macro-spark"
          width="100"
          height="28"
          viewBox="0 0 100 28"
          fill="none"
          aria-hidden="true"
          style={{ color: tone }}
        >
          <polyline
            className={active ? "macro-spark-line is-drawn" : "macro-spark-line"}
            points={points}
            stroke="currentColor"
            strokeWidth="1.25"
            strokeLinejoin="round"
            strokeLinecap="round"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
      </div>

      {/* the editorial read — the part a terminal will never give you */}
      <p className="font-serif text-[13.5px] leading-[1.6] text-text-muted group-hover/tile:text-text-secondary transition-colors duration-300">
        {r.read}
      </p>
    </div>
  );
}

export default function MacroReadings() {
  const boardRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(false);

  useEffect(() => {
    const el = boardRef.current;
    if (!el) return;
    // Reduced-motion users still activate on scroll-in; the count-up and the
    // sparkline draw collapse to their final state via their own guards.
    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setActive(true);
          io.disconnect();
        }
      },
      { threshold: 0.25 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <section
      className="py-24 border-t"
      style={{ borderColor: "var(--hairline)", background: "var(--surface-0)" }}
    >
      <SectionContainer>
        <FadeIn>
          <div className="flex flex-col gap-5 mb-12">
            <div className="flex items-center justify-between gap-4 flex-wrap">
              <p className="font-sans text-[11px] uppercase tracking-[0.2em] text-accent">
                The Macro Read
              </p>
              <span className="inline-flex items-center gap-2 font-sans text-[10px] uppercase tracking-[0.2em] text-text-faint">
                <span aria-hidden="true" className="macro-pulse" />
                Snapshot · {macroBoard.asOfLabel}
              </span>
            </div>

            <h2 className="font-display font-semibold text-[clamp(26px,4vw,42px)] leading-[1.15] tracking-tight text-text-primary max-w-[18ch]">
              The board sovereign capital actually watches.
            </h2>

            <p className="font-serif text-[clamp(16px,1.3vw,18px)] leading-[1.8] text-text-secondary max-w-reader text-left">
              A terminal hands you the data. igniise hands you the position. The
              same primary series an institutional desk reads on a FactSet —
              rates, the curve, crude, credit — synthesised through a single
              lens: what it means for capital built to outlast its owners.
            </p>
          </div>
        </FadeIn>

        <FadeIn delay={0.05}>
          <div
            ref={boardRef}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-px"
            style={{ background: "var(--hairline)", border: "1px solid var(--hairline)" }}
          >
            {macroBoard.readings.map((r) => (
              <ReadingTile key={r.id} r={r} active={active} />
            ))}
          </div>
        </FadeIn>

        <FadeIn delay={0.1}>
          <div className="flex items-start justify-between gap-6 mt-8 flex-wrap">
            <p className="font-sans text-[11px] leading-[1.7] text-text-faint max-w-reader text-left">
              Curated macro snapshot — the primary series a desk pulls from FRED,
              ICE, and the exchanges, read editorially. Figures as of{" "}
              {macroBoard.asOfLabel}, close of prior session. The live feed
              connects in the next build.
            </p>
            <Link
              href="/intelligence"
              className="link-sweep relative font-sans text-[11px] uppercase tracking-[0.18em] text-accent shrink-0"
            >
              Read the intelligence behind the board →
            </Link>
          </div>
        </FadeIn>
      </SectionContainer>
    </section>
  );
}
