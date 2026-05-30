"use client";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import ParticleField from "./ParticleField";
import { LOGO_PATHS, LOGO_VIEWBOX } from "./Logo";

const EASE = [0.16, 1, 0.3, 1] as const;
const LOGO_W = 232;
const LOGO_H = Math.round((LOGO_W / LOGO_VIEWBOX.w) * LOGO_VIEWBOX.h);

/**
 * First-visit-per-session intro: an interactive particle field settles while the
 * igniise logo resolves out of blur, then the whole curtain slides up.
 * Skippable on any interaction; bypassed entirely under reduced-motion / repeat visits.
 */
export default function Preloader() {
  const [show, setShow] = useState(true);
  const [dark, setDark] = useState(false);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setDark(window.matchMedia("(prefers-color-scheme: dark)").matches);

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

    const finish = () => setShow(false);
    const t = setTimeout(finish, 2600);
    const skip = () => {
      clearTimeout(t);
      finish();
    };
    window.addEventListener("pointerdown", skip);
    window.addEventListener("keydown", skip);
    window.addEventListener("wheel", skip, { passive: true });
    return () => {
      clearTimeout(t);
      window.removeEventListener("pointerdown", skip);
      window.removeEventListener("keydown", skip);
      window.removeEventListener("wheel", skip);
    };
  }, []);

  const particleColors = dark
    ? ["#628be4", "#7da0ed", "#eef2fb"]
    : ["#18206f", "#628be4", "#9db6ee"];

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          key="preloader"
          data-testid="preloader-overlay"
          className="preloader"
          initial={{ opacity: 1 }}
          exit={{ y: "-100%", transition: { duration: 0.95, ease: EASE } }}
          role="status"
          aria-label="Loading igniise"
        >
          <ParticleField colors={particleColors} />

          <div className="relative z-10 flex flex-col items-center gap-7 px-6">
            <motion.svg
              width={LOGO_W}
              height={LOGO_H}
              viewBox={`0 0 ${LOGO_VIEWBOX.w} ${LOGO_VIEWBOX.h}`}
              fill="none"
              aria-hidden="true"
              initial={{ opacity: 0, scale: 0.94, filter: "blur(14px)" }}
              animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
              transition={{ duration: 1.3, delay: 0.25, ease: EASE }}
            >
              {LOGO_PATHS.map((d, i) => (
                <path key={i} d={d} fill="#eef2fb" />
              ))}
            </motion.svg>

            <motion.div
              className="preloader-line"
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ duration: 1.1, delay: 0.5, ease: EASE }}
            />

            <motion.p
              className="font-sans text-[10px] uppercase tracking-[0.3em] text-white/40"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.8, delay: 0.9 }}
            >
              Establishing the reading
            </motion.p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
