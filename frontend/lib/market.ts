// Live market intelligence — types, formatting, and server-side fetch helpers.

export interface Reading {
  symbol: string;
  label: string;
  group: string;
  desc: string;
  fmt: "index" | "fx" | "commodity" | "rate" | "crypto" | string;
  price: number;
  prevClose: number;
  change: number;
  changePct: number;
  dayHigh: number | null;
  dayLow: number | null;
  w52High: number | null;
  w52Low: number | null;
  currency: string;
  marketState: string | null;
  spark: number[];
  stale: boolean;
}

export interface MarketGroup {
  name: string;
  rows: Reading[];
}

export interface MarketData {
  asOf: string;
  live: boolean;
  coverage: number;
  advancers: number;
  decliners: number;
  breadth: string;
  groups: MarketGroup[];
  readings: Reading[];
}

export interface MarketRead {
  date: string;
  headline: string;
  dek: string;
  body: string;
  model: string;
  source: string;
  breadth: string;
  generatedAt: string;
}

const INTERNAL = process.env.BACKEND_INTERNAL_URL ?? "http://localhost:8001";

export async function fetchMarket(): Promise<MarketData | null> {
  try {
    const res = await fetch(`${INTERNAL}/api/market`, { cache: "no-store" });
    if (!res.ok) return null;
    return (await res.json()) as MarketData;
  } catch {
    return null;
  }
}

export async function fetchRead(): Promise<MarketRead | null> {
  // Short timeout: when the daily read is cached this returns instantly and is
  // server-rendered. On a cold cache it times out and the client composes it.
  try {
    const ctrl = new AbortController();
    const t = setTimeout(() => ctrl.abort(), 2800);
    const res = await fetch(`${INTERNAL}/api/market/read`, {
      cache: "no-store",
      signal: ctrl.signal,
    });
    clearTimeout(t);
    if (!res.ok) return null;
    return (await res.json()) as MarketRead;
  } catch {
    return null;
  }
}

export function formatPrice(price: number, fmt: string): string {
  switch (fmt) {
    case "fx":
      return price.toFixed(4);
    case "rate":
      return `${price.toFixed(2)}%`;
    case "crypto":
      return price.toLocaleString("en-US", { maximumFractionDigits: 0 });
    case "commodity":
    case "index":
    default:
      return price.toLocaleString("en-US", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      });
  }
}

export function formatPct(pct: number): string {
  return `${pct >= 0 ? "+" : ""}${pct.toFixed(2)}%`;
}

export function signalColor(pct: number): string {
  if (pct > 0) return "var(--signal-positive)";
  if (pct < 0) return "var(--signal-alert)";
  return "var(--text-muted)";
}

export function timeOf(iso: string): string {
  try {
    return new Date(iso).toLocaleTimeString("en-GB", {
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return "—";
  }
}
