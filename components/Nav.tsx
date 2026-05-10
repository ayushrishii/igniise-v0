"use client";
import { useState, useEffect } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import Logo from "./Logo";
import MobileNavOverlay from "./MobileNavOverlay";

const NAV_LINKS = [
  { href: "/intelligence", label: "Intelligence" },
  { href: "/thesis", label: "Thesis" },
  { href: "/subscribe", label: "Subscribe" },
];

export default function Nav() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 60);
    window.addEventListener("scroll", handler, { passive: true });
    return () => window.removeEventListener("scroll", handler);
  }, []);

  return (
    <>
      <header
        className="fixed top-0 left-0 right-0 z-40 h-[72px] flex items-center justify-between transition-all duration-500"
        style={{
          padding: "0 clamp(24px, 5vw, 64px)",
          background: scrolled
            ? "color-mix(in srgb, var(--surface-0) 92%, transparent)"
            : "transparent",
          backdropFilter: scrolled ? "blur(20px)" : "none",
          borderBottom: scrolled
            ? "1px solid var(--hairline-accent)"
            : "none",
        }}
      >
        <Logo size={100} as="link" />

        {/* Desktop nav */}
        <nav
          className="hidden md:flex items-center gap-8"
          aria-label="Primary navigation"
        >
          {NAV_LINKS.map(({ href, label }) => (
            <Link
              key={href}
              href={href}
              className="font-sans text-[11px] uppercase tracking-[0.18em] transition-colors duration-300"
              style={{
                color:
                  pathname === href
                    ? "var(--accent)"
                    : "var(--text-muted)",
              }}
            >
              {label}
            </Link>
          ))}
        </nav>

        {/* Mobile trigger */}
        <button
          className="md:hidden font-sans text-[11px] uppercase tracking-[0.18em] text-text-primary hover:text-accent transition-colors duration-300"
          onClick={() => setMobileOpen(true)}
          aria-label="Open navigation menu"
          aria-expanded={mobileOpen}
        >
          Menu
        </button>
      </header>

      <MobileNavOverlay
        open={mobileOpen}
        onClose={() => setMobileOpen(false)}
      />
    </>
  );
}
