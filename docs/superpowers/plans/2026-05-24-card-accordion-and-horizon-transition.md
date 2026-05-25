# Card Accordion + Hero→Thesis Horizon Transition — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the simple text-only IntelligenceCard hover with a hover/tap-driven accordion that reveals a per-article image and excerpt. Add a scroll-driven "horizon" line that emerges at the hero→thesis boundary and becomes the permanent section divider.

**Architecture:** Card accordion is CSS-grid driven (`grid-template-rows: 0fr → 1fr` for fluid height) with a `useState`-based open flag for touch devices; the same component handles desktop hover, mobile tap, keyboard focus, and reduced motion. Hero parallax + shader fade + horizon line are GSAP ScrollTrigger scrub animations tied to the existing Lenis smooth-scroll instance. Horizon is a new component absolutely positioned at the hero's bottom edge so it persists naturally as the section divider after the gesture completes.

**Tech Stack:** Next.js 16, React 19, TypeScript strict, Tailwind CSS 4, GSAP 3 (with ScrollTrigger), Lenis (already wired in `SmoothScroll.tsx`).

**Design reference:** `docs/superpowers/specs/2026-05-24-card-accordion-and-horizon-transition-design.md`

**Verification approach:** Project has no test framework. Each task ends with a manual verification step in the dev server (`npm run dev` → http://localhost:3000). The final task is a full manual verification checklist.

---

## Task 1 — Extend IntelligenceMeta with optional image field

**Files:**
- Modify: `lib/types.ts`

- [ ] **Step 1: Add `image` field to the interface**

Replace the contents of `lib/types.ts` with:

```ts
export type IntelligenceType =
  | "architecture-read"
  | "signal-brief"
  | "structural-alert";

export interface IntelligenceImage {
  src: string;
  alt: string;
}

export interface IntelligenceMeta {
  slug: string;
  type: IntelligenceType;
  title: string;
  publishedAt: string; // ISO 8601
  updatedAt: string;
  excerpt: string;
  readTime: number; // minutes
  image?: IntelligenceImage;
}
```

- [ ] **Step 2: Verify TypeScript compiles**

Run: `npx tsc --noEmit`
Expected: No errors. (The field is optional, so existing metadata still type-checks.)

- [ ] **Step 3: Commit**

```bash
git add lib/types.ts
git commit -m "feat(types): add optional image field to IntelligenceMeta"
```

---

## Task 2 — Add three placeholder images

**Files:**
- Create: `public/intelligence/strait-spread.jpg`
- Create: `public/intelligence/fed-pivot.jpg`
- Create: `public/intelligence/governance.jpg`

These are placeholder JPEGs (1600×1200 or 4:3, ~85% quality, <120KB each). Source from Unsplash with abstract/architectural/financial themes. Final selection is left to the implementer's taste — anything license-clean and visually compatible with the brand (muted, architectural, not stocky) works.

- [ ] **Step 1: Create the directory**

Run: `mkdir -p public/intelligence`

- [ ] **Step 2: Download three abstract images**

Suggested Unsplash searches and download flow (use whichever 3 photos best fit the slug themes):

| Slug | Theme | Suggested search |
|---|---|---|
| `the-architecture-read-strait-spread-structure` | cartographic, geometric | "abstract architecture lines" |
| `signal-brief-fed-pivot-architecture` | macro data, texture | "abstract financial texture" |
| `structural-alert-family-governance-failure-modes` | architectural, structural | "minimal architecture facade" |

Save each as `public/intelligence/<slug-shortname>.jpg`. Match the filename to the table above (`strait-spread.jpg`, `fed-pivot.jpg`, `governance.jpg`).

If working without internet access, generate three 1600×1200 solid-color JPEGs using ImageMagick as a stand-in:

```bash
magick -size 1600x1200 xc:'#18206f' public/intelligence/strait-spread.jpg
magick -size 1600x1200 xc:'#628be4' public/intelligence/fed-pivot.jpg
magick -size 1600x1200 xc:'#3a3d52' public/intelligence/governance.jpg
```

- [ ] **Step 3: Verify file sizes are reasonable**

Run: `ls -lh public/intelligence/`
Expected: Each file is between 10KB and 200KB. If any is much larger, run it through `jpegoptim` or `sharp`.

- [ ] **Step 4: Commit**

```bash
git add public/intelligence/
git commit -m "feat(content): add three placeholder intelligence images"
```

---

## Task 3 — Populate placeholder image metadata

**Files:**
- Modify: `content/intelligence/metadata.ts`

- [ ] **Step 1: Add image references to all three articles**

Replace the contents of `content/intelligence/metadata.ts` with:

```ts
import type { IntelligenceMeta } from "@/lib/types";

const metadata: IntelligenceMeta[] = [
  {
    slug: "the-architecture-read-strait-spread-structure",
    type: "architecture-read",
    title: "The Strait, The Spread, and The Structure You Haven't Stress-Tested",
    publishedAt: "2026-03-28T09:00:00-06:00",
    updatedAt: "2026-03-28T09:00:00-06:00",
    excerpt:
      "Most of that noise is diagnostic. It tells you the patient has a fever. It does not tell you which organ is failing.",
    readTime: 5,
    image: {
      src: "/intelligence/strait-spread.jpg",
      alt: "Abstract geometric lines suggesting cartographic structure",
    },
  },
  {
    slug: "signal-brief-fed-pivot-architecture",
    type: "signal-brief",
    title: "The Fed Pivot Isn't the Signal. The Architecture Around It Is.",
    publishedAt: "2026-03-14T09:00:00-06:00",
    updatedAt: "2026-03-14T09:00:00-06:00",
    excerpt:
      "Everyone is watching the rate. Nobody is watching what the rate does to the structure holding their wealth together.",
    readTime: 3,
    image: {
      src: "/intelligence/fed-pivot.jpg",
      alt: "Abstract macro data texture in muted blue",
    },
  },
  {
    slug: "structural-alert-family-governance-failure-modes",
    type: "structural-alert",
    title: "The Four Governance Failure Modes That Destroy Multigenerational Wealth",
    publishedAt: "2026-02-28T09:00:00-06:00",
    updatedAt: "2026-02-28T09:00:00-06:00",
    excerpt:
      "Wealth doesn't dissipate because markets move against you. It dissipates because the governance structure was never designed to survive a transition.",
    readTime: 6,
    image: {
      src: "/intelligence/governance.jpg",
      alt: "Architectural facade in muted tones suggesting structural rigor",
    },
  },
];

export default metadata;
```

- [ ] **Step 2: Verify TypeScript compiles**

Run: `npx tsc --noEmit`
Expected: No errors.

- [ ] **Step 3: Commit**

```bash
git add content/intelligence/metadata.ts
git commit -m "feat(content): populate intelligence article images"
```

---

## Task 4 — Rewrite IntelligenceCard for accordion (collapsed + expanded states)

**Files:**
- Modify: `components/IntelligenceCard.tsx`

This task replaces the entire component with the accordion-capable version. It covers desktop hover, mobile tap, keyboard focus-within, the fallback "no image" block, and the reduced-motion (always-expanded) variant.

**Mechanism:**
- CSS grid trick: `grid-template-rows: 0fr → 1fr` smoothly animates the expanded content's height.
- Image grows via CSS `width`/`height` transition on a wrapper, while the underlying `<img>` is always 100% of its wrapper.
- `useState` open flag toggled by tap on touch devices.
- `:hover` and `:focus-within` open the card on devices that support them; `data-open` attribute (controlled by React) is used when touch toggles it.

- [ ] **Step 1: Replace `components/IntelligenceCard.tsx`**

```tsx
"use client";
import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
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
  image,
  featured = false,
}: IntelligenceCardProps) {
  const [isTouch, setIsTouch] = useState(false);
  const [open, setOpen] = useState(false);
  const articleRef = useRef<HTMLElement>(null);

  // Detect touch (no hover) and reduced motion on mount
  useEffect(() => {
    const touchMq = window.matchMedia("(hover: none)");
    const reducedMq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      setIsTouch(touchMq.matches);
      // Reduced motion → permanently open, regardless of touch/hover
      if (reducedMq.matches) setOpen(true);
    };
    update();
    touchMq.addEventListener("change", update);
    reducedMq.addEventListener("change", update);
    return () => {
      touchMq.removeEventListener("change", update);
      reducedMq.removeEventListener("change", update);
    };
  }, []);

  // Outside-tap closes the card on touch devices.
  // We allow multiple open cards by NOT closing when the tap is inside any
  // .intelligence-card — only when the tap is fully outside the card grid.
  useEffect(() => {
    if (!isTouch || !open) return;
    const handler = (e: MouseEvent) => {
      const target = e.target as Element | null;
      if (!target) return;
      if (articleRef.current?.contains(target)) return; // inside this card
      if (target.closest?.(".intelligence-card")) return; // inside another card
      setOpen(false);
    };
    document.addEventListener("click", handler);
    return () => document.removeEventListener("click", handler);
  }, [isTouch, open]);

  const onCardClick = useCallback(
    (e: React.MouseEvent<HTMLAnchorElement>) => {
      if (!isTouch) return; // desktop: native navigation
      const target = e.target as Element | null;
      // Read → tap navigates normally; everything else toggles
      if (target?.closest("[data-read-link]")) return;
      e.preventDefault();
      setOpen((o) => !o);
    },
    [isTouch]
  );

  const thumbSize = featured ? 72 : 52;
  const expandedImageWidthPct = featured ? 42 : 38;

  return (
    <article
      ref={articleRef}
      data-open={open ? "true" : "false"}
      data-featured={featured ? "true" : "false"}
      className="intelligence-card group relative"
    >
      <Link
        href={`/intelligence/${slug}`}
        onClick={onCardClick}
        aria-expanded={open}
        className="block py-8 data-[featured=true]:py-10"
      >
        {/* Metadata strip */}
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

        {/* Title row + thumbnail */}
        <div className="flex items-start gap-6">
          <h2
            className={`flex-1 font-display font-semibold leading-[1.25] tracking-tight text-text-primary group-hover:text-accent-secondary transition-colors duration-300 ${
              featured
                ? "text-[clamp(22px,3vw,34px)]"
                : "text-[clamp(18px,2vw,24px)]"
            }`}
          >
            {title}
          </h2>

          {/* Thumb (collapsed) — fades out as expanded image fades in */}
          <div
            className="intelligence-card-thumb shrink-0 overflow-hidden"
            style={{
              width: `${thumbSize}px`,
              height: `${thumbSize}px`,
            }}
          >
            {image ? (
              <Image
                src={image.src}
                alt={image.alt}
                width={1600}
                height={1200}
                className="w-full h-full object-cover"
                priority={featured}
              />
            ) : (
              <FallbackImage />
            )}
          </div>
        </div>

        {/* Expandable panel: grid-rows trick for smooth height animation */}
        <div className="intelligence-card-panel grid grid-rows-[0fr] overflow-hidden">
          <div className="min-h-0">
            <div className="pt-6 grid grid-cols-[1fr_auto] gap-8 items-start">
              {/* Excerpt + Read link */}
              <div className="flex flex-col gap-6 max-w-reader">
                <p className="intelligence-card-excerpt font-serif text-[15px] text-text-muted leading-[1.7] text-left">
                  {excerpt}
                </p>
                <span
                  data-read-link
                  className="intelligence-card-read link-sweep relative font-sans text-[11px] uppercase tracking-[0.18em] text-accent w-fit"
                >
                  Read →
                </span>
              </div>

              {/* Expanded image */}
              <div
                className="intelligence-card-expanded-image overflow-hidden"
                style={{
                  width: `${expandedImageWidthPct}%`,
                  minWidth: "260px",
                  aspectRatio: "4 / 3",
                }}
              >
                {image ? (
                  <Image
                    src={image.src}
                    alt=""
                    width={1600}
                    height={1200}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <FallbackImage />
                )}
              </div>
            </div>
          </div>
        </div>
      </Link>
    </article>
  );
}

function FallbackImage() {
  return (
    <div
      className="w-full h-full relative"
      style={{ background: "var(--surface-2)" }}
      aria-hidden="true"
    >
      <div
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(135deg, transparent calc(50% - 0.5px), var(--text-faint) calc(50% - 0.5px), var(--text-faint) calc(50% + 0.5px), transparent calc(50% + 0.5px))",
        }}
      />
    </div>
  );
}
```

**Behavior summary:**
- Desktop: clicking anywhere on the card link navigates (Link default).
- Touch: tapping the card body toggles open/closed; tapping the `Read →` span (marked `data-read-link`) bypasses the toggle and navigates.
- Touch: tapping outside ANY intelligence card closes this open card; tapping inside another intelligence card opens/toggles that card AND leaves this one open (allows multiple-open).

- [ ] **Step 2: Add the supporting CSS to `app/globals.css`**

Append after the existing `@layer base { … }` block (around line 156, after the `.btn-sweep > *` rule):

```css
/* ─── Intelligence accordion card ───────────────────────── */
@layer base {
  /* Smooth panel height via grid-rows trick */
  .intelligence-card-panel {
    transition: grid-template-rows 520ms var(--ease-igniise);
  }

  .intelligence-card[data-open="true"] .intelligence-card-panel,
  .intelligence-card:hover .intelligence-card-panel,
  .intelligence-card:focus-within .intelligence-card-panel {
    grid-template-rows: 1fr;
  }

  /* Thumbnail fades out as the expanded image fades in */
  .intelligence-card-thumb {
    transition: opacity 240ms var(--ease-igniise);
  }
  .intelligence-card[data-open="true"] .intelligence-card-thumb,
  .intelligence-card:hover .intelligence-card-thumb,
  .intelligence-card:focus-within .intelligence-card-thumb {
    opacity: 0;
    pointer-events: none;
  }

  /* Excerpt wipes in from top via clip-path */
  .intelligence-card-excerpt {
    clip-path: inset(0 0 100% 0);
    transition: clip-path 520ms var(--ease-igniise) 60ms;
  }
  .intelligence-card[data-open="true"] .intelligence-card-excerpt,
  .intelligence-card:hover .intelligence-card-excerpt,
  .intelligence-card:focus-within .intelligence-card-excerpt {
    clip-path: inset(0 0 0% 0);
  }

  /* Read link fades in with extra delay */
  .intelligence-card-read {
    opacity: 0;
    transition: opacity 200ms linear 320ms;
  }
  .intelligence-card[data-open="true"] .intelligence-card-read,
  .intelligence-card:hover .intelligence-card-read,
  .intelligence-card:focus-within .intelligence-card-read {
    opacity: 1;
  }

  /* Expanded image fades in */
  .intelligence-card-expanded-image {
    opacity: 0;
    transition: opacity 520ms var(--ease-igniise);
  }
  .intelligence-card[data-open="true"] .intelligence-card-expanded-image,
  .intelligence-card:hover .intelligence-card-expanded-image,
  .intelligence-card:focus-within .intelligence-card-expanded-image {
    opacity: 1;
  }

  /* Reduced motion: card is always expanded, no transitions */
  @media (prefers-reduced-motion: reduce) {
    .intelligence-card-panel {
      grid-template-rows: 1fr !important;
      transition: none !important;
    }
    .intelligence-card-thumb {
      opacity: 0 !important;
      transition: none !important;
    }
    .intelligence-card-expanded-image,
    .intelligence-card-read {
      opacity: 1 !important;
      transition: none !important;
    }
    .intelligence-card-excerpt {
      clip-path: none !important;
      transition: none !important;
    }
  }
}
```

- [ ] **Step 3: Remove the old `card-hover` lift on intelligence cards**

The existing `card-hover` utility adds a translateY(-3px) lift that competes with the accordion. The IntelligenceCard no longer uses `card-hover` (the new component doesn't include the class). Verify no other consumer needs to be touched:

Run: `grep -rn "card-hover" components/ app/ --include="*.tsx"`
Expected: Only references inside `app/globals.css` (the utility definition); no component file references. If anything else uses it, that's fine — only the intelligence card was removed from it.

- [ ] **Step 4: Manual verification in dev server**

Run: `npm run dev`
Open http://localhost:3000

Verify:
- Each intelligence card on the home page shows metadata strip + title + small thumbnail (52px or 72px for featured).
- Hovering a card smoothly expands the panel; image grows into right column; excerpt + Read → wipe in.
- Hover off; card collapses smoothly in reverse.
- Tab through cards with keyboard; focused card expands (focus-within).

- [ ] **Step 5: Commit**

```bash
git add components/IntelligenceCard.tsx app/globals.css
git commit -m "feat(intelligence-card): accordion-style hover with image reveal"
```

---

## Task 5 — Verify mobile tap behavior

**Files:** (verification only, no edits unless bug found)

- [ ] **Step 1: Test tap behavior in dev server**

In Chrome DevTools, enable device emulation (e.g., iPhone 14). Reload http://localhost:3000.

Verify (per spec click/tap behavior table):
- Card starts collapsed.
- First tap on card body (not on `Read →`): card expands; URL does **not** change.
- Second tap on card body (not on `Read →`): card collapses (toggle); URL does **not** change.
- Tap `Read →` inside an expanded card: navigates to article.
- Tap on empty section margin (outside any card): currently-open card collapses.
- Tap on another card while one is already open: the other card opens AND the first card stays open (multiple-open allowed on mobile).

If the URL changes on the first tap, the `preventDefault` in `onCardClick` is not firing. Common causes: `isTouch` is false (the `(hover: none)` media query isn't matching the emulated device — try a real device or another emulation profile), or the click target isn't matching the `[data-read-link]` selector check correctly. Inspect with `console.log` inside `onCardClick`.

- [ ] **Step 2: Commit (only if a fix was made)**

```bash
git add components/IntelligenceCard.tsx
git commit -m "fix(intelligence-card): correct mobile tap behavior"
```

If no fix was needed, skip the commit.

---

## Task 6 — Update IntelligencePreview & IntelligencePage to consume new card

**Files:**
- Modify: `components/IntelligencePreview.tsx`
- Modify: `app/intelligence/page.tsx`

The new IntelligenceCard already accepts the same props as before (plus the new optional `image`). The card now manages its own hover/tap state, so the parent's `card-hover` wrapper class is no longer relevant.

- [ ] **Step 1: `components/IntelligencePreview.tsx` — no functional changes needed**

The existing call site spreads all meta fields. Since `image` is part of `IntelligenceMeta`, spreading already passes it through. Verify by reading the file:

Run: `cat components/IntelligencePreview.tsx`
Expected: The `<IntelligenceCard {...piece} featured={i === 0} />` line should already pass image automatically via spread.

No edit required.

- [ ] **Step 2: `app/intelligence/page.tsx` — no functional changes needed**

Same logic — `<IntelligenceCard {...piece} />` spreads everything. Verify:

Run: `cat app/intelligence/page.tsx | grep IntelligenceCard`
Expected: `<IntelligenceCard {...piece} />` — spreads everything, no edit needed.

- [ ] **Step 3: Verify in dev server**

Run: `npm run dev`
Visit http://localhost:3000 and http://localhost:3000/intelligence.

Verify:
- Home: 3 cards, first is featured (larger title + larger thumb), accordion works on all three.
- `/intelligence`: same 3 cards (currently), all standard size, accordion works.

- [ ] **Step 4: Commit (only if edits were needed)**

If no edits were needed, no commit. Otherwise:

```bash
git add components/IntelligencePreview.tsx app/intelligence/page.tsx
git commit -m "feat(intelligence-card): wire image prop through consumers"
```

---

## Task 7 — Extend FadeIn with optional `rise` prop

**Files:**
- Modify: `components/FadeIn.tsx`

- [ ] **Step 1: Replace `components/FadeIn.tsx`**

```tsx
"use client";
import { useEffect, useRef } from "react";

interface FadeInProps {
  children: React.ReactNode;
  delay?: number;
  threshold?: number;
  rise?: number; // optional translateY in px (e.g., 40 to rise from 40px below)
  as?: keyof React.JSX.IntrinsicElements;
  className?: string;
}

export default function FadeIn({
  children,
  delay = 0,
  threshold = 0.85,
  rise = 0,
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
      el.style.transform = "translateY(0)";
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
          {
            clipPath: "inset(0 0 100% 0)",
            opacity: 1,
            y: rise,
          },
          {
            clipPath: "inset(0 0 0% 0)",
            opacity: 1,
            y: 0,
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
  }, [delay, threshold, rise]);

  // @ts-expect-error — dynamic tag with forwarded ref
  return (
    <Tag
      ref={ref}
      className={className}
      style={{
        clipPath: "inset(0 0 100% 0)",
        transform: rise ? `translateY(${rise}px)` : undefined,
      }}
    >
      {children}
    </Tag>
  );
}
```

- [ ] **Step 2: Verify TypeScript compiles**

Run: `npx tsc --noEmit`
Expected: No errors.

- [ ] **Step 3: Verify existing FadeIn usages still work**

Run: `npm run dev`
Visit http://localhost:3000 and scroll through; all existing reveals (ThesisBlock, IntelligencePreview header, etc.) should behave exactly as before since `rise` defaults to 0.

- [ ] **Step 4: Commit**

```bash
git add components/FadeIn.tsx
git commit -m "feat(fade-in): add optional rise prop for translateY-on-enter"
```

---

## Task 8 — Add scroll parallax + scroll-indicator fade to Hero

**Files:**
- Modify: `components/Hero.tsx`

Adds two ScrollTrigger scrub animations:
1. Hero content (text container) translates up at 0.5× scroll speed.
2. Scroll indicator fades 1 → 0 over the first 25% of hero scroll.

The shader fade is added in the next task.

- [ ] **Step 1: Add scroll-parallax + indicator-fade effect**

In `components/Hero.tsx`, add a new `useEffect` after the existing entrance-animation `useEffect` (around line 66, after the closing of the existing effect). Also add a ref for the content container.

Add this ref declaration with the other refs (near line 11–16):

```tsx
const contentRef = useRef<HTMLDivElement>(null);
```

Wrap the content `<div className="relative z-10 ...">` so it uses the new ref:

```tsx
<div
  ref={contentRef}
  className="relative z-10 flex flex-col items-start gap-7 max-w-[820px] flex-1 justify-center"
>
```

Add this `useEffect` after the existing entrance effect, before the `return`:

```tsx
useEffect(() => {
  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (prefersReduced) return;

  let cleanup: (() => void) | undefined;

  (async () => {
    const { gsap } = await import("gsap");
    const { ScrollTrigger } = await import("gsap/ScrollTrigger");
    gsap.registerPlugin(ScrollTrigger);

    const heroSection = contentRef.current?.parentElement;
    if (!heroSection) return;

    const parallaxTween = gsap.to(contentRef.current, {
      y: () => -heroSection.offsetHeight * 0.5,
      ease: "none",
      scrollTrigger: {
        trigger: heroSection,
        start: "top top",
        end: "bottom top",
        scrub: 0.5,
      },
    });

    const indicatorTween = gsap.to(scrollRef.current, {
      opacity: 0,
      ease: "none",
      scrollTrigger: {
        trigger: heroSection,
        start: "top top",
        end: "top+=25% top",
        scrub: 0.5,
      },
    });

    cleanup = () => {
      parallaxTween.scrollTrigger?.kill();
      indicatorTween.scrollTrigger?.kill();
      parallaxTween.kill();
      indicatorTween.kill();
    };
  })();

  return () => cleanup?.();
}, []);
```

- [ ] **Step 2: Manual verification**

Run: `npm run dev`
Open http://localhost:3000. Wait for hero entrance to complete (~3s), then scroll slowly.

Verify:
- Hero text moves up at roughly half the speed of the scroll.
- Scroll indicator fades out quickly within the first ~25% of hero scroll.
- No visual glitches as you scroll past the hero.

- [ ] **Step 3: Verify reduced motion**

Toggle Reduce Motion on (System Settings → Accessibility → Display → Reduce Motion on macOS, or DevTools → Rendering → Emulate CSS media feature `prefers-reduced-motion: reduce`).

Reload. Scroll.
Expected: No parallax. Hero text scrolls naturally at 1× speed.

- [ ] **Step 4: Commit**

```bash
git add components/Hero.tsx
git commit -m "feat(hero): scroll parallax + indicator fade on scroll"
```

---

## Task 9 — Add shader opacity fade tied to hero scroll progress

**Files:**
- Modify: `components/Hero.tsx`

The cleanest place to fade the shader's opacity is on a wrapper div around `<HeroShader />` in Hero.tsx (HeroShader manages its own internal opacity for the entrance fade-in; the outer wrapper's opacity multiplies with it).

- [ ] **Step 1: Wrap HeroShader in a fade wrapper**

In `components/Hero.tsx`, add a ref:

```tsx
const shaderFadeRef = useRef<HTMLDivElement>(null);
```

Replace the `<HeroShader />` line in the JSX (around line 73) with:

```tsx
<div ref={shaderFadeRef} className="absolute inset-0">
  <HeroShader />
</div>
```

- [ ] **Step 2: Add the shader fade tween to the parallax effect**

Modify the parallax `useEffect` from Task 8. Add a third tween inside the async block, just before the `cleanup = ...` line:

```tsx
const shaderTween = gsap.to(shaderFadeRef.current, {
  opacity: 0,
  ease: "none",
  scrollTrigger: {
    trigger: heroSection,
    start: "top+=50% top",
    end: "bottom top",
    scrub: 0.5,
  },
});
```

Update the cleanup function to include `shaderTween`:

```tsx
cleanup = () => {
  parallaxTween.scrollTrigger?.kill();
  indicatorTween.scrollTrigger?.kill();
  shaderTween.scrollTrigger?.kill();
  parallaxTween.kill();
  indicatorTween.kill();
  shaderTween.kill();
};
```

- [ ] **Step 3: Manual verification**

Run: `npm run dev`
Open http://localhost:3000. Wait for entrance (~3s), then scroll slowly past the hero.

Verify:
- During the first 50% of hero scroll: shader is at full opacity.
- From 50% to 100% of hero scroll: shader fades to 0.
- By the time the hero is fully scrolled past, shader is invisible.

- [ ] **Step 4: Commit**

```bash
git add components/Hero.tsx
git commit -m "feat(hero): fade HeroShader during second half of hero scroll"
```

---

## Task 10 — Create HorizonDivider component

**Files:**
- Create: `components/HorizonDivider.tsx`

A new component that renders the hairline horizon. It accepts a ref-target prop pointing to the hero section so it can compute its scroll trigger relative to the hero/thesis boundary.

The component renders a `position: absolute` 1px hairline. The parent positions the wrapper (the hero section sets `position: relative` and the horizon goes at `bottom: 0` of the hero).

- [ ] **Step 1: Create the file**

```tsx
"use client";
import { useEffect, useRef } from "react";

interface HorizonDividerProps {
  triggerSelector: string; // CSS selector for the hero section
}

export default function HorizonDivider({ triggerSelector }: HorizonDividerProps) {
  const lineRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = lineRef.current;
    if (!el) return;

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const isTouch = window.matchMedia("(hover: none)").matches;

    // Reduced motion: line is already at full width via static style. No JS.
    if (prefersReduced) {
      el.style.transform = "scaleX(1)";
      return;
    }

    // Touch: one-shot draw via IntersectionObserver (avoids scrub jitter on mobile).
    if (isTouch) {
      const trigger = document.querySelector(triggerSelector) as HTMLElement | null;
      if (!trigger) return;

      const io = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting) {
              el.style.transition = "transform 800ms var(--ease-igniise)";
              el.style.transform = "scaleX(1)";
              io.disconnect();
              return;
            }
          }
        },
        { rootMargin: "-50% 0px 0px 0px" } // fires when trigger bottom passes viewport midpoint
      );
      io.observe(trigger);
      return () => io.disconnect();
    }

    // Desktop: GSAP ScrollTrigger scrub
    let cleanup: (() => void) | undefined;
    (async () => {
      const { gsap } = await import("gsap");
      const { ScrollTrigger } = await import("gsap/ScrollTrigger");
      gsap.registerPlugin(ScrollTrigger);

      const tween = gsap.fromTo(
        el,
        { scaleX: 0 },
        {
          scaleX: 1,
          ease: "none",
          scrollTrigger: {
            trigger: triggerSelector,
            start: "bottom 75%",
            end: "bottom 50%",
            scrub: 0.5,
          },
        }
      );

      cleanup = () => {
        tween.scrollTrigger?.kill();
        tween.kill();
      };
    })();

    return () => cleanup?.();
  }, [triggerSelector]);

  return (
    <div
      ref={lineRef}
      aria-hidden="true"
      className="absolute bottom-0 left-0 w-full pointer-events-none"
      style={{
        height: "1px",
        background: "var(--accent)",
        transform: "scaleX(0)",
        transformOrigin: "center",
        zIndex: 20,
      }}
    />
  );
}
```

- [ ] **Step 2: Verify TypeScript compiles**

Run: `npx tsc --noEmit`
Expected: No errors.

- [ ] **Step 3: Commit**

```bash
git add components/HorizonDivider.tsx
git commit -m "feat(horizon-divider): scroll-driven hairline divider component"
```

---

## Task 11 — Integrate HorizonDivider into Hero

**Files:**
- Modify: `components/Hero.tsx`

- [ ] **Step 1: Add a stable selector and the HorizonDivider element**

The HorizonDivider needs a CSS selector to find the hero section. Add `id="hero-section"` to the hero `<section>` element.

Modify the `<section>` opening tag:

```tsx
<section
  id="hero-section"
  className="relative min-h-screen flex flex-col overflow-hidden bg-surface-0"
  style={{ padding: "96px clamp(48px, 8vw, 120px) 0" }}
>
```

Import HorizonDivider at the top:

```tsx
import HorizonDivider from "./HorizonDivider";
```

Add the `<HorizonDivider />` element just before the closing `</section>`:

```tsx
      <HorizonDivider triggerSelector="#hero-section" />
    </section>
```

- [ ] **Step 2: Manual verification**

Run: `npm run dev`
Open http://localhost:3000. Wait for entrance, then scroll slowly past the hero.

Verify:
- A thin line appears at the bottom of the hero as you approach the boundary.
- The line draws from center outward as the boundary nears the viewport midpoint.
- The line is fully drawn by the time the boundary is at the viewport center.
- Reload at mid-thesis; the line is already at full width.

- [ ] **Step 3: Commit**

```bash
git add components/Hero.tsx
git commit -m "feat(hero): integrate horizon divider at hero/thesis boundary"
```

---

## Task 12 — Remove ThesisBlock border-t and add rise

**Files:**
- Modify: `components/ThesisBlock.tsx`

- [ ] **Step 1: Update ThesisBlock**

Replace the contents of `components/ThesisBlock.tsx`:

```tsx
import Link from "next/link";
import GoldRule from "./GoldRule";
import SectionContainer from "./SectionContainer";
import FadeIn from "./FadeIn";

export default function ThesisBlock() {
  return (
    <section className="py-24">
      <SectionContainer>
        <FadeIn rise={40}>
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
                  color: "color-mix(in srgb, var(--text-primary) 7%, transparent)",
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

Changes:
- Removed `border-t` and inline `borderColor` style (the horizon line is now the divider).
- Wrapped FadeIn now uses `rise={40}`.

- [ ] **Step 2: Manual verification**

Run: `npm run dev`
Open http://localhost:3000.

Verify:
- No double divider between hero and thesis (the horizon line is the only one).
- ThesisBlock content rises 40px into place on first entry.
- Scrolling back up and back down does not re-trigger the rise (it's `once: true`).

- [ ] **Step 3: Commit**

```bash
git add components/ThesisBlock.tsx
git commit -m "feat(thesis-block): remove redundant border-t, add rise on entry"
```

---

## Task 13 — Update documentation: HANDOFF, PRD, memory

**Files:**
- Modify: `HANDOFF.md`
- Modify: `igniise-PRD-v1.md`
- Create: `/Users/ramneek/.claude/projects/-Users-ramneek-Downloads-igniise/memory/cms_image_requirement.md`
- Modify: `/Users/ramneek/.claude/projects/-Users-ramneek-Downloads-igniise/memory/MEMORY.md`

- [ ] **Step 1: Update HANDOFF.md session log**

Append to the Session Log section in `HANDOFF.md` (before any next-steps or after the last `### YYYY-MM-DD` block):

```markdown
### 2026-05-24 (session 2)
- Designed + implemented intelligence card accordion (hover/tap reveals image + excerpt)
- Designed + implemented hero→thesis horizon transition (scroll-driven line that becomes the section divider)
- Added optional `image` field to `IntelligenceMeta`; populated 3 placeholder images
- Extended `FadeIn` with optional `rise` prop
- Removed `border-t` from ThesisBlock — horizon line is now the permanent divider
- Spec: `docs/superpowers/specs/2026-05-24-card-accordion-and-horizon-transition-design.md`
- Plan: `docs/superpowers/plans/2026-05-24-card-accordion-and-horizon-transition.md`

**CMS image requirement** — The future content pipeline phase must support a per-article image upload, populating `IntelligenceMeta.image = { src, alt }`. Authors should be required to provide both `src` and `alt`. Recommended source dimensions: 1600×1200 (4:3) or wider; rendered card crops via `object-fit: cover`.
```

- [ ] **Step 2: Update igniise-PRD-v1.md**

Find the section in `igniise-PRD-v1.md` that covers intelligence/articles content model (likely §4.2 or the data section). Append a paragraph:

```markdown
**Per-article image (added 2026-05-24).** Each intelligence article supports an optional image (`IntelligenceMeta.image = { src: string; alt: string }`) displayed in card listings (home preview + /intelligence index). The card accordion design (see `docs/superpowers/specs/2026-05-24-card-accordion-and-horizon-transition-design.md`) uses the image as both a small thumbnail (collapsed state) and a panel-filling visual (expanded state). The CMS phase must require authors to upload an image and provide alt text for every article. Recommended source: 1600×1200 (4:3) or wider, ≤200KB after optimization.
```

If you can't find the right section by skim, run:

```bash
grep -n "intelligence" igniise-PRD-v1.md | head -20
```

…and pick the most appropriate insertion point. If no obvious home, append to the end of the document under a new `## Per-article images` heading.

- [ ] **Step 3: Create the memory file for CMS image requirement**

Create `/Users/ramneek/.claude/projects/-Users-ramneek-Downloads-igniise/memory/cms_image_requirement.md`:

```markdown
---
name: cms-image-requirement
description: Future CMS phase must support per-article image upload for intelligence articles (src + alt). Required by the IntelligenceCard accordion design.
metadata:
  type: project
---

The IntelligenceCard accordion (introduced 2026-05-24) renders a per-article image both as a thumbnail (collapsed state, 52×52 / 72×72) and as a panel-filling visual (expanded state, ~38% panel width × full panel height, object-fit cover).

Schema: `IntelligenceMeta.image?: { src: string; alt: string }` (optional in TypeScript for backwards compatibility, but the CMS author flow should require both fields).

**Why:** The accordion design's payoff is the image reveal. Articles without an image fall back to a muted block with a single hairline diagonal — intentionally drab so authors feel the gap.

**How to apply:** When designing the CMS data integration phase, ensure the article authoring UI requires image upload (drag-drop or URL) plus alt text. Recommended source dimensions: 1600×1200 (4:3) or wider; rendered crops via object-fit: cover. Optimize to ≤200KB at JPEG ~85%.

Related: design spec at `docs/superpowers/specs/2026-05-24-card-accordion-and-horizon-transition-design.md`. Component code in `components/IntelligenceCard.tsx`.
```

- [ ] **Step 4: Add the pointer to MEMORY.md**

Append to `/Users/ramneek/.claude/projects/-Users-ramneek-Downloads-igniise/memory/MEMORY.md` under a "Project" section (create the section header if absent):

```markdown
- [CMS image requirement](cms_image_requirement.md) — future CMS phase must support per-article image upload; required by IntelligenceCard accordion
```

- [ ] **Step 5: Commit (repo files only — memory files are outside the repo)**

```bash
git add HANDOFF.md igniise-PRD-v1.md
git commit -m "docs: log accordion+horizon session, note CMS image requirement"
```

The memory file edits are outside the repository — no git action needed.

---

## Task 14 — Full manual verification

**Files:** None (verification only)

This is the final sweep. Run through every scenario from the spec's verification section.

- [ ] **Step 1: Start dev server fresh**

Run: `npm run dev`
Open http://localhost:3000.

- [ ] **Step 2: Card accordion — desktop**

- Hover each card on home page; verify the panel expands smoothly, the thumbnail fades out as the right-column image fades in, the excerpt wipes in from top, the `Read →` link appears.
- Hover off; verify reversal.
- Click anywhere on an expanded card body; verify navigation to the article page.
- Visit `/intelligence` and repeat with all cards (currently 3).

- [ ] **Step 3: Card accordion — mobile / touch**

In Chrome DevTools, enable device emulation (iPhone 14 or similar) and reload.

- Tap a card; verify it expands and URL does NOT change.
- Tap outside (e.g., in the section margin); verify the card collapses.
- Tap a card to expand it, then tap `Read →`; verify navigation.

- [ ] **Step 4: Card accordion — keyboard**

Disable device emulation, reload http://localhost:3000.

- Press Tab to move focus to the first intelligence card.
- Verify it expands as if hovered.
- Tab away; verify it collapses.

- [ ] **Step 5: Card accordion — reduced motion**

Toggle Reduce Motion (System Settings or DevTools Rendering panel: `prefers-reduced-motion: reduce`).

Reload http://localhost:3000.

- Verify every card is rendered permanently expanded (metadata + title + excerpt + image all visible).
- Verify no hover animation triggers.

Toggle Reduce Motion off and reload before continuing.

- [ ] **Step 6: Horizon transition — desktop**

Open http://localhost:3000.

- Scroll slowly from the top.
- Verify hero text drifts up at ~half scroll speed.
- Verify the scroll indicator fades out quickly within the first ~25% of hero scroll.
- Verify the shader fades to invisible during the second half of hero scroll.
- Verify a hairline appears at the bottom of the hero as the hero/thesis boundary approaches viewport midpoint, drawing from center outward.
- Verify the line is fully drawn at the boundary and stays as the divider.
- Reload partway down the page; verify line is already at full width.

- [ ] **Step 7: Horizon transition — mobile**

In DevTools, enable device emulation, reload.

- Scroll through the hero→thesis boundary.
- Verify no jittery parallax.
- Verify the horizon line draws once (smoothly) as the boundary enters view.
- Verify ThesisBlock content rises into place once.

- [ ] **Step 8: Horizon transition — reduced motion**

Re-enable Reduce Motion, reload.

- Verify hero scrolls naturally with no parallax.
- Verify horizon line is statically present at the section boundary.
- Verify ThesisBlock content is just there (no rise animation).

- [ ] **Step 9: Production build sanity check**

Run: `npm run build`
Expected: build succeeds with no TypeScript errors, no lint errors, no runtime errors.

If the build fails on a stylesheet selector issue (the long `.intelligence-card-panel > div > div > div:first-child > p` chains added in Task 4), simplify those selectors by adding semantic class names to the elements they target. The brittle selectors are the most likely failure point.

- [ ] **Step 10: Final commit (only if anything was tweaked during verification)**

If a bug was fixed during this verification pass:

```bash
git add <files-changed>
git commit -m "fix(intelligence-card|horizon): <one-line description>"
```

Otherwise, skip.

---

## Summary of files changed

**New:**
- `components/HorizonDivider.tsx`
- `public/intelligence/strait-spread.jpg`
- `public/intelligence/fed-pivot.jpg`
- `public/intelligence/governance.jpg`
- `docs/superpowers/specs/2026-05-24-card-accordion-and-horizon-transition-design.md` (already committed)
- `docs/superpowers/plans/2026-05-24-card-accordion-and-horizon-transition.md` (this file)
- `~/.claude/projects/.../memory/cms_image_requirement.md` (outside repo)

**Modified:**
- `lib/types.ts`
- `content/intelligence/metadata.ts`
- `components/IntelligenceCard.tsx`
- `components/FadeIn.tsx`
- `components/Hero.tsx`
- `components/ThesisBlock.tsx`
- `app/globals.css`
- `HANDOFF.md`
- `igniise-PRD-v1.md`
- `~/.claude/projects/.../memory/MEMORY.md` (outside repo)

**Not modified (verified no-op):**
- `components/IntelligencePreview.tsx` (already spreads `image` via `{...piece}`)
- `app/intelligence/page.tsx` (same)
- `components/SmoothScroll.tsx` (Lenis ↔ ScrollTrigger wiring already present)
- `components/HeroShader.tsx` (opacity controlled externally via wrapping div in Hero.tsx)
