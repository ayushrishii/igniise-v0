"use client";
import Sparkline from "../market/Sparkline";
import CountUp, { parseStat } from "./CountUp";

interface Kpi {
  label: string;
  value: string | number;
  delta?: string;
  trend?: "up" | "down" | "flat";
  note?: string;
  spark?: number[];
}

const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
  const r = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty("--mx", `${e.clientX - r.left}px`);
  e.currentTarget.style.setProperty("--my", `${e.clientY - r.top}px`);
};

/** A row of institutional KPI / stat cards. Values count up; cards carry a cursor gradient. */
export default function KpiCards({ items }: { items: Kpi[] }) {
  if (!Array.isArray(items) || items.length === 0) return null;
  return (
    <div
      data-testid="kpi-cards"
      className="my-10 grid grid-cols-2 lg:grid-cols-3 gap-px"
      style={{ background: "var(--hairline)" }}
    >
      {items.map((k, i) => {
        const color =
          k.trend === "up"
            ? "var(--signal-positive)"
            : k.trend === "down"
              ? "var(--signal-alert)"
              : "var(--text-muted)";
        const stat = parseStat(k.value);
        return (
          <div
            key={`${k.label}-${i}`}
            data-testid={`kpi-card-${i}`}
            onPointerMove={onMove}
            className="spotlight-card flex flex-col gap-2 p-5"
            style={{ background: "var(--surface-0)" }}
          >
            <span className="font-sans text-[10px] uppercase tracking-[0.16em] text-text-faint">
              {k.label}
            </span>
            <span className="font-display font-semibold text-[clamp(22px,2.4vw,30px)] tabular text-text-primary leading-none">
              {stat ? (
                <CountUp
                  value={stat.value}
                  decimals={stat.decimals}
                  prefix={stat.prefix}
                  suffix={stat.suffix}
                />
              ) : (
                k.value
              )}
            </span>
            <div className="flex items-center justify-between gap-2">
              {k.delta && (
                <span className="font-sans text-[12px] tabular" style={{ color }}>
                  {k.delta}
                </span>
              )}
              {k.note && (
                <span className="font-sans text-[10px] uppercase tracking-[0.12em] text-text-faint">
                  {k.note}
                </span>
              )}
            </div>
            {k.spark && k.spark.length > 1 && (
              <div className="mt-1">
                <Sparkline points={k.spark} color={color} width={120} height={26} animate />
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
