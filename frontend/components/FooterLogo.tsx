"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import Logo from "./Logo";

// Must stay in sync with lg:h-[300px] and FOOTER_LOGO_H in PageShell.tsx
const LOGO_H = 300;
const RISE_PX = 60;

// Easter egg — the cursor becomes a tiny ASCII "igniise" over the footer logo.
const ASCII_LINES = [
  "  _            _ _",
  " (_)__ _ _ _  (_|_)___ ___",
  " | / _` | ' \\ | | (_-</ -_)",
  " |_\\__, |_||_||_|_/__/\\___|",
  "   |___/",
];

function buildEggCursor(color: string): string {
  const esc = (s: string) =>
    s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const FS = 7;
  const LH = 8;
  const W = 124;
  const H = ASCII_LINES.length * LH + 6;
  const texts = ASCII_LINES.map(
    (l, i) =>
      `<text x="2" y="${(i + 1) * LH}" font-family="monospace" font-size="${FS}" fill="${color}" xml:space="preserve">${esc(l)}</text>`
  ).join("");
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${texts}</svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}") 6 6, auto`;
}

export default function FooterLogo() {
  const sectionRef = useRef<HTMLElement>(null);

  // Parallax rise on scroll (desktop only)
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const update = () => {
      if (window.innerWidth < 1024 || prefersReduced) {
        section.style.transform = "";
        return;
      }

      const docH = document.documentElement.scrollHeight;
      const winH = window.innerHeight;
      const scrollY = window.scrollY;
      const maxScroll = docH - winH;

      // Reveal begins when the spacer starts scrolling into view
      const revealStart = maxScroll - LOGO_H;
      const progress = Math.max(0, Math.min(1, (scrollY - revealStart) / LOGO_H));
      const translateY = RISE_PX * (1 - progress);

      section.style.transform = `translateY(${translateY}px)`;
    };

    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update, { passive: true });
    update();

    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  // ASCII cursor easter egg (fine pointers only)
  useEffect(() => {
    if (!window.matchMedia("(pointer: fine)").matches) return;
    const root = document.documentElement;
    const dark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    root.style.setProperty("--egg-cursor", buildEggCursor(dark ? "#9db6ee" : "#18206f"));
    return () => {
      root.classList.remove("footer-egg");
    };
  }, []);

  const onEnter = () => {
    if (window.matchMedia("(pointer: fine)").matches) {
      document.documentElement.classList.add("footer-egg");
    }
  };
  const onLeave = () => {
    document.documentElement.classList.remove("footer-egg");
  };

  return (
    <section
      ref={sectionRef}
      aria-label="igniise"
      data-testid="footer-logo-easter-egg"
      onMouseEnter={onEnter}
      onMouseLeave={onLeave}
      className={[
        // Mobile: normal flow, auto height
        "flex items-center justify-center px-6 py-14",
        // Desktop: fixed at viewport bottom, exact height
        "lg:fixed lg:bottom-0 lg:left-0 lg:right-0 lg:h-[300px] lg:py-0",
        // Theme: white bg + navy text in light, black bg + white text in dark
        "bg-white dark:bg-black",
      ].join(" ")}
      style={{ zIndex: 0 }}
    >
      {/* text color cascades into Logo (fill="currentColor") and wordmark */}
      <div
        className="flex flex-col sm:flex-row items-center gap-6 sm:gap-12 text-[#18206F] dark:text-white"
      >
        <Logo size={480} as="link" color="currentColor" />
        <Link
          href="/"
          className="font-display font-bold tracking-tight whitespace-nowrap"
          style={{
            color: "currentColor",
            fontSize: "clamp(96px, 14vw, 232px)",
            lineHeight: 1,
          }}
        >
          igniise
        </Link>
      </div>
    </section>
  );
}
