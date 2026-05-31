# Homepage Expansion Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add three new sections to the home page — MacroTicker, Manifesto, and SignalTaxonomy — to increase scroll depth, storytelling, and user onboarding.

**Architecture:** Three new components drop into `app/page.tsx` between existing sections. MacroTicker is a client component (GSAP marquee + Lenis scroll velocity); Manifesto and SignalTaxonomy are server components (static markup + CSS). No new routes, no new API calls.

**Tech Stack:** Next.js 16, React 19, TypeScript strict, GSAP, Tailwind CSS 4, Lenis (already installed).

---

## File Map

| Action | File | Responsibility |
|---|---|---|
| Create | `components/MacroTicker.tsx` | GSAP infinite marquee, scroll-velocity timeScale, hover pause |
| Create | `components/Manifesto.tsx` | Five numbered principles, ghost numerals, FadeIn stagger |
| Create | `components/SignalTaxonomy.tsx` | Three-column content-type explainer, CSS hover tint |
| Modify | `app/page.tsx` | Wire in all three components in correct positions |

---

## Task 1: MacroTicker component

**Files:**
- Create: `components/MacroTicker.tsx`

### Step 1.1 — Scaffold the file with indicator data and types

Create `components/MacroTicker.tsx`:

```tsx
"use client";

import { useEffect, useRef } from "react";

type Direction = "up" | "down" | "flat";

type Indicator = {
  label: string;
  value: string;
  direction: Direction;
};

const INDICATORS: Indicator[] = [
  { label: "GDPNow", value: "2.4%", direction: "up" },
  { label: "Fed Funds", value: "5.25%", direction: "flat" },
  { label: "10Y Yield", value: "4.38%", direction: "up" },
  { label: "2Y/10Y", value: "+0.31%", direction: "up" },
  { label: "CPI YoY", value: "3.2%", direction: "down" },
  { label: "VIX", value: "18.4", direction: "down" },
  { label: "Gold", value: "$2,341", direction: "up" },
  { label: "DXY", value: "104.2", direction: "flat" },
];

const DIRECTION_COLOR: Record<Direction, string> = {
  up: "#22c55e",
  down: "#ef4444",
  flat: "color-mix(in srgb, var(--text-primary) 60%, transparent)",
};

const ARROW: Record<Direction, string> = {
  up: "↑",
  down: "↓",
  flat: "→",
};

function TickerItems({ prefix }: { prefix: string }) {
  return (
    <>
      {INDICATORS.map((ind, i) => (
        <span
          key={`${prefix}-${i}`}
          className="macro-ticker-item group inline-flex items-baseline gap-2"
          style={{ marginInline: "2rem" }}
        >
          <span
            className="font-sans uppercase transition-colors duration-200 group-hover:text-accent"
            style={{
              fontSize: "11px",
              letterSpacing: "0.08em",
              color: "color-mix(in srgb, var(--text-primary) 50%, transparent)",
            }}
          >
            {ind.label}
          </span>
          <span
            className="font-sans"
            style={{
              fontSize: "13px",
              color: DIRECTION_COLOR[ind.direction],
            }}
          >
            {ind.value} {ARROW[ind.direction]}
          </span>
        </span>
      ))}
      <span
        aria-hidden="true"
        className="font-sans"
        style={{
          marginInline: "2rem",
          fontSize: "13px",
          color: "color-mix(in srgb, var(--text-primary) 25%, transparent)",
        }}
      >
        ·
      </span>
    </>
  );
}

export default function MacroTicker() {
  const trackRef = useRef<HTMLDivElement>(null);
  const tweenRef = useRef<gsap.core.Tween | null>(null);
  const isPausedRef = useRef(false);
  const currentScaleRef = useRef(1);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let cleanup: (() => void) | undefined;

    (async () => {
      const { gsap } = await import("gsap");
      const track = trackRef.current;
      if (!track) return;

      const tween = gsap.to(track, {
        xPercent: -50,
        duration: 30,
        ease: "none",
        repeat: -1,
      });
      tweenRef.current = tween;

      let prevY = window.scrollY;
      let targetScale = 1;

      const tickerFn = () => {
        if (isPausedRef.current) return;

        const currY = window.scrollY;
        const delta = currY - prevY;
        prevY = currY;

        targetScale = 1 + delta * 0.15;
        targetScale = Math.max(0.2, Math.min(4, targetScale));

        currentScaleRef.current +=
          (targetScale - currentScaleRef.current) * 0.08;
        tween.timeScale(currentScaleRef.current);
      };

      gsap.ticker.add(tickerFn);

      cleanup = () => {
        gsap.ticker.remove(tickerFn);
        tween.kill();
      };
    })();

    return () => cleanup?.();
  }, []);

  const handleMouseEnter = () => {
    isPausedRef.current = true;
    tweenRef.current?.pause();
  };

  const handleMouseLeave = () => {
    isPausedRef.current = false;
    tweenRef.current?.resume();
  };

  return (
    <div
      className="w-full overflow-hidden flex items-center border-t border-b"
      style={{
        height: "64px",
        borderColor: "var(--surface-2)",
        background: "var(--surface-1)",
      }}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      {/* Fixed label — desktop only */}
      <div
        className="hidden md:flex flex-none items-center h-full border-r px-6"
        style={{ width: "140px", borderColor: "var(--surface-2)" }}
      >
        <span
          className="font-sans uppercase"
          style={{
            fontSize: "11px",
            letterSpacing: "0.12em",
            color: "color-mix(in srgb, var(--text-primary) 45%, transparent)",
          }}
        >
          Live Signal
        </span>
      </div>

      {/* Scrolling track — duplicated for seamless loop */}
      <div
        ref={trackRef}
        className="flex items-center whitespace-nowrap"
        style={{ willChange: "transform" }}
      >
        <TickerItems prefix="a" />
        <TickerItems prefix="b" />
      </div>
    </div>
  );
}
```

- [ ] **Step 1.2 — TypeScript check**

```bash
cd /Users/ramneek/Downloads/igniise && npx tsc --noEmit 2>&1 | head -30
```

Expected: no errors in `components/MacroTicker.tsx`.

- [ ] **Step 1.3 — Commit**

```bash
git add components/MacroTicker.tsx
git commit -m "feat(home): MacroTicker — scroll-velocity GSAP marquee"
```

---

## Task 2: Manifesto component

**Files:**
- Create: `components/Manifesto.tsx`

- [ ] **Step 2.1 — Create the file**

Create `components/Manifesto.tsx`:

```tsx
import FadeIn from "./FadeIn";
import SectionContainer from "./SectionContainer";

const PRINCIPLES = [
  {
    headline: "Wealth is architecture, not a portfolio.",
    body: "Structure outlasts markets.",
  },
  {
    headline: "Macro is the weather. Architecture is your shelter.",
    body: "Understanding conditions matters less than being built for them.",
  },
  {
    headline: "Most financial content is noise in formal clothing.",
    body: "Signal is rare, and rarity has a standard.",
  },
  {
    headline: "Independence of thought is the prerequisite of clear thinking.",
    body: "igniise has no product to sell you.",
  },
  {
    headline: "Precision is a form of respect.",
    body: "For your capital, your time, and your intelligence.",
  },
];

export default function Manifesto() {
  return (
    <section className="py-24">
      <SectionContainer>
        <FadeIn>
          <p className="font-sans text-[11px] uppercase tracking-[0.2em] text-accent mb-12">
            Principles
          </p>
        </FadeIn>

        <div className="divide-y" style={{ borderColor: "var(--hairline)" }}>
          {PRINCIPLES.map((p, i) => (
            <FadeIn key={i} delay={i * 0.12} rise={40}>
              <div className="py-10 relative overflow-hidden">
                {/* Ghost numeral */}
                <span
                  aria-hidden="true"
                  className="absolute select-none pointer-events-none font-display font-bold leading-none"
                  style={{
                    fontSize: "clamp(80px, 12vw, 140px)",
                    color:
                      "color-mix(in srgb, var(--text-primary) 5%, transparent)",
                    top: "50%",
                    right: 0,
                    transform: "translateY(-50%)",
                    letterSpacing: "-0.04em",
                  }}
                >
                  {String(i + 1).padStart(2, "0")}
                </span>

                <h3
                  className="font-display font-bold leading-[1.25] tracking-tight text-text-primary mb-3"
                  style={{ fontSize: "clamp(18px, 2.5vw, 24px)", maxWidth: "680px" }}
                >
                  {p.headline}
                </h3>
                <p
                  className="font-serif leading-[1.7]"
                  style={{
                    fontSize: "17px",
                    maxWidth: "680px",
                    color:
                      "color-mix(in srgb, var(--text-primary) 75%, transparent)",
                  }}
                >
                  {p.body}
                </p>
              </div>
            </FadeIn>
          ))}
        </div>
      </SectionContainer>
    </section>
  );
}
```

- [ ] **Step 2.2 — TypeScript check**

```bash
cd /Users/ramneek/Downloads/igniise && npx tsc --noEmit 2>&1 | head -30
```

Expected: no errors in `components/Manifesto.tsx`.

- [ ] **Step 2.3 — Commit**

```bash
git add components/Manifesto.tsx
git commit -m "feat(home): Manifesto — five numbered principles with ghost numerals"
```

---

## Task 3: SignalTaxonomy component

**Files:**
- Create: `components/SignalTaxonomy.tsx`

- [ ] **Step 3.1 — Create the file**

Create `components/SignalTaxonomy.tsx`:

```tsx
import FadeIn from "./FadeIn";
import SectionContainer from "./SectionContainer";

const TYPES = [
  {
    tag: "Architecture Read",
    cadence: "Weekly · Friday",
    readTime: "8–12 min",
    copy: "The weekly macro synthesis translated through the wealth architecture lens. Where conditions are, and what they mean for how capital should be structured.",
  },
  {
    tag: "Signal Brief",
    cadence: "2–3× / Week",
    readTime: "90 sec",
    copy: "High signal-to-noise distillation on a single development. Built to be read in 90 seconds, acted on immediately.",
  },
  {
    tag: "Structural Alert",
    cadence: "Event-driven",
    readTime: "4–6 min",
    copy: "Triggered by a specific data release or policy shift. Connects one macro signal to one architectural implication.",
  },
];

export default function SignalTaxonomy() {
  return (
    <section className="py-24">
      <SectionContainer>
        <FadeIn>
          <p className="font-sans text-[11px] uppercase tracking-[0.2em] text-accent mb-12">
            Intelligence Types
          </p>
        </FadeIn>

        <div className="grid grid-cols-1 md:grid-cols-3">
          {TYPES.map((type, i) => (
            <FadeIn key={i} delay={i * 0.1}>
              <div
                className="border-t py-8 px-6 hover:px-8 hover:bg-[var(--surface-2)] transition-all duration-300"
                style={{
                  borderColor: "var(--hairline)",
                  transitionTimingFunction: "var(--ease-igniise)",
                }}
              >
                <p
                  className="font-sans uppercase mb-2 text-accent"
                  style={{ fontSize: "10px", letterSpacing: "0.12em" }}
                >
                  {type.tag}
                </p>
                <p
                  className="font-sans mb-1"
                  style={{
                    fontSize: "11px",
                    color:
                      "color-mix(in srgb, var(--text-primary) 50%, transparent)",
                  }}
                >
                  {type.cadence}
                </p>
                <p
                  className="font-sans mb-5"
                  style={{
                    fontSize: "11px",
                    color:
                      "color-mix(in srgb, var(--text-primary) 50%, transparent)",
                  }}
                >
                  {type.readTime}
                </p>
                <hr className="mb-5" style={{ borderColor: "var(--hairline)" }} />
                <p
                  className="font-serif leading-[1.7]"
                  style={{
                    fontSize: "15px",
                    color:
                      "color-mix(in srgb, var(--text-primary) 70%, transparent)",
                  }}
                >
                  {type.copy}
                </p>
              </div>
            </FadeIn>
          ))}
        </div>
      </SectionContainer>
    </section>
  );
}
```

- [ ] **Step 3.2 — TypeScript check**

```bash
cd /Users/ramneek/Downloads/igniise && npx tsc --noEmit 2>&1 | head -30
```

Expected: no errors.

- [ ] **Step 3.3 — Commit**

```bash
git add components/SignalTaxonomy.tsx
git commit -m "feat(home): SignalTaxonomy — three-column intelligence type explainer"
```

---

## Task 4: Wire into app/page.tsx

**Files:**
- Modify: `app/page.tsx`

- [ ] **Step 4.1 — Update page.tsx**

Replace the contents of `app/page.tsx`:

```tsx
import type { Metadata } from "next";
import dynamic from "next/dynamic";
import Hero from "@/components/Hero";
import ThesisBlock from "@/components/ThesisBlock";
import IntelligencePreview from "@/components/IntelligencePreview";
import Manifesto from "@/components/Manifesto";
import SignalTaxonomy from "@/components/SignalTaxonomy";
import SubscribeSection from "@/components/SubscribeSection";

const MacroTicker = dynamic(() => import("@/components/MacroTicker"), {
  ssr: false,
});

export const metadata: Metadata = {
  title: "igniise — Not managed. Engineered.",
  description:
    "Sovereign wealth editorial and intellectual property. Research on capital architecture, family governance, and the infrastructure of multi-generational wealth.",
  openGraph: {
    title: "igniise — Not managed. Engineered.",
    description: "Sovereign wealth editorial and intellectual property.",
    images: [{ url: "/og.png", width: 1200, height: 630 }],
  },
};

export default function Home() {
  return (
    <>
      <Hero />
      <ThesisBlock />
      <MacroTicker />
      <IntelligencePreview />
      <Manifesto />
      <SignalTaxonomy />
      <SubscribeSection variant="embedded" source="home" />
    </>
  );
}
```

- [ ] **Step 4.2 — TypeScript check**

```bash
cd /Users/ramneek/Downloads/igniise && npx tsc --noEmit 2>&1 | head -30
```

Expected: no errors.

- [ ] **Step 4.3 — Commit**

```bash
git add app/page.tsx
git commit -m "feat(home): wire MacroTicker, Manifesto, SignalTaxonomy into home page"
```

---

## Task 5: Browser verification

- [ ] **Step 5.1 — Open localhost:3000 and verify the full page flow**

With `npm run dev` running, open http://localhost:3000. Check in order:

1. **MacroTicker** (between ThesisBlock and IntelligencePreview):
   - Band is visible at ~64px tall with `Live Signal` label on left (desktop)
   - Indicators scroll smoothly from right to left
   - Scroll down — strip accelerates. Scroll up — strip decelerates
   - Hover strip — crawl pauses. Mouse out — resumes
   - Hover an individual item — indicator label shifts to accent color
   - Green values on `↑` indicators. Red on `↓`. Muted on `→`

2. **Manifesto** (after IntelligencePreview):
   - Section label `PRINCIPLES` visible
   - Five entries with dividers between them
   - Ghost numerals 01–05 positioned behind text on the right
   - Entries wipe + rise in on scroll (FadeIn stagger)

3. **SignalTaxonomy** (after Manifesto, before SubscribeSection):
   - Section label `INTELLIGENCE TYPES` visible
   - Three columns on desktop, stacked on mobile
   - Hover column — background tints to `surface-2`; padding widens slightly
   - FadeIn stagger on scroll

- [ ] **Step 5.2 — Verify dark mode**

Toggle OS to dark mode (or use browser devtools media emulation). Check:
   - MacroTicker background uses dark `surface-1`, border uses dark `surface-2`
   - `Live Signal` label readable
   - Green/red direction colors unchanged (semantic, not themed)
   - Manifesto ghost numerals visible at 5% opacity against dark surface
   - SignalTaxonomy hover tint: `surface-2` dark variant

- [ ] **Step 5.3 — Verify mobile (375px viewport)**

In devtools, switch to 375px width:
   - MacroTicker: `Live Signal` label hidden, strip runs edge-to-edge
   - MacroTicker: scrolls correctly at full width
   - Manifesto: entries stack full-width, ghost numerals don't overflow
   - SignalTaxonomy: three columns stack vertically (`grid-cols-1`)

- [ ] **Step 5.4 — Verify reduced motion**

In devtools, enable `prefers-reduced-motion: reduce`. Check:
   - MacroTicker: strip is static (no scroll animation)
   - Manifesto: all entries visible immediately, no wipe/rise animation
   - SignalTaxonomy: entries visible immediately

- [ ] **Step 5.5 — Final commit: update HANDOFF**

Update `HANDOFF.md`:
- In the **What Is Built → Components** list, add entries for MacroTicker, Manifesto, SignalTaxonomy
- In the **Session Log**, add a `### 2026-05-31 (homepage expansion)` entry summarizing what shipped
- In **Next Steps**, remove "Home page expansion" if it appears; this is now complete

```bash
git add HANDOFF.md
git commit -m "docs(handoff): log homepage expansion session"
```
