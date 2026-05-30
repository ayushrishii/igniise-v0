"use client";
import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";

interface Pt {
  x: string | number;
  y: number;
}
interface ChartConfig {
  symbol?: string;
  range?: string;
  interval?: string;
  title?: string;
  caption?: string;
  kind?: "line" | "area" | "bar";
  points?: Pt[];
  color?: string;
}

const W = 720,
  H = 232,
  PAD_L = 8,
  PAD_R = 8,
  PAD_T = 16,
  PAD_B = 22;

/** Embeddable institutional chart — live (Yahoo via /api/market/history) or author data. */
export default function IntelChart(cfg: ChartConfig) {
  const [points, setPoints] = useState<Pt[] | null>(cfg.points ?? null);
  const [loading, setLoading] = useState(Boolean(cfg.symbol) && !cfg.points);
  const [hi, setHi] = useState<number | null>(null);

  useEffect(() => {
    if (!cfg.symbol) return;
    let alive = true;
    const url = `/api/market/history?symbol=${encodeURIComponent(cfg.symbol)}&range=${cfg.range || "6mo"}&interval=${cfg.interval || "1d"}`;
    fetch(url, { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (!alive) return;
        if (d?.points) setPoints(d.points.map((p: { t: number; c: number }) => ({ x: p.t, y: p.c })));
        setLoading(false);
      })
      .catch(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
  }, [cfg.symbol, cfg.range, cfg.interval]);

  const kind = cfg.kind || "area";
  const accent = cfg.color || "var(--accent)";

  const geom = useMemo(() => {
    const pts = points || [];
    if (pts.length < 2) return null;
    const ys = pts.map((p) => p.y);
    const min = Math.min(...ys),
      max = Math.max(...ys),
      span = max - min || 1;
    const innerW = W - PAD_L - PAD_R,
      innerH = H - PAD_T - PAD_B;
    const coords = pts.map((p, i) => ({
      x: PAD_L + (i / (pts.length - 1)) * innerW,
      y: PAD_T + (1 - (p.y - min) / span) * innerH,
      p,
    }));
    let line = "";
    coords.forEach((c, i) => (line += `${i === 0 ? "M" : "L"}${c.x.toFixed(1)},${c.y.toFixed(1)} `));
    const area = `${line}L${(W - PAD_R).toFixed(1)},${H - PAD_B} L${PAD_L},${H - PAD_B} Z`;
    return { coords, line: line.trim(), area, min, max };
  }, [points]);

  const fmtX = (x: string | number) =>
    typeof x === "number"
      ? new Date(x * 1000).toLocaleDateString("en-GB", { day: "2-digit", month: "short" })
      : String(x);
  const fmtY = (v: number) => v.toLocaleString("en-US", { maximumFractionDigits: 2 });
  const axis: React.CSSProperties = { fontSize: "9px", fontFamily: "var(--font-sans, sans-serif)" };

  return (
    <figure data-testid="intel-chart" className="my-10 border p-5 md:p-6" style={{ borderColor: "var(--hairline)", background: "var(--surface-0)" }}>
      {(cfg.title || cfg.symbol) && (
        <div className="flex items-baseline justify-between mb-4">
          <figcaption className="font-display font-semibold text-[clamp(15px,1.6vw,19px)] tracking-tight text-text-primary">
            {cfg.title || cfg.symbol}
          </figcaption>
          {cfg.symbol && (
            <span className="font-sans text-[10px] uppercase tracking-[0.14em] text-accent">Live</span>
          )}
        </div>
      )}
      <div className="relative w-full flex items-center justify-center" style={{ aspectRatio: `${W} / ${H}` }}>
        {loading ? (
          <div data-testid="chart-skeleton" className="shimmer absolute inset-0 rounded-sm" aria-label="Loading chart" />
        ) : !geom ? (
          <span className="font-sans text-[12px] text-text-faint">Data unavailable.</span>
        ) : (
          <svg
            width="100%"
            height="100%"
            viewBox={`0 0 ${W} ${H}`}
            preserveAspectRatio="none"
            className="block touch-none"
            onPointerMove={(e) => {
              const r = e.currentTarget.getBoundingClientRect();
              const x = ((e.clientX - r.left) / r.width) * W;
              let n = 0,
                best = 1e9;
              geom.coords.forEach((c, i) => {
                const d = Math.abs(c.x - x);
                if (d < best) {
                  best = d;
                  n = i;
                }
              });
              setHi(n);
            }}
            onPointerLeave={() => setHi(null)}
          >
            <defs>
              <linearGradient id={`ic-${accent.replace(/[^a-z]/gi, "")}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={accent} stopOpacity="0.16" />
                <stop offset="100%" stopColor={accent} stopOpacity="0" />
              </linearGradient>
            </defs>
            {kind !== "bar" ? (
              <>
                {kind === "area" && (
                  <motion.path
                    d={geom.area}
                    fill={`url(#ic-${accent.replace(/[^a-z]/gi, "")})`}
                    initial={{ opacity: 0 }}
                    whileInView={{ opacity: 1 }}
                    viewport={{ once: true, amount: 0.3 }}
                    transition={{ duration: 1, delay: 0.45, ease: [0.16, 1, 0.3, 1] }}
                  />
                )}
                <motion.path
                  data-testid="intel-chart-path"
                  d={geom.line}
                  fill="none"
                  stroke={accent}
                  strokeWidth="1.75"
                  strokeLinejoin="round"
                  strokeLinecap="round"
                  initial={{ pathLength: 0, opacity: 0 }}
                  whileInView={{ pathLength: 1, opacity: 1 }}
                  viewport={{ once: true, amount: 0.3 }}
                  transition={{ duration: 1.7, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
                />
              </>
            ) : (
              geom.coords.map((c, i) => {
                const bw = Math.max(2, ((W - PAD_L - PAD_R) / geom.coords.length) * 0.6);
                return (
                  <motion.rect
                    key={i}
                    x={c.x - bw / 2}
                    y={c.y}
                    width={bw}
                    height={H - PAD_B - c.y}
                    fill={accent}
                    opacity="0.85"
                    initial={{ scaleY: 0 }}
                    whileInView={{ scaleY: 1 }}
                    viewport={{ once: true, amount: 0.3 }}
                    transition={{ duration: 0.7, delay: i * 0.025, ease: [0.16, 1, 0.3, 1] }}
                    style={{ transformBox: "fill-box", transformOrigin: "center bottom" }}
                  />
                );
              })
            )}
            {hi != null && geom.coords[hi] && (
              <g>
                <line x1={geom.coords[hi]!.x} y1={PAD_T} x2={geom.coords[hi]!.x} y2={H - PAD_B} stroke="var(--text-faint)" strokeWidth="1" strokeDasharray="3 3" />
                <circle cx={geom.coords[hi]!.x} cy={geom.coords[hi]!.y} r="4" fill={accent} stroke="var(--surface-0)" strokeWidth="1.5" />
              </g>
            )}
            <text x={PAD_L} y={PAD_T - 4} style={axis} fill="var(--text-faint)">{fmtY(geom.max)}</text>
            <text x={PAD_L} y={H - PAD_B + 14} style={axis} fill="var(--text-faint)">{fmtY(geom.min)}</text>
          </svg>
        )}
      </div>
      <div className="flex items-center justify-between mt-3">
        <span className="font-sans text-[10px] uppercase tracking-[0.12em] text-text-faint">
          {points && points[0] ? fmtX(points[0].x) : ""}
        </span>
        {hi != null && points && points[hi] && (
          <span className="font-sans text-[11px] tabular text-text-primary">
            {fmtX(points[hi]!.x)} · {fmtY(points[hi]!.y)}
          </span>
        )}
        <span className="font-sans text-[10px] uppercase tracking-[0.12em] text-text-faint">
          {points && points.length ? fmtX(points[points.length - 1]!.x) : ""}
        </span>
      </div>
      {cfg.caption && <p className="mt-2 font-sans text-[11px] text-text-muted">{cfg.caption}</p>}
    </figure>
  );
}
