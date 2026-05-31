"use client";
import { useState, useEffect } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import Logo from "./Logo";
import MobileNavOverlay from "./MobileNavOverlay";
import ThemeToggle from "./ThemeToggle";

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
    const handler = () => setScrolled(window.scrollY > 4);
    window.addEventListener("scroll", handler, { passive: true });
    return () => window.removeEventListener("scroll", handler);
  }, []);

  return (
    <>
      <header
        className="fixed top-0 left-0 right-0 z-40 h-[72px] flex items-center justify-between transition-all duration-200"
        style={{
          padding: "0 clamp(24px, 5vw, 64px)",
          background: scrolled
            ? "color-mix(in srgb, var(--surface-0) 92%, transparent)"
            : "transparent",
          backdropFilter: scrolled ? "blur(20px)" : "none",
        }}
      >
        <div className="flex items-center gap-3">
          <Logo size={100} as="link" />
          <Link
            href="/"
            className="font-display font-bold tracking-tight text-text-primary hover:text-accent transition-colors duration-300"
            style={{ fontSize: "clamp(18px, 2vw, 22px)" }}
          >
            igniise
          </Link>
        </div>

        <div className="hidden md:flex items-center gap-8">
        <nav className="flex items-center gap-8" aria-label="Primary navigation">
          {NAV_LINKS.map(({ href, label }) => {
            const isActive = pathname === href;
            return (
              <Link
                key={href}
                href={href}
                data-magnetic
                className={`relative font-sans text-[12px] uppercase tracking-[0.18em] transition-colors duration-300 ${
                  isActive
                    ? "text-accent"
                    : "link-sweep text-text-secondary hover:text-text-primary"
                }`}
                aria-current={isActive ? "page" : undefined}
              >
                {label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute left-0 w-full"
                    style={{
                      bottom: "-4px",
                      height: "1px",
                      background: "var(--accent-secondary)",
                    }}
                  />
                )}
              </Link>
            );
          })}
        </nav>
        <ThemeToggle />
        </div>

        <div className="md:hidden flex items-center gap-4">
          <ThemeToggle />
          <button
            className="font-sans text-[11px] uppercase tracking-[0.18em] text-text-primary hover:text-accent transition-colors duration-300"
            onClick={() => setMobileOpen(true)}
            aria-label="Open navigation menu"
            aria-expanded={mobileOpen}
          >
            Menu
          </button>
        </div>
      </header>

      <MobileNavOverlay open={mobileOpen} onClose={() => setMobileOpen(false)} />
    </>
  );
}
