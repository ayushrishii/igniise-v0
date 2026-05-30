"use client";
import { useEffect, useState } from "react";

const SYMS = ["^SSMI", "USDCHF=X", "GC=F", "^TNX"];

interface Reading {
  symbol: string;
  label: string;
  price: number;
  changePct: number;
  fmt: string;
}

/** Compact live tape embedded in the hero — signals the data identity above the fold. */
export default function HeroTape() {
  const [rows, setRows] = useState<Reading[] | null>(null);

  useEffect(() => {
    let alive = true;
    const load = async () => {
      try {
        const r = await fetch("/api/market", { cache: "no-store" });
        if (!r.ok) return;
        const d = await r.json();
        const map = new Map<string, Reading>(
          (d.readings as Reading[]).map((x) => [x.symbol, x])
        );
        const picked = SYMS.map((s) => map.get(s)).filter(Boolean) as Reading[];
        if (alive) setRows(picked);
      } catch (err) {
        console.error("[hero tape] fetch failed", err);
      }
    };
    load();
    const id = setInterval(load, 30000);
    return () => {
      alive = false;
      clearInterval(id);
    };
  }, []);

  if (!rows || rows.length === 0) return null;

  return (
    <div className="flex items-center gap-x-6 gap-y-2 flex-wrap">
      <span
        className="hero-tape-dot inline-block w-[6px] h-[6px] rounded-full shrink-0"
        style={{ background: "var(--signal-positive)" }}
      />
      {rows.map((r) => {
        const color =
          r.changePct > 0
            ? "var(--signal-positive)"
            : r.changePct < 0
              ? "var(--signal-alert)"
              : "var(--text-muted)";
        const price =
          r.fmt === "fx"
            ? r.price.toFixed(4)
            : r.fmt === "rate"
              ? `${r.price.toFixed(2)}%`
              : r.price.toLocaleString("en-US", {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                });
        return (
          <span key={r.symbol} className="inline-flex items-center gap-2">
            <span className="font-sans text-[10px] uppercase tracking-[0.14em] text-text-faint">
              {r.label}
            </span>
            <span className="font-sans text-[12px] tabular text-text-primary">{price}</span>
            <span className="font-sans text-[11px] tabular" style={{ color }}>
              {(r.changePct >= 0 ? "+" : "") + r.changePct.toFixed(2)}%
            </span>
          </span>
        );
      })}
    </div>
  );
}
