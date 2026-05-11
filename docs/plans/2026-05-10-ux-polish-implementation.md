# UX Polish Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Elevate igniise from functional to editorial-grade — redesigned hero, fixed typography, alternating home layout, and a layered microinteraction system using secondary blue `#628BE4`.

**Architecture:** All animation via GSAP (already installed). Microinteraction CSS via `@utility` and `@layer` blocks in `globals.css` to avoid class proliferation. Clip-path wipe replaces plain opacity fade for scroll reveals. No new dependencies.

**Tech Stack:** Next.js 16, Tailwind CSS 4, GSAP 3, React 19, TypeScript strict. Fonts: Space Grotesk (display/UI), Ledger (editorial/article headings), Stack Sans Notch (body/labels).

**Design reference:** `docs/plans/2026-05-10-ux-polish-design.md`

---

## Task 1 — CSS Utilities for Microinteractions

**Files:**
- Modify: `app/globals.css`

Add reusable CSS utilities for the underline sweep, button fill-sweep, and card hover — before writing any component code.

**Step 1: Add to `app/globals.css` after the `@utility max-w-section` block:**

```css
/* ─── Microinteraction utilities ────────────────────────── */

/* Animated underline sweep — slides in from left on hover */
@utility link-sweep {
  position: relative;
  text-decoration: none;
}

/* Card lift + shadow on hover */
@utility card-hover {
  transition: transform 400ms cubic-bezier(0.16, 1, 0.3, 1),
              box-shadow 400ms cubic-bezier(0.16, 1, 0.3, 1);
}
@utility card-hover:hover {
  transform: translateY(-3px);
  box-shadow: 0 8px 32px rgba(24, 32, 111, 0.08);
}

/* Clip-path wipe reveal — initial hidden state */
@utility reveal-hidden {
  clip-path: inset(0 0 100% 0);
}
@utility reveal-visible {
  clip-path: inset(0 0 0% 0);
}
```

**Step 2: Add global styles for `link-sweep` pseudo-element and nav underline (Tailwind utilities can't target `::after`, so use `@layer base`):**

```css
/* ─── Pseudo-element animations ─────────────────────────── */
@layer base {
  /* Animated underline for nav active state and text links */
  .link-sweep::after {
    content: '';
    position: absolute;
    bottom: -2px;
    left: 0;
    width: 100%;
    height: 1px;
    background: var(--accent-secondary);
    transform: scaleX(0);
    transform-origin: left;
    transition: transform 300ms cubic-bezier(0.16, 1, 0.3, 1);
  }
  .link-sweep:hover::after,
  .group:hover .link-sweep::after {
    transform: scaleX(1);
  }
  /* Leave direction — shrinks from right */
  .link-sweep::before {
    content: '';
    position: absolute;
    bottom: -2px;
    right: 0;
    width: 100%;
    height: 1px;
    background: var(--accent-secondary);
    transform: scaleX(0);
    transform-origin: right;
    transition: transform 300ms cubic-bezier(0.16, 1, 0.3, 1);
  }

  /* Button fill sweep pseudo-element */
  .btn-sweep {
    position: relative;
    overflow: hidden;
    isolation: isolate;
  }
  .btn-sweep::after {
    content: '';
    position: absolute;
    inset: 0;
    background: var(--accent-secondary);
    transform: scaleX(0);
    transform-origin: left;
    transition: transform 350ms cubic-bezier(0.16, 1, 0.3, 1);
    z-index: 0;
  }
  .btn-sweep:hover::after {
    transform: scaleX(1);
  }
  .btn-sweep > * {
    position: relative;
    z-index: 1;
  }
}
```

**Step 3: Verify build passes:**
```bash
npm run build
```
Expected: Compiles successfully. No TypeScript errors.

**Step 4: Commit:**
```bash
git add app/globals.css
git commit -m "feat: microinteraction CSS utilities — link-sweep, card-hover, btn-sweep, reveal"
```

---

## Task 2 — Update FadeIn to Clip-Path Wipe

**Files:**
- Modify: `components/FadeIn.tsx`

Replace the opacity+y fade with a clip-path upward wipe. Stagger is handled externally (delay prop unchanged).

**Step 1: Replace the GSAP animation block in `components/FadeIn.tsx`:**

```tsx
"use client";
import { useEffect, useRef } from "react";

interface FadeInProps {
  children: React.ReactNode;
  delay?: number;
  threshold?: number;
  as?: keyof React.JSX.IntrinsicElements;
  className?: string;
}

export default function FadeIn({
  children,
  delay = 0,
  threshold = 0.85,
  as: Tag = "div",
  className = "",
}: FadeInProps) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      el.style.clipPath = "inset(0 0 0% 0)";
      el.style.opacity = "1";
      return;
    }

    let revert: (() => void) | undefined;

    (async () => {
      const { gsap } = await import("gsap");
      const { ScrollTrigger } = await import("gsap/ScrollTrigger");
      gsap.registerPlugin(ScrollTrigger);

      const ctx = gsap.context(() => {
        gsap.fromTo(
          el,
          { clipPath: "inset(0 0 100% 0)", opacity: 1 },
          {
            clipPath: "inset(0 0 0% 0)",
            opacity: 1,
            duration: 0.7,
            delay,
            ease: "power3.out",
            scrollTrigger: {
              trigger: el,
              start: `top ${threshold * 100}%`,
              once: true,
            },
          }
        );
      });
      revert = () => ctx.revert();
    })();

    return () => revert?.();
  }, [delay, threshold]);

  return (
    // @ts-expect-error — dynamic tag with forwarded ref
    <Tag
      ref={ref}
      className={className}
      style={{ clipPath: "inset(0 0 100% 0)" }}
    >
      {children}
    </Tag>
  );
}
```

**Step 2: Verify:**
```bash
npm run build
```
Expected: Passes. No type errors.

**Step 3: Commit:**
```bash
git add components/FadeIn.tsx
git commit -m "feat: FadeIn uses clip-path wipe reveal instead of opacity fade"
```

---

## Task 3 — Update Nav (Active Underline + Scroll Border)

**Files:**
- Modify: `components/Nav.tsx`

Two changes: (1) active link gets `link-sweep` class with underline pre-triggered, (2) scrolled header gains a 2px `#628BE4` left border.

**Step 1: Replace `components/Nav.tsx` content:**

```tsx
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
          borderBottom: scrolled ? "1px solid var(--hairline-accent)" : "none",
          borderLeft: scrolled ? "2px solid var(--accent-secondary)" : "none",
        }}
      >
        <Logo size={100} as="link" />

        <nav className="hidden md:flex items-center gap-8" aria-label="Primary navigation">
          {NAV_LINKS.map(({ href, label }) => {
            const isActive = pathname === href;
            return (
              <Link
                key={href}
                href={href}
                className={`link-sweep font-sans text-[11px] uppercase tracking-[0.18em] transition-colors duration-300 ${
                  isActive ? "text-accent" : "text-text-muted hover:text-text-primary"
                }`}
                style={
                  isActive
                    ? {
                        "--tw-after-scale": "1",
                      } as React.CSSProperties
                    : {}
                }
                aria-current={isActive ? "page" : undefined}
              >
                {label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute bottom-[-2px] left-0 w-full h-[1px]"
                    style={{ background: "var(--accent-secondary)" }}
                  />
                )}
              </Link>
            );
          })}
        </nav>

        <button
          className="md:hidden font-sans text-[11px] uppercase tracking-[0.18em] text-text-primary hover:text-accent transition-colors duration-300"
          onClick={() => setMobileOpen(true)}
          aria-label="Open navigation menu"
          aria-expanded={mobileOpen}
        >
          Menu
        </button>
      </header>

      <MobileNavOverlay open={mobileOpen} onClose={() => setMobileOpen(false)} />
    </>
  );
}
```

Note: The active link indicator uses an absolute `<span>` instead of `::after` since pseudo-elements can't be controlled via inline styles. The nav links need `position: relative` — add `relative` to the Link className.

**Step 2: Fix — add `relative` to the Link className:**
In the Link element, add `relative` to className:
```
className={`relative link-sweep font-sans ...`}
```

**Step 3: Verify build:**
```bash
npm run build
```

**Step 4: Commit:**
```bash
git add components/Nav.tsx
git commit -m "feat: nav active link underline indicator and scroll left-border"
```

---

## Task 4 — Hero Redesign

**Files:**
- Modify: `components/Hero.tsx`

Full rewrite. Left-aligned, no logo, two-line headline (Space Grotesk 300 + Ledger italic), GSAP clip-path entrance sequence.

**Step 1: Replace `components/Hero.tsx` entirely:**

```tsx
"use client";
import { useEffect, useRef } from "react";
import Link from "next/link";

export default function Hero() {
  const eyebrowRef  = useRef<HTMLParagraphElement>(null);
  const line1Ref    = useRef<HTMLDivElement>(null);
  const line2Ref    = useRef<HTMLDivElement>(null);
  const ruleRef     = useRef<HTMLDivElement>(null);
  const descRef     = useRef<HTMLParagraphElement>(null);
  const ctasRef     = useRef<HTMLDivElement>(null);
  const scrollRef   = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    (async () => {
      const { gsap } = await import("gsap");

      const all = [
        eyebrowRef.current,
        line1Ref.current,
        line2Ref.current,
        ruleRef.current,
        descRef.current,
        ctasRef.current,
        scrollRef.current,
      ];

      if (prefersReduced) {
        gsap.set(all, { opacity: 1, clipPath: "inset(0 0 0% 0)" });
        gsap.set(ruleRef.current, { width: 48 });
        return;
      }

      const tl = gsap.timeline({ delay: 0.1 });

      // Eyebrow wipes in from left
      tl.fromTo(
        eyebrowRef.current,
        { clipPath: "inset(0 100% 0 0)", opacity: 1 },
        { clipPath: "inset(0 0% 0 0)", duration: 0.7, ease: "power3.out" }
      );

      // Line 1 — slides up from within overflow-hidden container
      tl.fromTo(
        line1Ref.current,
        { y: "110%", opacity: 1 },
        { y: "0%", duration: 0.8, ease: "power3.out" },
        "-=0.4"
      );

      // Line 2 — Ledger italic, 120ms after line 1
      tl.fromTo(
        line2Ref.current,
        { y: "110%", opacity: 1 },
        { y: "0%", duration: 0.8, ease: "power3.out" },
        "-=0.65"
      );

      // Rule grows
      tl.fromTo(
        ruleRef.current,
        { width: 0, opacity: 1 },
        { width: 48, duration: 0.9, ease: "power3.out" },
        "-=0.5"
      );

      // Descriptor + CTAs + scroll fade in together
      tl.fromTo(
        [descRef.current, ctasRef.current, scrollRef.current],
        { opacity: 0, y: 8 },
        { opacity: 1, y: 0, duration: 0.7, ease: "power3.out", stagger: 0.1 },
        "-=0.4"
      );
    })();
  }, []);

  return (
    <section
      className="relative min-h-screen flex flex-col justify-center overflow-hidden bg-surface-0"
      style={{ padding: "0 clamp(48px, 8vw, 120px)" }}
    >
      {/* Secondary blue radial — bottom right, very subtle */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 right-0"
        style={{
          width: "min(60vw, 700px)",
          height: "min(60vw, 700px)",
          background: "radial-gradient(ellipse at bottom right, rgba(98,139,228,0.06) 0%, transparent 70%)",
        }}
      />

      {/* Content */}
      <div className="relative z-10 flex flex-col items-start gap-7 max-w-[820px]">
        {/* Eyebrow */}
        <p
          ref={eyebrowRef}
          style={{ clipPath: "inset(0 100% 0 0)", opacity: 1 }}
          className="font-sans text-[10px] uppercase tracking-[0.25em]"
          style={{ color: "var(--accent-secondary)", clipPath: "inset(0 100% 0 0)" }}
        >
          igniise · Sovereign Wealth Editorial
        </p>

        {/* Headline */}
        <div className="flex flex-col gap-1">
          {/* Line 1 — Space Grotesk 300 */}
          <div className="overflow-hidden">
            <div ref={line1Ref} style={{ y: "110%" } as React.CSSProperties}>
              <h1 className="font-display font-light text-[clamp(40px,6vw,80px)] leading-[1.05] tracking-tight text-text-primary">
                Most wealth is managed.
              </h1>
            </div>
          </div>

          {/* Line 2 — Ledger italic */}
          <div className="overflow-hidden">
            <div ref={line2Ref} style={{ y: "110%" } as React.CSSProperties}>
              <p className="font-serif italic text-[clamp(36px,5.5vw,72px)] leading-[1.1] text-text-secondary">
                The kind that lasts is engineered.
              </p>
            </div>
          </div>
        </div>

        {/* Rule */}
        <div
          ref={ruleRef}
          aria-hidden="true"
          style={{ width: 0, height: "1px", background: "var(--accent)" }}
        />

        {/* Descriptor */}
        <p
          ref={descRef}
          style={{ opacity: 0 }}
          className="font-sans text-[12px] tracking-[0.15em] uppercase text-text-muted"
        >
          Sovereign Wealth Editorial &amp; Intellectual Property
        </p>

        {/* CTAs */}
        <div ref={ctasRef} style={{ opacity: 0 }} className="flex items-center gap-6 flex-wrap">
          <Link
            href="/intelligence"
            className="btn-sweep inline-flex items-center px-6 py-3 font-sans text-[11px] uppercase tracking-[0.18em] bg-accent text-surface-0"
          >
            <span>Read the Intelligence</span>
          </Link>
          <Link
            href="/thesis"
            className="link-sweep relative inline-flex items-center gap-2 font-sans text-[11px] uppercase tracking-[0.18em] text-text-primary hover:text-accent transition-colors duration-300"
          >
            The Thesis <span aria-hidden="true">→</span>
          </Link>
        </div>
      </div>

      {/* Scroll indicator — bottom left */}
      <div
        ref={scrollRef}
        style={{ opacity: 0 }}
        className="absolute bottom-10 left-[clamp(48px,8vw,120px)] flex flex-col items-center gap-3"
      >
        <div
          style={{
            width: "1px",
            height: "40px",
            background: "linear-gradient(to bottom, var(--accent), transparent)",
          }}
        />
        <span
          className="font-sans text-[9px] tracking-[0.25em] uppercase text-text-faint"
          style={{ writingMode: "vertical-rl" }}
        >
          Scroll
        </span>
      </div>
    </section>
  );
}
```

Note: The `style` prop for `eyebrowRef` appears twice — remove the `className` style prop for `color` and put it in the `style` object. Clean this up before committing:

```tsx
<p
  ref={eyebrowRef}
  style={{ clipPath: "inset(0 100% 0 0)", opacity: 1, color: "var(--accent-secondary)" }}
  className="font-sans text-[10px] uppercase tracking-[0.25em]"
>
```

And for `line1Ref`/`line2Ref`, GSAP sets `y` as a transform — the inline `style={{ y: "110%" }}` is not valid CSS. Remove those inline styles and let GSAP handle the initial state:

```tsx
// Remove style={{ y: "110%" }} from both line divs
// GSAP will set them via fromTo on mount
// Add opacity: 0 on the section so no flash before GSAP runs
```

Actually, a cleaner approach for the line slide-up: use `overflow-hidden` on the wrapper and GSAP sets `y: "110%"` in the `fromTo` `from` state — no inline styles needed on the inner div.

**Step 2: Verify build:**
```bash
npm run build
```
Fix any TypeScript errors (duplicate style props, invalid CSS properties).

**Step 3: Commit:**
```bash
git add components/Hero.tsx
git commit -m "feat: hero redesign — left-aligned editorial, GSAP clip-path entrance, no logo"
```

---

## Task 5 — Fix Article Typography (MDX Components)

**Files:**
- Modify: `mdx-components.tsx`

Switch `h1` and `h2` from `font-display` (Space Grotesk) to `font-serif` (Ledger). Blockquote to Ledger italic.

**Step 1: Update `mdx-components.tsx`:**

```tsx
import type { MDXComponents } from "mdx/types";
import Link from "next/link";

export function useMDXComponents(components: MDXComponents): MDXComponents {
  return {
    h1: ({ children }) => (
      <h1 className="font-serif font-normal text-[clamp(32px,5vw,52px)] leading-[1.2] text-text-primary mb-10">
        {children}
      </h1>
    ),
    h2: ({ children }) => (
      <h2 className="font-serif font-normal text-[clamp(22px,3vw,32px)] leading-[1.3] text-text-primary mt-12 mb-5">
        {children}
      </h2>
    ),
    h3: ({ children }) => (
      <h3 className="font-sans font-medium text-[12px] tracking-[0.18em] uppercase text-accent mt-10 mb-3">
        {children}
      </h3>
    ),
    p: ({ children }) => (
      <p className="font-sans text-[clamp(16px,1.4vw,18px)] leading-[1.85] text-text-primary mb-6">
        {children}
      </p>
    ),
    strong: ({ children }) => (
      <strong className="font-medium text-text-primary">{children}</strong>
    ),
    em: ({ children }) => (
      <em className="font-serif italic">{children}</em>
    ),
    blockquote: ({ children }) => (
      <blockquote
        className="border-l-2 pl-6 my-10 font-serif italic text-[clamp(20px,2.5vw,28px)] leading-[1.5] text-text-secondary"
        style={{ borderColor: "var(--accent)" }}
      >
        {children}
      </blockquote>
    ),
    hr: () => (
      <div className="flex items-center justify-center my-12" aria-hidden="true">
        <span className="text-accent-secondary">·</span>
      </div>
    ),
    a: ({ href, children }) => (
      <Link
        href={href ?? "#"}
        className="link-sweep relative text-accent hover:text-accent-secondary transition-colors duration-300"
      >
        {children}
      </Link>
    ),
    code: ({ children }) => (
      <code
        className="font-sans text-[13px] px-1.5 py-0.5 rounded text-accent"
        style={{ background: "var(--accent-faint)" }}
      >
        {children}
      </code>
    ),
    ...components,
  };
}
```

**Step 2: Verify:**
```bash
npm run build
```

**Step 3: Commit:**
```bash
git add mdx-components.tsx
git commit -m "fix: article headings use Ledger serif — removes code-like Space Grotesk from h1/h2"
```

---

## Task 6 — ThesisBlock Two-Column Layout

**Files:**
- Modify: `components/ThesisBlock.tsx`

Two-column: left 60% has content, right 40% has a ghost "01" watermark numeral.

**Step 1: Replace `components/ThesisBlock.tsx`:**

```tsx
import Link from "next/link";
import GoldRule from "./GoldRule";
import SectionContainer from "./SectionContainer";
import FadeIn from "./FadeIn";

export default function ThesisBlock() {
  return (
    <section className="py-24 border-t" style={{ borderColor: "var(--hairline)" }}>
      <SectionContainer maxWidth="max-w-section">
        <FadeIn>
          <div className="grid grid-cols-1 md:grid-cols-[3fr_2fr] gap-12 items-center">
            {/* Left — content */}
            <div className="flex flex-col gap-6">
              <GoldRule width={40} />
              <p className="font-sans text-[11px] uppercase tracking-[0.2em] text-accent">
                The Thesis
              </p>
              <h2 className="font-display font-semibold text-[clamp(28px,4vw,44px)] leading-[1.15] tracking-tight text-text-primary">
                Not managed. Engineered.
              </h2>
              <p className="font-sans text-[clamp(16px,1.3vw,18px)] leading-[1.8] text-text-secondary text-left">
                Most wealth management is reactive — built around products,
                allocations, and quarterly reports. igniise is built around
                architecture. The difference is not semantic. It is structural.
              </p>
              <p className="font-sans text-[clamp(16px,1.3vw,18px)] leading-[1.8] text-text-secondary text-left">
                Sovereign capital requires sovereign thinking. The families that
                preserve wealth across generations do not manage it — they
                engineer the conditions under which it compounds.
              </p>
              <Link
                href="/thesis"
                className="link-sweep relative inline-flex items-center gap-2 font-sans text-[12px] uppercase tracking-[0.18em] text-accent w-fit"
              >
                Read the full thesis <span aria-hidden="true">→</span>
              </Link>
            </div>

            {/* Right — ghost watermark */}
            <div
              className="hidden md:flex items-center justify-center select-none pointer-events-none"
              aria-hidden="true"
            >
              <span
                className="font-display font-bold leading-none"
                style={{
                  fontSize: "clamp(120px, 16vw, 220px)",
                  color: "rgba(24, 32, 111, 0.06)",
                  letterSpacing: "-0.04em",
                }}
              >
                01
              </span>
            </div>
          </div>
        </FadeIn>
      </SectionContainer>
    </section>
  );
}
```

**Step 2: Verify:**
```bash
npm run build
```

**Step 3: Commit:**
```bash
git add components/ThesisBlock.tsx
git commit -m "feat: ThesisBlock two-column layout with ghost numeral watermark"
```

---

## Task 7 — IntelligencePreview Right-Anchored on Surface-1

**Files:**
- Modify: `components/IntelligencePreview.tsx`

Background: `surface-1`. Left border: 4px solid `#628BE4`. Header row: section label left, "All intelligence →" right.

**Step 1: Replace `components/IntelligencePreview.tsx`:**

```tsx
import Link from "next/link";
import { getAllIntelligenceMeta } from "@/lib/content";
import IntelligenceCard from "./IntelligenceCard";
import SectionContainer from "./SectionContainer";
import FadeIn from "./FadeIn";

export default function IntelligencePreview() {
  const pieces = getAllIntelligenceMeta().slice(0, 3);

  return (
    <section
      className="py-24 border-t border-b"
      style={{
        borderColor: "var(--hairline)",
        background: "var(--surface-1)",
        borderLeft: "4px solid var(--accent-secondary)",
      }}
    >
      <SectionContainer maxWidth="max-w-reader-wide">
        <FadeIn>
          <div className="flex items-end justify-between mb-10">
            <div className="flex flex-col gap-3">
              <p className="font-sans text-[11px] uppercase tracking-[0.2em] text-accent">
                Intelligence
              </p>
              <h2 className="font-display font-semibold text-[clamp(22px,3vw,32px)] leading-[1.2] tracking-tight text-text-primary">
                The Living Layer
              </h2>
            </div>
            <Link
              href="/intelligence"
              className="link-sweep relative font-sans text-[11px] uppercase tracking-[0.18em] text-text-muted hover:text-accent transition-colors duration-300 mb-1"
            >
              All intelligence →
            </Link>
          </div>
        </FadeIn>

        <div className="divide-y" style={{ borderColor: "var(--hairline)" }}>
          {pieces.map((piece, i) => (
            <FadeIn key={piece.slug} delay={i * 0.08}>
              <IntelligenceCard {...piece} featured={i === 0} />
            </FadeIn>
          ))}
        </div>
      </SectionContainer>
    </section>
  );
}
```

**Step 2: Verify:**
```bash
npm run build
```

**Step 3: Commit:**
```bash
git add components/IntelligencePreview.tsx
git commit -m "feat: IntelligencePreview — surface-1 bg, blue left border, right-anchored header"
```

---

## Task 8 — IntelligenceCard Microinteractions

**Files:**
- Modify: `components/IntelligenceCard.tsx`

Card hover: lift + shadow + title shifts to `#628BE4` + underline sweep on title.

**Step 1: Replace `components/IntelligenceCard.tsx`:**

```tsx
import Link from "next/link";
import { formatDate, getTypeLabel } from "@/lib/content";
import type { IntelligenceMeta } from "@/lib/types";

interface IntelligenceCardProps extends IntelligenceMeta {
  featured?: boolean;
}

export default function IntelligenceCard({
  slug,
  type,
  title,
  excerpt,
  publishedAt,
  readTime,
  featured = false,
}: IntelligenceCardProps) {
  return (
    <Link href={`/intelligence/${slug}`} className="group block card-hover">
      <article className={`py-8 ${featured ? "py-12" : ""}`}>
        <div className="flex flex-wrap items-center gap-3 mb-4">
          <span className="font-sans text-[11px] uppercase tracking-[0.2em] text-accent">
            {getTypeLabel(type)}
          </span>
          <span className="font-sans text-[11px] text-text-faint">
            {formatDate(publishedAt)}
          </span>
          <span className="font-sans text-[11px] text-text-faint">
            {readTime} min read
          </span>
        </div>

        <h2
          className={`link-sweep relative font-display font-semibold leading-[1.25] tracking-tight text-text-primary group-hover:text-accent-secondary transition-colors duration-300 mb-3 ${
            featured
              ? "text-[clamp(22px,3vw,34px)]"
              : "text-[clamp(18px,2vw,24px)]"
          }`}
        >
          {title}
        </h2>

        <p className="font-sans text-[15px] text-text-muted leading-[1.7] max-w-reader text-left">
          {excerpt}
        </p>
      </article>
    </Link>
  );
}
```

**Step 2: Verify:**
```bash
npm run build
```

**Step 3: Commit:**
```bash
git add components/IntelligenceCard.tsx
git commit -m "feat: IntelligenceCard hover — lift, blue title, underline sweep"
```

---

## Task 9 — Button Sweep + SubscribeForm Polish

**Files:**
- Modify: `components/SubscribeForm.tsx`
- Modify: `components/SubscribeSection.tsx`

Apply `btn-sweep` to the submit button. Apply `link-sweep` to text CTAs in SubscribeSection.

**Step 1: In `components/SubscribeForm.tsx`, update the submit button:**

```tsx
<button
  type="submit"
  disabled={submitting}
  className="btn-sweep px-6 py-3 font-sans text-[11px] uppercase tracking-[0.2em] bg-accent text-surface-0 hover:bg-accent transition-colors duration-300 disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap"
>
  <span>{submitting ? "—" : "Subscribe"}</span>
</button>
```

Note: The `btn-sweep` class wraps content in `z-index` so the `<span>` wrapper on the text is required (already handled by `.btn-sweep > *` in the CSS).

**Step 2: In `components/SubscribeSection.tsx`, update the embedded variant heading — ensure body text is `text-left`:**

Add `text-left` to the body `<p>` elements and apply `link-sweep relative` to any anchor CTAs.

**Step 3: Verify:**
```bash
npm run build
```

**Step 4: Commit:**
```bash
git add components/SubscribeForm.tsx components/SubscribeSection.tsx
git commit -m "feat: btn-sweep on subscribe CTA, text-left on body copy"
```

---

## Task 10 — Final Verification

**Step 1: Full build:**
```bash
npm run build
```
Expected: 11 routes, TypeScript clean, no warnings except Stack Sans Notch fallback font.

**Step 2: Dev server spot check — visit each route:**
- `/` — hero left-aligned, line 1 Space Grotesk, line 2 Ledger italic, CTAs animate in
- `/intelligence` — surface-1 background, blue left border visible
- `/intelligence/[any-slug]` — h1/h2 in Ledger (not geometric), body left-aligned
- `/thesis` — prose left-aligned, blockquote in Ledger italic
- `/subscribe` — button fill-sweep visible on hover
- Card hover on `/` and `/intelligence` — lift + blue title shift

**Step 3: Commit everything and push:**
```bash
git push origin main
```
