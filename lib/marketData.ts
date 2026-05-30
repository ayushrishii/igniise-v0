// ─── Macro Reading board ───────────────────────────────────────────────
//
// A curated macro snapshot — the same primary series an institutional desk
// pulls from FRED, ICE, and exchange feeds, read through a single lens:
// what it means for sovereign, multi-generational capital.
//
// This module is the source of truth for the home-page board. It is shaped
// deliberately so the static snapshot below can be swapped for a live feed
// (FRED / Alpha Vantage / exchange APIs) in the Data Integration phase
// without touching the presentation layer — see HANDOFF.md.

export type ReadingTone = "positive" | "negative" | "neutral";
export type ReadingDirection = "up" | "down" | "flat";

export interface MarketReading {
  /** stable id, also used as the React key */
  id: string;
  /** display label, e.g. "2s / 10s Curve" */
  label: string;
  /** taxonomy tag, e.g. "Rates" · "Policy" · "Energy" */
  category: string;
  /** numeric target — drives the count-up animation */
  value: number;
  prefix?: string;
  suffix?: string;
  /** decimals shown (also governs count-up formatting + thousands grouping) */
  decimals: number;
  /** small line beneath the value */
  sublabel: string;
  /** the move — tone is decoupled from sign (a wider spread is "negative"
   *  even though the number rose) so the board reads with judgment, not just math */
  delta: { text: string; direction: ReadingDirection; tone: ReadingTone };
  /** the editorial read — one line, the part a terminal will never give you */
  read: string;
  /** normalised trend shape for the sparkline (oldest → newest) */
  spark: number[];
}

export interface MarketBoard {
  /** ISO timestamp of the snapshot */
  asOf: string;
  /** human label, e.g. "30 May 2026" */
  asOfLabel: string;
  readings: MarketReading[];
}

// Figures as of 30 May 2026, close of prior session. Sourced from the public
// primary series (FRED T10Y2Y / DFEDTARU, ICE BofA C0A0 OAS, exchange Brent &
// gold, ICE DXY). Verified late May 2026.
export const macroBoard: MarketBoard = {
  asOf: "2026-05-30T00:00:00Z",
  asOfLabel: "30 May 2026",
  readings: [
    {
      id: "fed-funds",
      label: "Fed Funds",
      category: "Policy",
      value: 4.5,
      suffix: "%",
      decimals: 2,
      sublabel: "Upper bound · range 4.25–4.50",
      delta: { text: "Held since Dec ’24", direction: "flat", tone: "neutral" },
      read: "Higher-for-longer holds. Two cuts priced into the second half — the path, not the level, is the trade.",
      spark: [5.5, 5.5, 5.25, 5.0, 4.75, 4.5, 4.5, 4.5, 4.5, 4.5, 4.5, 4.5],
    },
    {
      id: "curve-2s10s",
      label: "2s / 10s Curve",
      category: "Rates",
      value: 49,
      prefix: "+",
      suffix: " bp",
      decimals: 0,
      sublabel: "10Y 4.56 · 2Y 4.13",
      delta: { text: "+62 bp from inversion", direction: "up", tone: "neutral" },
      read: "Disinverted, but flat. A late-cycle signature — the recession clock resets, it does not stop.",
      spark: [-48, -41, -33, -26, -18, -9, -2, 8, 19, 31, 41, 49],
    },
    {
      id: "brent",
      label: "Brent Crude",
      category: "Energy",
      value: 91.37,
      prefix: "$",
      decimals: 2,
      sublabel: "Front-month · USD / bbl",
      delta: { text: "−16.8% MTD", direction: "down", tone: "negative" },
      read: "The Hormuz risk premium is unwinding in real time. The Strait spread we mapped is collapsing into the read.",
      spark: [110, 112, 109, 108, 106, 104, 103, 101, 99, 96, 93, 91.37],
    },
    {
      id: "gold",
      label: "Gold",
      category: "Metals",
      value: 4521,
      prefix: "$",
      decimals: 0,
      sublabel: "Spot · USD / oz",
      delta: { text: "+36% YoY", direction: "up", tone: "positive" },
      read: "The sovereign hedge bid will not quit. When trust in paper thins, the oldest reserve asset re-rates.",
      spark: [3313, 3380, 3520, 3690, 3810, 3960, 4080, 4220, 4310, 4400, 4480, 4521],
    },
    {
      id: "dxy",
      label: "US Dollar · DXY",
      category: "FX",
      value: 98.89,
      decimals: 2,
      sublabel: "ICE Dollar Index",
      delta: { text: "−0.4% YoY", direction: "down", tone: "neutral" },
      read: "The reserve premium erodes at the margin. Détente softens the dollar; the structural question stays open.",
      spark: [104.1, 103.6, 103.0, 102.2, 101.5, 100.8, 100.3, 99.9, 99.6, 99.3, 99.1, 98.89],
    },
    {
      id: "ig-oas",
      label: "IG Credit · OAS",
      category: "Credit",
      value: 80,
      suffix: " bp",
      decimals: 0,
      sublabel: "ICE BofA US Corporate",
      delta: { text: "Near multi-decade tights", direction: "flat", tone: "negative" },
      read: "Credit is priced for perfection. At these spreads the market is paid almost nothing to be wrong.",
      spark: [121, 116, 110, 104, 99, 95, 91, 88, 85, 83, 81, 80],
    },
  ],
};

/** Format a numeric value with the reading's prefix / suffix / grouping. */
export function formatReadingValue(
  n: number,
  r: Pick<MarketReading, "prefix" | "suffix" | "decimals">
): string {
  const num = n.toLocaleString("en-US", {
    minimumFractionDigits: r.decimals,
    maximumFractionDigits: r.decimals,
  });
  return `${r.prefix ?? ""}${num}${r.suffix ?? ""}`;
}
