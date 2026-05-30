"use client";
import { useCallback, useEffect, useMemo, useState } from "react";
import { formatPct, formatPrice, signalColor, type Reading } from "@/lib/market";

interface HistPoint {
  t: number;
  c: number;
}
interface HistData {
  points: HistPoint[];
  w52High: number | null;
  w52Low: number | null;
  currency: string;
}

const RANGES: { key: string; label: string; range: string; interval: string }[] = [
  { key: "1D", label: "1D", range: "1d", interval: "5m" },
  { key: "1M", label: "1M", range: "1mo", interval: "1d" },
  { key: "6M", label: "6M", range: "6mo", interval: "1d" },
  { key: "1Y", label: "1Y", range: "1y", interval: "1wk" },
];

export default function InstrumentDetail({
  reading,
  onClose,
}: {
  reading: Reading;
  onClose: () => void;
}) {
  const [rangeKey, setRangeKey] = useState("1M");
  const [data, setData] = useState<HistData | null>(null);
  const [loading, setLoading] = useState(true);
  const [hover, setHover] = useState<HistPoint | null>(null);

  const color = signalColor(reading.changePct);
  const active = RANGES.find((r) => r.key === rangeKey) ?? RANGES[1]!;

  useEffect(() => {
    let alive = true;
    setLoading(true);
    const url = `/api/market/history?symbol=${encodeURIComponent(reading.symbol)}&range=${active.range}&interval=${active.interval}`;
    fetch(url, { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (alive) {
          setData(d);
          setLoading(false);
        }
      })
      .catch(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
  }, [reading.symbol, active.range, active.interval]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [onClose]);

  const fmtTime = useCallback(
    (t: number) => {
      const d = new Date(t * 1000);
      if (active.range === "1d" || active.range === "5d")
        return d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
      return d.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "2-digit" });
    },
    [active.range]
  );

  const rangePos =
    data?.w52High != null && data?.w52Low != null && data.w52High > data.w52Low
      ? Math.max(0, Math.min(1, (reading.price - data.w52Low) / (data.w52High - data.w52Low)))
      : null;

  return (
    <div
      data-testid="instrument-detail"
      className="fixed inset-0 z-40 flex items-center justify-center p-4 md:p-8"
      style={{ background: "rgba(2,6,14,0.55)", backdropFilter: "blur(6px)" }}
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[760px] max-h-[92vh] overflow-y-auto p-7 md:p-9 border relative"
        style={{ borderColor: "var(--hairline-accent)", background: "var(--surface-0)" }}
      >
        <button
          type="button"
          data-testid="detail-close"
          onClick={onClose}
          aria-label="Close"
          className="absolute top-5 right-5 font-sans text-[12px] uppercase tracking-[0.14em] text-text-muted hover:text-accent transition-colors"
        >
          Close ✕
        </button>

        {/* Header */}
        <div className="flex items-baseline gap-4 mb-1">
          <h3 className="font-display font-semibold text-[clamp(22px,2.5vw,30px)] tracking-tight text-text-primary">
            {reading.label}
          </h3>
          <span className="font-sans text-[11px] uppercase tracking-[0.16em] text-text-faint">
            {reading.symbol}
          </span>
        </div>
        <div className="flex items-baseline gap-4 mb-6">
          <span className="font-sans text-[28px] tabular text-text-primary">
            {formatPrice(hover ? hover.c : reading.price, reading.fmt)}
          </span>
          <span className="font-sans text-[15px] tabular" style={{ color }}>
            {formatPct(reading.changePct)}
          </span>
          {hover && (
            <span className="font-sans text-[11px] uppercase tracking-[0.14em] text-text-faint ml-auto">
              {fmtTime(hover.t)}
            </span>
          )}
        </div>

        {/* Range toggles */}
        <div className="flex gap-1 mb-4">
          {RANGES.map((r) => (
            <button
              key={r.key}
              type="button"
              data-testid={`range-${r.key}`}
              onClick={() => setRangeKey(r.key)}
              className={`px-3 py-1.5 font-sans text-[11px] uppercase tracking-[0.12em] border transition-colors ${
                rangeKey === r.key ? "text-accent" : "text-text-muted hover:text-text-primary"
              }`}
              style={{ borderColor: rangeKey === r.key ? "var(--accent)" : "var(--hairline)" }}
            >
              {r.label}
            </button>
          ))}
        </div>

        {/* Chart */}
        <div className="h-[260px] flex items-center justify-center">
          {loading ? (
            <span className="font-sans text-[12px] text-text-faint">Loading history…</span>
          ) : data && data.points.length > 1 ? (
            <LineChart points={data.points} color={color} onHover={setHover} fmtTime={fmtTime} />
          ) : (
            <span className="font-sans text-[12px] text-text-faint">History unavailable for this instrument.</span>
          )}
        </div>

        {/* 52-week range */}
        {rangePos != null && data && (
          <div className="mt-7 pt-5 border-t" style={{ borderColor: "var(--hairline)" }}>
            <div className="flex items-center justify-between mb-2">
              <span className="font-sans text-[10px] uppercase tracking-[0.16em] text-text-faint">52-week range</span>
            </div>
            <div className="flex items-center gap-3">
              <span className="font-sans text-[12px] tabular text-text-muted">{formatPrice(data.w52Low!, reading.fmt)}</span>
              <div className="relative flex-1 h-[3px]" style={{ background: "var(--hairline)" }}>
                <span
                  className="absolute top-1/2 w-[9px] h-[9px] rounded-full"
                  style={{ left: `${rangePos * 100}%`, background: color, transform: "translate(-50%,-50%)" }}
                />
              </div>
              <span className="font-sans text-[12px] tabular text-text-muted">{formatPrice(data.w52High!, reading.fmt)}</span>
            </div>
          </div>
        )}

        <p className="mt-6 font-sans text-[10px] uppercase tracking-[0.14em] text-text-faint">
          {reading.desc} · Delayed where exchange terms require · No reading is investment advice.
        </p>
      </div>
    </div>
  );
}

function LineChart({
  points,
  color,
  onHover,
  fmtTime,
}: {
  points: HistPoint[];
  color: string;
  onHover: (p: HistPoint | null) => void;
  fmtTime: (t: number) => string;
}) {
  const W = 680;
  const H = 240;
  const PAD = 8;

  const { line, area, coords, min, max } = useMemo(() => {
    const vals = points.map((p) => p.c);
    const min = Math.min(...vals);
    const max = Math.max(...vals);
    const span = max - min || 1;
    const stepX = (W - PAD * 2) / (points.length - 1);
    const coords = points.map((p, i) => {
      const x = PAD + i * stepX;
      const y = PAD + (1 - (p.c - min) / span) * (H - PAD * 2);
      return { x, y, p };
    });
    let d = "";
    coords.forEach((c, i) => {
      d += `${i === 0 ? "M" : "L"}${c.x.toFixed(1)},${c.y.toFixed(1)} `;
    });
    const area = `${d}L${(W - PAD).toFixed(1)},${H} L${PAD},${H} Z`;
    return { line: d.trim(), area, coords, min, max };
  }, [points]);

  const [hx, setHx] = useState<number | null>(null);

  const onMove = (e: React.PointerEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * W;
    let nearest = coords[0]!;
    for (const c of coords) if (Math.abs(c.x - x) < Math.abs(nearest.x - x)) nearest = c;
    setHx(nearest.x);
    onHover(nearest.p);
  };

  const leave = () => {
    setHx(null);
    onHover(null);
  };

  const hoverY = hx != null ? coords.find((c) => c.x === hx)?.y : null;

  return (
    <svg
      width="100%"
      viewBox={`0 0 ${W} ${H}`}
      className="overflow-visible touch-none"
      onPointerMove={onMove}
      onPointerLeave={leave}
      role="img"
      aria-label={`Price chart, range ${formatNum(min)} to ${formatNum(max)}`}
    >
      <defs>
        <linearGradient id="detail-grad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.16" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={area} fill="url(#detail-grad)" />
      <path d={line} fill="none" stroke={color} strokeWidth="1.75" strokeLinejoin="round" strokeLinecap="round" />
      {hx != null && hoverY != null && (
        <g>
          <line x1={hx} y1={PAD} x2={hx} y2={H - PAD} stroke="var(--text-faint)" strokeWidth="1" strokeDasharray="3 3" />
          <circle cx={hx} cy={hoverY} r="4" fill={color} stroke="var(--surface-0)" strokeWidth="1.5" />
        </g>
      )}
    </svg>
  );
}

function formatNum(n: number): string {
  return n.toLocaleString("en-US", { maximumFractionDigits: 2 });
}
