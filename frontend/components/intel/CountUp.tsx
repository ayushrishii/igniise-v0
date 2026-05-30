"use client";
import { useEffect, useRef, useState } from "react";
import { useInView, useSpring, useMotionValueEvent } from "framer-motion";

/** Parse a display stat like "$99.0", "13,542.66", "0.781", "4.45%" into parts. */
export function parseStat(
  raw: string | number
): { value: number; decimals: number; prefix: string; suffix: string } | null {
  const str = String(raw).trim();
  const m = str.match(/^([^\d.-]*)(-?[\d,]*\.?\d+)(.*)$/);
  if (!m) return null;
  const prefix = m[1] ?? "";
  const numStr = (m[2] ?? "").replace(/,/g, "");
  const suffix = m[3] ?? "";
  const value = parseFloat(numStr);
  if (Number.isNaN(value)) return null;
  const decimals = numStr.includes(".") ? numStr.split(".")[1]!.length : 0;
  return { value, decimals, prefix, suffix };
}

interface Props {
  value: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  className?: string;
}

/** Springs a tabular number from 0 → value once it scrolls into view. */
export default function CountUp({ value, decimals = 0, prefix = "", suffix = "", className }: Props) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.4 });
  const [reduced, setReduced] = useState(false);
  const spring = useSpring(0, { stiffness: 60, damping: 30 });

  const fmt = (n: number) =>
    n.toLocaleString("en-US", { minimumFractionDigits: decimals, maximumFractionDigits: decimals });

  // SSR + first client render both produce fmt(0) → no hydration mismatch.
  const [disp, setDisp] = useState(() => fmt(0));

  useEffect(() => {
    setReduced(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }, []);

  useEffect(() => {
    if (reduced) {
      setDisp(fmt(value));
      return;
    }
    if (inView) spring.set(value);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inView, value, reduced]);

  useMotionValueEvent(spring, "change", (v) => setDisp(fmt(v)));

  return (
    <span ref={ref} className={className}>
      {prefix}
      {disp}
      {suffix}
    </span>
  );
}
