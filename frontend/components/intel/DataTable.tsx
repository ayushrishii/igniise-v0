"use client";
import { useMemo, useState } from "react";
import CountUp from "./CountUp";

interface Col {
  key: string;
  label: string;
  align?: "left" | "right";
  heat?: boolean;
  bar?: boolean;
  format?: "number" | "pct" | "text";
}
interface Props {
  columns: Col[];
  rows: Record<string, string | number>[];
  caption?: string;
}

/** Institutional data table — sortable, with heat-map cells and in-cell mini bars. */
export default function DataTable({ columns, rows, caption }: Props) {
  const [sort, setSort] = useState<{ key: string; dir: 1 | -1 } | null>(null);

  const sorted = useMemo(() => {
    if (!sort) return rows;
    const copy = [...rows];
    copy.sort((a, b) => {
      const av = a[sort.key];
      const bv = b[sort.key];
      if (typeof av === "number" && typeof bv === "number") return (av - bv) * sort.dir;
      return String(av).localeCompare(String(bv)) * sort.dir;
    });
    return copy;
  }, [rows, sort]);

  const ranges = useMemo(() => {
    const r: Record<string, { min: number; max: number }> = {};
    columns.forEach((c) => {
      if (c.heat || c.bar) {
        const vals = rows.map((row) => Number(row[c.key])).filter((v) => !Number.isNaN(v));
        if (vals.length) r[c.key] = { min: Math.min(...vals), max: Math.max(...vals) };
      }
    });
    return r;
  }, [columns, rows]);

  const fmt = (v: string | number, c: Col) => {
    if (c.format === "pct") return `${Number(v) >= 0 ? "+" : ""}${Number(v).toFixed(2)}%`;
    if (c.format === "number") return Number(v).toLocaleString("en-US", { maximumFractionDigits: 2 });
    return String(v);
  };

  return (
    <figure data-testid="data-table" className="my-10 overflow-x-auto border" style={{ borderColor: "var(--hairline)" }}>
      <table className="w-full border-collapse">
        <thead>
          <tr>
            {columns.map((c) => (
              <th
                key={c.key}
                onClick={() => setSort((s) => (s && s.key === c.key ? { key: c.key, dir: s.dir === 1 ? -1 : 1 } : { key: c.key, dir: 1 }))}
                className="sticky top-0 px-4 py-2.5 font-sans text-[10px] uppercase tracking-[0.14em] text-text-muted whitespace-nowrap cursor-pointer select-none"
                style={{ textAlign: c.align || "left", background: "var(--surface-1)" }}
              >
                {c.label}
                {sort?.key === c.key ? (sort.dir === 1 ? " ▲" : " ▼") : ""}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {sorted.map((row) => (
            <tr key={JSON.stringify(row)} className="border-t" style={{ borderColor: "var(--hairline)" }}>
              {columns.map((c) => {
                const v = row[c.key] ?? "";
                const num = Number(v);
                const rg = ranges[c.key];
                let bg = "transparent";
                if (c.heat && rg && !Number.isNaN(num)) {
                  const pos = num >= 0;
                  const t = (num - rg.min) / (rg.max - rg.min || 1);
                  const intensity = Math.round(Math.abs(t - 0.5) * 40 + 8);
                  bg = `color-mix(in srgb, ${pos ? "var(--signal-positive)" : "var(--signal-alert)"} ${intensity}%, transparent)`;
                }
                return (
                  <td
                    key={c.key}
                    className="px-4 py-2.5 font-sans text-[13px] tabular text-text-primary"
                    style={{ textAlign: c.align || "left", background: bg }}
                  >
                    <div className="flex items-center gap-2" style={{ justifyContent: c.align === "right" ? "flex-end" : "flex-start" }}>
                      {c.bar && rg && !Number.isNaN(num) && (
                        <span
                          className="inline-block h-[6px] rounded-sm shrink-0"
                          style={{ width: `${Math.max(4, ((num - rg.min) / (rg.max - rg.min || 1)) * 56)}px`, background: "var(--accent)" }}
                        />
                      )}
                      {(c.format === "number" || c.format === "pct") && !Number.isNaN(num) ? (
                        <CountUp
                          value={num}
                          decimals={c.format === "pct" ? 2 : Number.isInteger(num) ? 0 : 2}
                          prefix={c.format === "pct" && num >= 0 ? "+" : ""}
                          suffix={c.format === "pct" ? "%" : ""}
                        />
                      ) : (
                        <span>{fmt(v, c)}</span>
                      )}
                    </div>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
      {caption && <figcaption className="px-4 py-2.5 font-sans text-[11px] text-text-muted">{caption}</figcaption>}
    </figure>
  );
}
