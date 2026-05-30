"use client";
import { useCallback, useEffect, useState } from "react";
import type { MarketRead } from "@/lib/market";

/** The igniise "Reading" — AI-authored editorial synthesis of the live tape. */
export default function MarketReadCard({ initial }: { initial?: MarketRead | null }) {
  const [read, setRead] = useState<MarketRead | null>(initial ?? null);
  const [loading, setLoading] = useState(!initial);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async (refresh = false) => {
    if (refresh) setRefreshing(true);
    try {
      const res = await fetch(`/api/market/read${refresh ? "?refresh=1" : ""}`, {
        cache: "no-store",
      });
      if (res.ok) setRead((await res.json()) as MarketRead);
    } catch (err) {
      console.error("[market] reading fetch failed", err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    if (!initial) load();
  }, [initial, load]);

  const paragraphs = read?.body ? read.body.split(/\n\n+/) : [];

  return (
    <div
      data-testid="market-read-card"
      className="relative h-full flex flex-col p-7 md:p-9 border"
      style={{ borderColor: "var(--hairline-accent)", background: "var(--surface-0)" }}
    >
      {/* corner ticks — engineered frame */}
      <span aria-hidden className="reading-tick reading-tick-tl" />
      <span aria-hidden className="reading-tick reading-tick-br" />

      <div className="flex items-center justify-between mb-6">
        <p className="font-sans text-[10px] uppercase tracking-[0.24em] text-accent">
          The Reading
        </p>
        <span className="font-sans text-[10px] uppercase tracking-[0.16em] text-text-faint">
          {read?.breadth ? `Regime · ${read.breadth}` : "Synthesising"}
        </span>
      </div>

      {loading ? (
        <ReadSkeleton />
      ) : read ? (
        <div className="flex flex-col flex-1">
          <h3 className="font-serif text-[clamp(22px,2.6vw,32px)] leading-[1.18] tracking-tight text-text-primary mb-4">
            {read.headline}
          </h3>
          <p className="font-serif italic text-[15px] leading-[1.6] text-text-secondary mb-6">
            {read.dek}
          </p>
          <div className="flex flex-col gap-4 flex-1">
            {paragraphs.map((p, i) => (
              <p
                key={`${i}-${p.slice(0, 24)}`}
                className="font-sans text-[14.5px] leading-[1.8] text-text-secondary"
              >
                {p}
              </p>
            ))}
          </div>

          <div
            className="mt-7 pt-5 flex items-center justify-between border-t"
            style={{ borderColor: "var(--hairline)" }}
          >
            <p className="font-sans text-[10px] uppercase tracking-[0.16em] text-text-faint">
              Authored · igniise intelligence
              {read.source === "ai" ? " · sonnet" : ""}
            </p>
            <button
              type="button"
              data-testid="refresh-read-btn"
              onClick={() => load(true)}
              disabled={refreshing}
              className="group/refresh inline-flex items-center gap-2 font-sans text-[10px] uppercase tracking-[0.16em] text-text-muted hover:text-accent transition-colors duration-300 disabled:opacity-50"
            >
              <span
                className={`inline-block w-[6px] h-[6px] rounded-full ${
                  refreshing ? "live-dot" : ""
                }`}
                style={{ background: "var(--accent)" }}
              />
              {refreshing ? "Re-reading" : "Re-read tape"}
            </button>
          </div>
        </div>
      ) : (
        <p className="font-serif italic text-[15px] text-text-muted">
          The reading is being composed.
        </p>
      )}
    </div>
  );
}

function ReadSkeleton() {
  return (
    <div className="flex flex-col gap-3 flex-1" aria-hidden>
      <div className="shimmer h-7 w-[80%] rounded-sm" />
      <div className="shimmer h-7 w-[55%] rounded-sm mb-3" />
      <div className="shimmer h-4 w-[90%] rounded-sm" />
      <div className="shimmer h-4 w-full rounded-sm" />
      <div className="shimmer h-4 w-[70%] rounded-sm" />
      <div className="shimmer h-4 w-[85%] rounded-sm mt-2" />
      <div className="shimmer h-4 w-[60%] rounded-sm" />
    </div>
  );
}
