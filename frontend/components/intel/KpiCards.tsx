import Sparkline from "../market/Sparkline";

interface Kpi {
  label: string;
  value: string | number;
  delta?: string;
  trend?: "up" | "down" | "flat";
  note?: string;
  spark?: number[];
}

/** A row of institutional KPI / stat cards. */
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
        return (
          <div
            key={i}
            data-testid={`kpi-card-${i}`}
            className="p-5 flex flex-col gap-2"
            style={{ background: "var(--surface-0)" }}
          >
            <span className="font-sans text-[10px] uppercase tracking-[0.16em] text-text-faint">
              {k.label}
            </span>
            <span className="font-display font-semibold text-[clamp(22px,2.4vw,30px)] tabular text-text-primary leading-none">
              {k.value}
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
                <Sparkline points={k.spark} color={color} width={120} height={26} animate={false} />
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
