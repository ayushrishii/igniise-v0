"use client";
import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import FocusLock from "react-focus-lock";
import Link from "next/link";
import ThemeToggle from "./ThemeToggle";

const NAV_LINKS = [
  { href: "/intelligence", label: "Intelligence" },
  { href: "/reading", label: "Reading" },
  { href: "/thesis", label: "Thesis" },
  { href: "/subscribe", label: "Subscribe" },
  { href: "/contact", label: "Contact" },
];

interface MobileNavOverlayProps {
  open: boolean;
  onClose: () => void;
}

export default function MobileNavOverlay({
  open,
  onClose,
}: MobileNavOverlayProps) {
  const pathname = usePathname();
  const prevPath = useRef(pathname);

  // Close only on an actual route change — not on the mount run (which would
  // immediately self-close the overlay the moment it opens).
  useEffect(() => {
    if (prevPath.current !== pathname) {
      prevPath.current = pathname;
      onClose();
    }
  }, [pathname, onClose]);

  // Close on Escape
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, [onClose]);

  // Lock body scroll
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  if (!open) return null;

  return (
    <FocusLock>
      <div
        className="fixed inset-0 z-50 flex flex-col items-center justify-center"
        style={{
          background: "color-mix(in srgb, var(--surface-0) 97%, transparent)",
          backdropFilter: "blur(40px)",
        }}
        onClick={onClose}
        role="dialog"
        aria-modal="true"
        aria-label="Navigation menu"
      >
        <button
          className="absolute top-6 right-6 font-sans text-[11px] uppercase tracking-[0.18em] text-text-primary hover:text-accent transition-colors duration-300"
          onClick={onClose}
          aria-label="Close menu"
        >
          Close
        </button>

        <nav aria-label="Mobile navigation">
          {NAV_LINKS.map(({ href, label }) => (
            <div
              key={href}
              className="py-6 border-b"
              style={{ borderColor: "var(--hairline-accent)" }}
            >
              <Link
                href={href}
                className="font-display text-3xl font-medium text-text-primary hover:text-accent transition-colors duration-300"
                onClick={(e) => e.stopPropagation()}
              >
                {label}
              </Link>
            </div>
          ))}
        </nav>

        <div
          className="mt-8 flex items-center gap-3"
          onClick={(e) => e.stopPropagation()}
        >
          <span className="font-sans text-[10px] uppercase tracking-[0.18em] text-text-faint">Theme</span>
          <ThemeToggle />
        </div>
      </div>
    </FocusLock>
  );
}
