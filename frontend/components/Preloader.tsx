"use client";
import { useEffect, useRef, useState } from "react";

const READINGS = [
  { label: "SMI", target: 13542.66, decimals: 2, suffix: "" },
  { label: "USD/CHF", target: 0.7807, decimals: 4, suffix: "" },
  { label: "GOLD", target: 4569.9, decimals: 2, suffix: "" },
  { label: "US 10Y", target: 4.45, decimals: 2, suffix: "%" },
];

/** First-visit-per-session cinematic intro: live values settle, then a curtain wipe. */
export default function Preloader() {
  const [show, setShow] = useState(true);
  const [leaving, setLeaving] = useState(false);
  const [play, setPlay] = useState(false);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let done = false;
    try {
      done = sessionStorage.getItem("igniise_calibrated") === "1";
    } catch {
      /* storage blocked — treat as fresh */
    }
    if (reduced || done) {
      setShow(false);
      return;
    }
    try {
      sessionStorage.setItem("igniise_calibrated", "1");
    } catch {
      /* ignore */
    }
    setPlay(true);
    const finish = () => setShow(false);
    const leave = () => setLeaving(true);
    const t1 = setTimeout(leave, 1550);
    const t2 = setTimeout(finish, 2250);
    const skip = () => {
      setLeaving(true);
      window.setTimeout(finish, 500);
    };
    window.addEventListener("pointerdown", skip);
    window.addEventListener("keydown", skip);
    window.addEventListener("wheel", skip, { passive: true });
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      window.removeEventListener("pointerdown", skip);
      window.removeEventListener("keydown", skip);
      window.removeEventListener("wheel", skip);
    };
  }, []);

  if (!show) return null;

  return (
    <div
      className={`preloader ${leaving ? "preloader-leaving" : ""}`}
      role="status"
      aria-label="Calibrating"
    >
      <div className="flex flex-col items-center gap-8 px-6">
        <div className="preloader-fade flex items-center gap-8 md:gap-12">
          {READINGS.map((r) => (
            <Roll key={r.label} {...r} play={play} />
          ))}
        </div>
        <div className="preloader-meridian" />
        <div className="preloader-word font-display font-bold text-[34px] md:text-[42px] text-white">
          igniise
        </div>
        <div className="preloader-fade font-sans text-[10px] uppercase tracking-[0.28em] text-white/35">
          Establishing the reading
        </div>
      </div>
    </div>
  );
}

function Roll({
  label,
  target,
  decimals,
  suffix,
  play,
}: {
  label: string;
  target: number;
  decimals: number;
  suffix: string;
  play: boolean;
}) {
  const [val, setVal] = useState(target * 0.35);
  const raf = useRef(0);

  useEffect(() => {
    if (!play) return;
    const dur = 1000;
    const start = performance.now();
    const from = target * (0.4 + Math.random() * 0.4);
    const step = (now: number) => {
      const e = Math.min(1, (now - start) / dur);
      const eased = 1 - Math.pow(1 - e, 3);
      const jitter = (1 - eased) * target * 0.06 * (Math.random() - 0.5);
      setVal(e >= 1 ? target : from + (target - from) * eased + jitter);
      if (e < 1) raf.current = requestAnimationFrame(step);
      else setVal(target);
    };
    raf.current = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf.current);
  }, [play, target]);

  return (
    <div className="flex flex-col items-center gap-2">
      <span className="font-sans text-[9px] md:text-[10px] uppercase tracking-[0.2em] text-white/40">
        {label}
      </span>
      <span className="font-sans tabular text-[15px] md:text-[18px] text-[#e8edf8]">
        {val.toLocaleString("en-US", {
          minimumFractionDigits: decimals,
          maximumFractionDigits: decimals,
        })}
        {suffix}
      </span>
    </div>
  );
}
