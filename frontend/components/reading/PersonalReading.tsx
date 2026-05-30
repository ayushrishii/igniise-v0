"use client";
import Link from "next/link";
import { motion } from "framer-motion";
import Sparkline from "@/components/market/Sparkline";
import { formatPct, formatPrice, signalColor, type Reading } from "@/lib/market";
import { getTypeLabel } from "@/lib/content";
import type { ReadingResult, ReadingPiece } from "@/lib/reading";

/** Strip stray markdown emphasis the model may emit (editorial body is plain prose). */
function clean(s: string): string {
  return s
    .replace(/\*\*(.*?)\*\*/g, "$1")
    .replace(/\*(.*?)\*/g, "$1")
    .replace(/_{1,2}(.*?)_{1,2}/g, "$1")
    .replace(/`/g, "");
}

const fade = (i: number) => ({
  initial: { opacity: 0, y: 16 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.2 },
  transition: { duration: 0.7, delay: i * 0.06, ease: [0.16, 1, 0.3, 1] as const },
});

/** The composed personalised reading: AI editorial + live tape + curated pieces. */
export default function PersonalReading({ result }: { result: ReadingResult }) {
  const { editorial, tape, pieces, breadth } = result;
  const paragraphs = editorial.body ? clean(editorial.body).split(/\n\n+/) : [];

  return (
    <div data-testid="personal-reading" className="flex flex-col gap-16">
      {/* AI editorial */}
      <motion.div
        {...fade(0)}
        data-testid="reading-editorial"
        className="relative p-7 md:p-10 border"
        style={{ borderColor: "var(--hairline-accent)", background: "var(--surface-0)" }}
      >
        <span aria-hidden className="reading-tick reading-tick-tl" />
        <span aria-hidden className="reading-tick reading-tick-br" />
        <div className="flex items-center justify-between mb-6">
          <p className="font-sans text-[10px] uppercase tracking-[0.24em] text-accent">
            Your Reading
          </p>
          <span className="font-sans text-[10px] uppercase tracking-[0.16em] text-text-faint">
            {breadth ? `Regime · ${breadth}` : ""}
          </span>
        </div>
        <h2 className="font-serif text-[clamp(24px,3vw,38px)] leading-[1.16] tracking-tight text-text-primary mb-4">
          {clean(editorial.headline)}
        </h2>
        <p className="font-serif italic text-[clamp(15px,1.5vw,18px)] leading-[1.5] text-text-secondary mb-7 max-w-reader">
          {clean(editorial.dek)}
        </p>
        <div className="flex flex-col gap-4 max-w-reader">
          {paragraphs.map((p, i) => (
            <p key={`${i}-${p.slice(0, 16)}`} className="font-sans text-[15px] leading-[1.85] text-text-secondary">
              {p}
            </p>
          ))}
        </div>
        <p className="mt-8 pt-5 border-t font-sans text-[10px] uppercase tracking-[0.16em] text-text-faint" style={{ borderColor: "var(--hairline)" }}>
          Authored · igniise intelligence{editorial.source === "ai" ? " · sonnet" : ""}
        </p>
      </motion.div>

      {/* Live tape for the chosen set */}
      <motion.div {...fade(1)}>
        <p className="font-sans text-[10px] uppercase tracking-[0.22em] text-text-faint mb-4">
          Your tape · {tape.length} {tape.length === 1 ? "instrument" : "instruments"}
        </p>
        <div data-testid="reading-tape" className="border-t" style={{ borderColor: "var(--hairline)" }}>
          {tape.map((r) => (
            <TapeRow key={r.symbol} r={r} />
          ))}
        </div>
      </motion.div>

      {/* Curated Intelligence */}
      {pieces.length > 0 && (
        <motion.div {...fade(2)}>
          <p className="font-sans text-[10px] uppercase tracking-[0.22em] text-text-faint mb-5">
            Read next · matched to your set
          </p>
          <div data-testid="reading-pieces" className="grid grid-cols-1 md:grid-cols-2 gap-px" style={{ background: "var(--hairline)" }}>
            {pieces.map((p) => (
              <PieceCard key={p.slug} piece={p} />
            ))}
          </div>
        </motion.div>
      )}
    </div>
  );
}

function TapeRow({ r }: { r: Reading }) {
  const color = signalColor(r.changePct);
  return (
    <Link
      href="/intelligence"
      data-testid={`reading-tape-row-${r.symbol}`}
      className="market-row group/row grid grid-cols-[1.5fr_1fr_auto] md:grid-cols-[1.6fr_0.9fr_108px_0.7fr] items-center gap-3 md:gap-5 px-1 py-3.5 border-b"
      style={{ borderColor: "var(--hairline)" }}
    >
      <div className="min-w-0">
        <p className="font-sans text-[14px] text-text-primary truncate group-hover/row:text-accent transition-colors duration-300">
          {r.label}
        </p>
        <p className="font-sans text-[10px] uppercase tracking-[0.14em] text-text-faint truncate">
          {r.stale ? "indicative" : r.desc}
        </p>
      </div>
      <div className="text-right">
        <p className="font-sans text-[14px] md:text-[15px] tabular text-text-primary">
          {formatPrice(r.price, r.fmt)}
        </p>
      </div>
      <div className="hidden md:block justify-self-end">
        <Sparkline points={r.spark} color={color} />
      </div>
      <div className="text-right">
        <p className="font-sans text-[12px] md:text-[13px] tabular" style={{ color }}>
          {formatPct(r.changePct)}
        </p>
      </div>
    </Link>
  );
}

function PieceCard({ piece }: { piece: ReadingPiece }) {
  const onMove = (e: React.PointerEvent<HTMLAnchorElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--mx", `${e.clientX - rect.left}px`);
    e.currentTarget.style.setProperty("--my", `${e.clientY - rect.top}px`);
  };
  return (
    <Link
      href={`/intelligence/${piece.slug}`}
      data-testid={`reading-piece-${piece.slug}`}
      onPointerMove={onMove}
      className="spotlight-card group/piece flex flex-col gap-3 p-6 md:p-7"
      style={{ background: "var(--surface-0)" }}
    >
      <span className="font-sans text-[10px] uppercase tracking-[0.18em] text-accent">
        {getTypeLabel(piece.type as never)} · {piece.readTime} min
      </span>
      <h3 className="font-display font-semibold text-[clamp(17px,1.8vw,21px)] leading-[1.3] tracking-tight text-text-primary group-hover/piece:text-accent transition-colors duration-300">
        {piece.title}
      </h3>
      <p className="font-serif text-[14px] leading-[1.7] text-text-muted line-clamp-3">
        {piece.excerpt}
      </p>
    </Link>
  );
}
