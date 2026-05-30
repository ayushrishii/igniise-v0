"use client";
import { useId, useMemo } from "react";

interface SparklineProps {
  points: number[];
  color: string;
  width?: number;
  height?: number;
  fill?: boolean;
  animate?: boolean;
}

/** Lightweight SVG sparkline with a one-time draw animation + soft area fill. */
export default function Sparkline({
  points,
  color,
  width = 108,
  height = 30,
  fill = true,
  animate = true,
}: SparklineProps) {
  const gid = useId().replace(/:/g, "");

  const { line, area, len } = useMemo(() => {
    const pts = points.length >= 2 ? points : [points[0] ?? 0, points[0] ?? 0];
    const min = Math.min(...pts);
    const max = Math.max(...pts);
    const span = max - min || 1;
    const stepX = width / (pts.length - 1);

    const coords: Array<[number, number]> = pts.map((p, i) => {
      const x = i * stepX;
      const y = height - ((p - min) / span) * (height - 5) - 2.5;
      return [x, y];
    });

    let d = "";
    coords.forEach(([x, y], i) => {
      d += `${i === 0 ? "M" : "L"}${x.toFixed(2)},${y.toFixed(2)} `;
    });

    let total = 0;
    let prev: [number, number] | null = null;
    for (const c of coords) {
      if (prev) total += Math.hypot(c[0] - prev[0], c[1] - prev[1]);
      prev = c;
    }

    const areaPath = `${d}L${width.toFixed(2)},${height} L0,${height} Z`;
    return { line: d.trim(), area: areaPath, len: Math.ceil(total) || 1 };
  }, [points, width, height]);

  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      className="overflow-visible block"
      aria-hidden="true"
    >
      {fill && (
        <>
          <defs>
            <linearGradient id={`spk-${gid}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={color} stopOpacity="0.20" />
              <stop offset="100%" stopColor={color} stopOpacity="0" />
            </linearGradient>
          </defs>
          <path d={area} fill={`url(#spk-${gid})`} />
        </>
      )}
      <path
        className={animate ? "spark-path" : undefined}
        d={line}
        fill="none"
        stroke={color}
        strokeWidth="1.5"
        strokeLinejoin="round"
        strokeLinecap="round"
        style={animate ? ({ ["--spk-len" as string]: `${len}` } as React.CSSProperties) : undefined}
      />
    </svg>
  );
}
