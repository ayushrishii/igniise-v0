"use client";
import { useEffect, useRef, useState } from "react";
import Sparkline from "./Sparkline";
import InstrumentDetail from "./InstrumentDetail";
import {
  formatPct,
  formatPrice,
  signalColor,
  timeOf,
  type MarketData,
  type Reading,
} from "@/lib/market";

const POLL_MS = 30_000;

export default function MarketBoard({ initial }: { initial: MarketData | null }) {
  const [data, setData] = useState<MarketData | null>(initial);
  const [flash, setFlash] = useState(false);
  const [selected, setSelected] = useState<Reading | null>(null);

  useEffect(() => {
    let alive = true;
    const tick = async () => {
      try {
        const res = await fetch("/api/market", { cache: "no-store" });
        if (!res.ok) return;
        const next = (await res.json()) as MarketData;
        if (!alive) return;
        setData(next);
        setFlash(true);
        setTimeout(() => alive && setFlash(false), 600);
      } catch (err) {
        console.error("[market] tape refresh failed", err);
      }
    };
    const id = setInterval(tick, POLL_MS);
    if (!initial) tick();
    return () => {
      alive = false;
      clearInterval(id);
    };
  }, [initial]);

  if (!data) return <BoardSkeleton />;

  return (
    <div data-testid="market-board" className="flex flex-col min-w-0 w-full">
      <Ticker readings={data.readings} />

      <div
        className="flex items-center justify-between px-1 py-3 mt-1"
        aria-live="polite"
      >
        <div className="flex items-center gap-3">
          <span
            className={`inline-block w-[7px] h-[7px] rounded-full live-dot`}
            style={{ background: data.live ? "var(--signal-positive)" : "var(--text-faint)" }}
          />
          <span className="font-sans text-[10px] uppercase tracking-[0.18em] text-text-muted">
            {data.live ? "Live tape" : "Indicative"} · {data.coverage} reads
          </span>
        </div>
        <span
          className={`font-sans text-[10px] uppercase tracking-[0.16em] tabular ${
            flash ? "text-accent" : "text-text-faint"
          } transition-colors duration-500`}
        >
          {data.advancers}↑ {data.decliners}↓ · {timeOf(data.asOf)}
        </span>
      </div>

      <div className="border-t" style={{ borderColor: "var(--hairline)" }}>
        {data.groups.map((group) => (
          <div key={group.name}>
            <p className="font-sans text-[10px] uppercase tracking-[0.22em] text-text-faint pt-5 pb-2 px-1">
              {group.name}
            </p>
            <div className="divide-y" style={{ borderColor: "var(--hairline)" }}>
              {group.rows.map((r) => (
                <MarketRow key={r.symbol} r={r} onSelect={setSelected} />
              ))}
            </div>
          </div>
        ))}
      </div>

      {selected && (
        <InstrumentDetail reading={selected} onClose={() => setSelected(null)} />
      )}
    </div>
  );
}

function MarketRow({ r, onSelect }: { r: Reading; onSelect: (r: Reading) => void }) {
  const prevRef = useRef<number>(r.price);
  const [dir, setDir] = useState<"up" | "down" | null>(null);
  const color = signalColor(r.changePct);

  useEffect(() => {
    const prev = prevRef.current;
    if (r.price > prev) setDir("up");
    else if (r.price < prev) setDir("down");
    prevRef.current = r.price;
    if (r.price !== prev) {
      const id = setTimeout(() => setDir(null), 900);
      return () => clearTimeout(id);
    }
  }, [r.price]);

  // 52-week position (0..1) for the hover range bar
  const rangePos =
    r.w52High != null && r.w52Low != null && r.w52High > r.w52Low
      ? Math.max(0, Math.min(1, (r.price - r.w52Low) / (r.w52High - r.w52Low)))
      : null;

  return (
    <div
      data-testid={`market-row-${r.symbol}`}
      onClick={() => onSelect(r)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onSelect(r);
        }
      }}
      className={`market-row group/row grid grid-cols-[1.5fr_1fr_auto] md:grid-cols-[1.6fr_0.9fr_108px_0.7fr] items-center gap-3 md:gap-5 px-1 py-3 cursor-pointer ${
        dir === "up" ? "tick-up" : dir === "down" ? "tick-down" : ""
      }`}
    >
      {/* label */}
      <div className="min-w-0">
        <p className="font-sans text-[13px] md:text-[14px] text-text-primary truncate group-hover/row:text-accent transition-colors duration-300">
          {r.label}
        </p>
        <p className="font-sans text-[10px] uppercase tracking-[0.14em] text-text-faint truncate">
          {r.stale ? "indicative" : r.desc}
        </p>
      </div>

      {/* price */}
      <div className="text-right">
        <p className="font-sans text-[13px] md:text-[15px] tabular text-text-primary">
          {formatPrice(r.price, r.fmt)}
        </p>
      </div>

      {/* sparkline (desktop) */}
      <div className="hidden md:block justify-self-end">
        <Sparkline points={r.spark} color={color} />
      </div>

      {/* change */}
      <div className="text-right">
        <p className="font-sans text-[12px] md:text-[13px] tabular" style={{ color }}>
          {formatPct(r.changePct)}
        </p>
        {rangePos != null && (
          <div className="hidden md:block mt-1.5 h-[2px] w-full relative opacity-0 group-hover/row:opacity-100 transition-opacity duration-400" style={{ background: "var(--hairline)" }}>
            <span
              className="absolute top-1/2 -translate-y-1/2 w-[5px] h-[5px] rounded-full"
              style={{ left: `${rangePos * 100}%`, background: "var(--accent)", transform: "translate(-50%,-50%)" }}
            />
          </div>
        )}
      </div>
    </div>
  );
}

function Ticker({ readings }: { readings: Reading[] }) {
  const items = readings.concat(readings); // duplicate for seamless loop
  return (
    <div
      className="ticker relative overflow-hidden border-y min-w-0 w-full"
      style={{ borderColor: "var(--hairline)" }}
      aria-hidden
    >
      <div className="ticker-track flex items-center gap-8 py-2.5 whitespace-nowrap">
        {items.map((r, i) => (
          <span key={`${r.symbol}-${i}`} className="inline-flex items-center gap-2">
            <span className="font-sans text-[11px] uppercase tracking-[0.12em] text-text-muted">
              {r.label}
            </span>
            <span className="font-sans text-[11px] tabular text-text-primary">
              {formatPrice(r.price, r.fmt)}
            </span>
            <span
              className="font-sans text-[11px] tabular"
              style={{ color: signalColor(r.changePct) }}
            >
              {formatPct(r.changePct)}
            </span>
            <span className="text-text-faint px-1">·</span>
          </span>
        ))}
      </div>
    </div>
  );
}

function BoardSkeleton() {
  return (
    <div className="flex flex-col gap-3 py-6" aria-hidden>
      {Array.from({ length: 7 }).map((_, i) => (
        <div key={i} className="flex items-center justify-between gap-4">
          <div className="shimmer h-4 w-[40%] rounded-sm" />
          <div className="shimmer h-4 w-[18%] rounded-sm" />
          <div className="shimmer h-4 w-[14%] rounded-sm" />
        </div>
      ))}
    </div>
  );
}
