"use client";
import { useState, useEffect } from "react";

type Phase = "checking" | "animating" | "done";

function resolveTheme(): "light" | "dark" {
  const explicit = document.documentElement.getAttribute("data-theme");
  if (explicit === "light" || explicit === "dark") return explicit;
  return window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
}

const COLORS = {
  light: { panel: "#fcfffc", logo: "#18206f" },
  dark:  { panel: "#18206f", logo: "#ffffff" },
};

export default function Preloader() {
  const [phase, setPhase] = useState<Phase>("checking");

  useEffect(() => {
    const alreadyShown = sessionStorage.getItem("igniise_preloader_shown");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (alreadyShown || reduced) {
      setPhase("done");
      return;
    }

    document.documentElement.setAttribute("data-preloading", "");
    setPhase("animating");
  }, []);

  if (phase !== "animating") return null;

  const theme = resolveTheme();
  const { panel: panelColor, logo: logoColor } = COLORS[theme];

  return (
    <div
      aria-hidden="true"
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 9999,
        backgroundColor: panelColor,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        willChange: "transform",
      }}
    >
      <p style={{ color: logoColor, fontFamily: "sans-serif", fontSize: 14 }}>
        logo goes here
      </p>
    </div>
  );
}
