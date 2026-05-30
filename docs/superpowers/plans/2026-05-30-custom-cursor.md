# Custom Cursor Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Ship the v1 custom cursor described in `docs/superpowers/specs/2026-05-30-custom-cursor-design.md` — a single hairline ring with `mix-blend-mode: difference`, GSAP-smoothed tracking, hover-state scale + fill, click contract, CTA-only magnetism, and graceful fallbacks for touch / reduced-motion.

**Architecture:** A single client-only component `components/Cursor.tsx` mounted once in `app/layout.tsx`. Three nested DOM wrappers (`cursor-root` for position, `cursor-hover-scale` for hover scale via CSS class toggle, `cursor-click` for click scale via GSAP, `cursor-ring` for the visual). Position smoothing uses `gsap.quickTo`. Magnetism applied via a single rAF loop that checks proximity to elements marked with `data-magnetic`. Hover detection uses a single delegated `pointerover` / `pointerout` listener on `document`.

**Tech Stack:** Next.js 16 + React 19 (client component), TypeScript strict, Tailwind v4 (CSS via `@layer base` in `app/globals.css`), GSAP 3.15 (already a project dependency, dynamically imported per the existing project pattern).

**No test infrastructure** exists in this project. Verification is via `npm run lint`, `npm run build`, and manual browser checks. Each task ends with a browser checkpoint plus a commit.

---

## File Map

| File | Action | Responsibility |
|---|---|---|
| `components/Cursor.tsx` | Create | The cursor component: DOM, GSAP tracking, hover/click/magnetism logic, fallbacks |
| `app/globals.css` | Modify | `html { cursor: none }` under `@media (hover: hover)`, ring base styles in `@layer base` |
| `app/layout.tsx` | Modify | Mount `<Cursor />` inside `<body>`, after `<SmoothScroll>` |
| `components/Nav.tsx` | Modify | Add `data-magnetic` to each `NAV_LINKS` `<Link>` |
| `components/SubscribeForm.tsx` | Modify | Add `data-magnetic` to submit `<button>` |
| `components/SubscribePageForm.tsx` | Modify | Add `data-magnetic` to submit `<button>` |
| `components/IntelligenceCard.tsx` | Modify | Add `data-magnetic` to the `Read →` `<span data-read-link>` |

---

## Task 1: Scaffold component + base CSS — bare tracking ring

**Goal:** A white ring follows the pointer with raw 1:1 tracking on every page. No smoothing, no hover state, no magnetism yet. Verifies the mount + blend + z-index work end-to-end before adding behavior.

**Files:**
- Create: `components/Cursor.tsx`
- Modify: `app/globals.css` (append a new `@layer base` block at the end of the existing accordion block, before `/* ─── Base resets ─── */`)
- Modify: `app/layout.tsx`

- [ ] **Step 1: Create the bare component**

Create `components/Cursor.tsx`:

```tsx
"use client";
import { useEffect, useRef } from "react";

export default function Cursor() {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const handleMove = (e: PointerEvent) => {
      root.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0)`;
    };

    window.addEventListener("pointermove", handleMove);
    return () => window.removeEventListener("pointermove", handleMove);
  }, []);

  return (
    <div ref={rootRef} className="cursor-root" aria-hidden="true">
      <div className="cursor-hover-scale">
        <div className="cursor-click">
          <div className="cursor-ring" />
        </div>
      </div>
    </div>
  );
}
```

- [ ] **Step 2: Add base CSS**

Open `app/globals.css`. Find the closing `}` of the accordion's reduced-motion block (the one ending `.intelligence-card-read { ... }` then `}` then `}`). Immediately after that closing `}` of the `@layer base` block, add a NEW `@layer base` block:

```css
/* ─── Custom cursor ─────────────────────────────────────── */
@layer base {
  @media (hover: hover) {
    html {
      cursor: none;
    }
    a, button, [role="button"], input, textarea, select, label {
      cursor: none;
    }
  }

  .cursor-root {
    position: fixed;
    top: 0;
    left: 0;
    width: 0;
    height: 0;
    pointer-events: none;
    z-index: 9999;
    /* translate3d driven by JS; centering happens on the ring element */
    will-change: transform;
  }

  .cursor-hover-scale {
    transform: scale(1);
    transition: transform 280ms var(--ease-igniise);
    will-change: transform;
  }

  .cursor-click {
    transform: scale(1);
    will-change: transform;
  }

  .cursor-ring {
    width: 24px;
    height: 24px;
    border: 1px solid #fff;
    border-radius: 50%;
    background-color: transparent;
    /* Center on the cursor-root origin */
    transform: translate(-50%, -50%);
    mix-blend-mode: difference;
    transition: background-color 280ms var(--ease-igniise);
  }

  /* Touch / no-hover devices keep the OS cursor; the React component
     also no-ops on these, but this guards against any flicker. */
  @media (hover: none) {
    .cursor-root { display: none; }
  }
}
```

- [ ] **Step 3: Mount in `app/layout.tsx`**

Edit `app/layout.tsx`. Add the import alongside the existing component imports:

```tsx
import Cursor from "@/components/Cursor";
```

In the `<body>` JSX, add `<Cursor />` immediately after the existing `<SmoothScroll />`:

```tsx
        <SmoothScroll />
        <Cursor />
        <PageShell>{children}</PageShell>
```

- [ ] **Step 4: Run lint + build**

```bash
npm run lint
```
Expected: no new errors.

```bash
npm run build
```
Expected: build succeeds.

- [ ] **Step 5: Browser check**

```bash
npm run dev
```
Open `http://localhost:3000` in a desktop browser (hover-capable). Verify:
- A small white ring (~24px) follows your pointer 1:1.
- Over light backgrounds (the home page surface) it reads dark (difference inverts white → dark on light).
- Over the navy footer it reads light.
- Over the hero shader it stays visible against the swirl.
- The OS cursor is hidden everywhere on desktop.
- On a touch device or with devtools touch-emulation on, the OS cursor returns (or at minimum the ring is hidden).

- [ ] **Step 6: Commit**

```bash
git add components/Cursor.tsx app/globals.css app/layout.tsx
git commit -m "feat(cursor): scaffold custom cursor with bare tracking ring"
```

---

## Task 2: Smoothing + first-paint gate + off-window fade

**Goal:** Ring follows with a weighted lerp (~180ms catch-up), starts invisible until the first pointermove (no flash at 0,0), fades out when the pointer leaves the window.

**Files:**
- Modify: `components/Cursor.tsx`
- Modify: `app/globals.css` (add opacity + transition to `.cursor-root`)

- [ ] **Step 1: Add opacity base style**

In `app/globals.css`, update `.cursor-root` to start at opacity 0 with a fade transition:

```css
  .cursor-root {
    position: fixed;
    top: 0;
    left: 0;
    width: 0;
    height: 0;
    pointer-events: none;
    z-index: 9999;
    opacity: 0;
    transition: opacity 200ms linear;
    will-change: transform, opacity;
  }

  .cursor-root[data-ready="true"] {
    opacity: 1;
  }

  .cursor-root[data-offscreen="true"] {
    opacity: 0;
  }
```

(Replace the existing `.cursor-root` block from Task 1 — do not duplicate.)

- [ ] **Step 2: Rewrite the component with GSAP smoothing**

Replace the entire contents of `components/Cursor.tsx`:

```tsx
"use client";
import { useEffect, useRef } from "react";

export default function Cursor() {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    let cleanup = () => {};

    (async () => {
      const { gsap } = await import("gsap");

      const quickX = gsap.quickTo(root, "x", { duration: 0.18, ease: "power3" });
      const quickY = gsap.quickTo(root, "y", { duration: 0.18, ease: "power3" });

      let firstMove = true;

      const handleMove = (e: PointerEvent) => {
        if (firstMove) {
          // Snap to first position with no smoothing so the ring appears at
          // the actual pointer, not lerping in from (0, 0).
          gsap.set(root, { x: e.clientX, y: e.clientY });
          root.dataset.ready = "true";
          firstMove = false;
        } else {
          quickX(e.clientX);
          quickY(e.clientY);
        }
      };

      const handleLeave = () => {
        root.dataset.offscreen = "true";
      };

      const handleEnter = () => {
        root.dataset.offscreen = "false";
      };

      window.addEventListener("pointermove", handleMove);
      document.documentElement.addEventListener("pointerleave", handleLeave);
      document.documentElement.addEventListener("pointerenter", handleEnter);

      cleanup = () => {
        window.removeEventListener("pointermove", handleMove);
        document.documentElement.removeEventListener("pointerleave", handleLeave);
        document.documentElement.removeEventListener("pointerenter", handleEnter);
      };
    })();

    return () => cleanup();
  }, []);

  return (
    <div ref={rootRef} className="cursor-root" aria-hidden="true">
      <div className="cursor-hover-scale">
        <div className="cursor-click">
          <div className="cursor-ring" />
        </div>
      </div>
    </div>
  );
}
```

- [ ] **Step 3: Run lint + build**

```bash
npm run lint && npm run build
```
Expected: both pass.

- [ ] **Step 4: Browser check**

```bash
npm run dev
```
Verify:
- On page load with the cursor outside the window, NO ring is visible.
- Moving the pointer into the window: the ring appears at the pointer (not at 0,0) and tracks with a slight weighted lag.
- Moving the pointer fast and stopping: the ring catches up smoothly over ~180ms.
- Moving the pointer outside the window: the ring fades out over 200ms.
- Re-entering: ring fades back in.

- [ ] **Step 5: Commit**

```bash
git add components/Cursor.tsx app/globals.css
git commit -m "feat(cursor): add gsap.quickTo smoothing + first-paint gate + off-window fade"
```

---

## Task 3: Hover state — single delegated listener, scale + fill

**Goal:** Ring grows from 24px → 36px (effective) and fills with translucent white when the pointer is over any element matching the interactive selector.

**Files:**
- Modify: `components/Cursor.tsx`
- Modify: `app/globals.css`

- [ ] **Step 1: Add hover-state CSS**

In `app/globals.css`, update the cursor block. Add the hovered-state rules INSIDE the existing `@layer base { ... }` block for the cursor:

```css
  .cursor-root[data-hovered="true"] .cursor-hover-scale {
    transform: scale(1.5);
  }

  .cursor-root[data-hovered="true"] .cursor-ring {
    background-color: rgba(255, 255, 255, 0.12);
  }
```

- [ ] **Step 2: Add delegated hover detection to the component**

Edit `components/Cursor.tsx`. Inside the IIFE in `useEffect`, add a delegated listener and extend `cleanup`. The full updated component:

```tsx
"use client";
import { useEffect, useRef } from "react";

const HOVER_SELECTOR =
  'a, button, [role="button"], [data-interactive], input, textarea, label, select, .intelligence-card';

export default function Cursor() {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    let cleanup = () => {};

    (async () => {
      const { gsap } = await import("gsap");

      const quickX = gsap.quickTo(root, "x", { duration: 0.18, ease: "power3" });
      const quickY = gsap.quickTo(root, "y", { duration: 0.18, ease: "power3" });

      let firstMove = true;

      const handleMove = (e: PointerEvent) => {
        if (firstMove) {
          gsap.set(root, { x: e.clientX, y: e.clientY });
          root.dataset.ready = "true";
          firstMove = false;
        } else {
          quickX(e.clientX);
          quickY(e.clientY);
        }
      };

      const handleLeave = () => {
        root.dataset.offscreen = "true";
      };

      const handleEnter = () => {
        root.dataset.offscreen = "false";
      };

      const handleOver = (e: PointerEvent) => {
        const target = e.target as Element | null;
        if (target?.closest?.(HOVER_SELECTOR)) {
          root.dataset.hovered = "true";
        }
      };

      const handleOut = (e: PointerEvent) => {
        const target = e.target as Element | null;
        // relatedTarget is where the pointer is going. If it's still inside an
        // interactive element, stay hovered.
        const relatedInteractive =
          e.relatedTarget instanceof Element &&
          e.relatedTarget.closest(HOVER_SELECTOR);
        if (target?.closest?.(HOVER_SELECTOR) && !relatedInteractive) {
          root.dataset.hovered = "false";
        }
      };

      window.addEventListener("pointermove", handleMove);
      document.documentElement.addEventListener("pointerleave", handleLeave);
      document.documentElement.addEventListener("pointerenter", handleEnter);
      document.addEventListener("pointerover", handleOver);
      document.addEventListener("pointerout", handleOut);

      cleanup = () => {
        window.removeEventListener("pointermove", handleMove);
        document.documentElement.removeEventListener("pointerleave", handleLeave);
        document.documentElement.removeEventListener("pointerenter", handleEnter);
        document.removeEventListener("pointerover", handleOver);
        document.removeEventListener("pointerout", handleOut);
      };
    })();

    return () => cleanup();
  }, []);

  return (
    <div ref={rootRef} className="cursor-root" aria-hidden="true">
      <div className="cursor-hover-scale">
        <div className="cursor-click">
          <div className="cursor-ring" />
        </div>
      </div>
    </div>
  );
}
```

- [ ] **Step 3: Run lint + build**

```bash
npm run lint && npm run build
```
Expected: both pass.

- [ ] **Step 4: Browser check**

```bash
npm run dev
```
Verify:
- Hover over a nav link (`/intelligence`, `/thesis`, `/subscribe`): ring scales up and fills with translucent white.
- Hover over the subscribe button on `/subscribe`: same scale + fill.
- Hover over the email input field on `/subscribe`: same scale + fill, native text caret still appears inside the input.
- Hover over an IntelligenceCard on `/intelligence`: same scale + fill (accordion opens as well — independent behavior).
- Hover over body text on `/thesis`: ring stays at idle size. Text selection still works (highlight a sentence).
- Move from one interactive element to another (e.g., link to link): ring stays expanded (no flicker to idle).

- [ ] **Step 5: Commit**

```bash
git add components/Cursor.tsx app/globals.css
git commit -m "feat(cursor): hover-state scale + fill on interactive elements"
```

---

## Task 4: Click feedback

**Goal:** On pointerdown the ring contracts to scale(0.85); on pointerup it returns to scale(1). Composes with the hover-state scale via the separate DOM layer.

**Files:**
- Modify: `components/Cursor.tsx`

- [ ] **Step 1: Add click handlers**

Edit `components/Cursor.tsx`. Inside the IIFE, after the hover handlers, add click handlers that target the `.cursor-click` element via `gsap.to`. Add a ref-look-up at the top of the IIFE.

Replace the IIFE body (the part after `const root = rootRef.current; if (!root) return;`) with the following expanded version. Show all existing handlers plus the new click handlers; do not omit any prior code:

```tsx
    (async () => {
      const { gsap } = await import("gsap");

      const clickEl = root.querySelector<HTMLDivElement>(".cursor-click");

      const quickX = gsap.quickTo(root, "x", { duration: 0.18, ease: "power3" });
      const quickY = gsap.quickTo(root, "y", { duration: 0.18, ease: "power3" });

      let firstMove = true;

      const handleMove = (e: PointerEvent) => {
        if (firstMove) {
          gsap.set(root, { x: e.clientX, y: e.clientY });
          root.dataset.ready = "true";
          firstMove = false;
        } else {
          quickX(e.clientX);
          quickY(e.clientY);
        }
      };

      const handleLeave = () => {
        root.dataset.offscreen = "true";
      };

      const handleEnter = () => {
        root.dataset.offscreen = "false";
      };

      const handleOver = (e: PointerEvent) => {
        const target = e.target as Element | null;
        if (target?.closest?.(HOVER_SELECTOR)) {
          root.dataset.hovered = "true";
        }
      };

      const handleOut = (e: PointerEvent) => {
        const target = e.target as Element | null;
        const relatedInteractive =
          e.relatedTarget instanceof Element &&
          e.relatedTarget.closest(HOVER_SELECTOR);
        if (target?.closest?.(HOVER_SELECTOR) && !relatedInteractive) {
          root.dataset.hovered = "false";
        }
      };

      const handleDown = () => {
        if (!clickEl) return;
        gsap.to(clickEl, { scale: 0.85, duration: 0.12, ease: "power2.out" });
      };

      const handleUp = () => {
        if (!clickEl) return;
        gsap.to(clickEl, { scale: 1, duration: 0.2, ease: "power2.out" });
      };

      window.addEventListener("pointermove", handleMove);
      document.documentElement.addEventListener("pointerleave", handleLeave);
      document.documentElement.addEventListener("pointerenter", handleEnter);
      document.addEventListener("pointerover", handleOver);
      document.addEventListener("pointerout", handleOut);
      window.addEventListener("pointerdown", handleDown);
      window.addEventListener("pointerup", handleUp);

      cleanup = () => {
        window.removeEventListener("pointermove", handleMove);
        document.documentElement.removeEventListener("pointerleave", handleLeave);
        document.documentElement.removeEventListener("pointerenter", handleEnter);
        document.removeEventListener("pointerover", handleOver);
        document.removeEventListener("pointerout", handleOut);
        window.removeEventListener("pointerdown", handleDown);
        window.removeEventListener("pointerup", handleUp);
      };
    })();
```

- [ ] **Step 2: Run lint + build**

```bash
npm run lint && npm run build
```
Expected: both pass.

- [ ] **Step 3: Browser check**

```bash
npm run dev
```
Verify:
- Click and hold the mouse button on the home page background: ring contracts to ~85% of current size, expands back on release.
- Click and hold over a nav link (ring is in hover state): ring contracts from its hovered 1.5x scale, expands back to 1.5x on release.
- Mouse-down + drag-out without releasing: ring stays contracted until release.

- [ ] **Step 4: Commit**

```bash
git add components/Cursor.tsx
git commit -m "feat(cursor): click contract feedback"
```

---

## Task 5: Magnetism + apply `data-magnetic` to CTAs

**Goal:** Ring is pulled toward elements with `data-magnetic` when the pointer is within 40px of their center. Pull strength: 35% of offset. Mark the Nav links, Subscribe submit buttons, and the `Read →` link.

**Files:**
- Modify: `components/Cursor.tsx`
- Modify: `components/Nav.tsx`
- Modify: `components/SubscribeForm.tsx`
- Modify: `components/SubscribePageForm.tsx`
- Modify: `components/IntelligenceCard.tsx`

- [ ] **Step 1: Add magnetism logic to the component**

Edit `components/Cursor.tsx`. The magnetism check runs inside `handleMove` BEFORE we call `quickX` / `quickY`. We compute the pulled target position and pass that instead of the raw pointer.

Update `handleMove` (only this handler — leave the rest of the IIFE intact):

```tsx
      const MAGNET_RADIUS = 40;
      const MAGNET_STRENGTH = 0.35;

      const computeMagnet = (px: number, py: number): { x: number; y: number } => {
        const magnetics = document.querySelectorAll<HTMLElement>("[data-magnetic]");
        for (const el of magnetics) {
          const rect = el.getBoundingClientRect();
          const cx = rect.left + rect.width / 2;
          const cy = rect.top + rect.height / 2;
          const dx = cx - px;
          const dy = cy - py;
          const dist = Math.hypot(dx, dy);
          if (dist < MAGNET_RADIUS) {
            return {
              x: px + dx * MAGNET_STRENGTH,
              y: py + dy * MAGNET_STRENGTH,
            };
          }
        }
        return { x: px, y: py };
      };

      const handleMove = (e: PointerEvent) => {
        const { x, y } = computeMagnet(e.clientX, e.clientY);
        if (firstMove) {
          gsap.set(root, { x, y });
          root.dataset.ready = "true";
          firstMove = false;
        } else {
          quickX(x);
          quickY(y);
        }
      };
```

Place the `MAGNET_RADIUS` / `MAGNET_STRENGTH` constants and `computeMagnet` function just above `handleMove` so they share scope.

- [ ] **Step 2: Add `data-magnetic` to nav links**

Edit `components/Nav.tsx`. On the desktop `<Link>` inside the `NAV_LINKS.map`, add the attribute. Current element (around line 52):

```tsx
              <Link
                key={href}
                href={href}
                className={`relative font-sans text-[11px] uppercase tracking-[0.18em] transition-colors duration-300 ${
                  isActive
                    ? "text-accent"
                    : "text-text-muted hover:text-text-primary"
                }`}
                aria-current={isActive ? "page" : undefined}
              >
```

Add `data-magnetic` between `href` and `className`:

```tsx
              <Link
                key={href}
                href={href}
                data-magnetic
                className={`relative font-sans text-[11px] uppercase tracking-[0.18em] transition-colors duration-300 ${
                  isActive
                    ? "text-accent"
                    : "text-text-muted hover:text-text-primary"
                }`}
                aria-current={isActive ? "page" : undefined}
              >
```

- [ ] **Step 3: Add `data-magnetic` to `SubscribeForm` submit**

Edit `components/SubscribeForm.tsx`. Around line 93:

```tsx
        <button
          type="submit"
          disabled={submitting}
          className="btn-sweep px-6 py-3 font-sans text-[11px] uppercase tracking-[0.2em] bg-accent text-surface-0 disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap"
        >
```

Add `data-magnetic` after `disabled`:

```tsx
        <button
          type="submit"
          disabled={submitting}
          data-magnetic
          className="btn-sweep px-6 py-3 font-sans text-[11px] uppercase tracking-[0.2em] bg-accent text-surface-0 disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap"
        >
```

- [ ] **Step 4: Add `data-magnetic` to `SubscribePageForm` submit**

Edit `components/SubscribePageForm.tsx`. Around line 167:

```tsx
      <button
        type="submit"
        disabled={submitting}
        className="btn-sweep w-full py-4 font-sans text-[11px] uppercase tracking-[0.22em] bg-accent text-surface-0 disabled:opacity-50 disabled:cursor-not-allowed mt-2"
      >
```

Add `data-magnetic`:

```tsx
      <button
        type="submit"
        disabled={submitting}
        data-magnetic
        className="btn-sweep w-full py-4 font-sans text-[11px] uppercase tracking-[0.22em] bg-accent text-surface-0 disabled:opacity-50 disabled:cursor-not-allowed mt-2"
      >
```

- [ ] **Step 5: Add `data-magnetic` to `IntelligenceCard` Read link**

Edit `components/IntelligenceCard.tsx`. Find the `Read →` `<span>` (it already has `data-read-link`):

```tsx
              <span
                data-read-link
                className="intelligence-card-read link-sweep relative font-sans text-[11px] uppercase tracking-[0.18em] text-accent mt-6 inline-block"
              >
                Read →
              </span>
```

Add `data-magnetic` alongside:

```tsx
              <span
                data-read-link
                data-magnetic
                className="intelligence-card-read link-sweep relative font-sans text-[11px] uppercase tracking-[0.18em] text-accent mt-6 inline-block"
              >
                Read →
              </span>
```

- [ ] **Step 6: Run lint + build**

```bash
npm run lint && npm run build
```
Expected: both pass.

- [ ] **Step 7: Browser check**

```bash
npm run dev
```
Verify on `http://localhost:3000`:
- Approach the Intelligence / Thesis / Subscribe nav link slowly — within ~40px the ring snaps closer to the link center, but the pointer position is still in the original spot.
- Move past the nav link and out the other side — the ring releases.

On `/intelligence`, open a card (hover to expand) — the `Read →` link should now be magnetic. Approach it: ring snaps. Move away: releases.

On `/subscribe`, approach the Request Access submit button: ring snaps.

On `/`, approach the embedded Subscribe submit button at the bottom of the page: ring snaps.

Non-magnetic elements (links inside body text on `/thesis`, the IntelligenceCard body itself) should NOT pull the ring — they only trigger the hover state from Task 3.

- [ ] **Step 8: Commit**

```bash
git add components/Cursor.tsx components/Nav.tsx components/SubscribeForm.tsx components/SubscribePageForm.tsx components/IntelligenceCard.tsx
git commit -m "feat(cursor): CTA magnetism + tag Nav/Subscribe/Read links"
```

---

## Task 6: Edge cases — touch, reduced motion, visibility

**Goal:** Component no-ops on touch devices; reduced-motion users get instant tracking with no magnetism / scale animations; tab-switch hides the ring.

**Files:**
- Modify: `components/Cursor.tsx`
- Modify: `app/globals.css`

- [ ] **Step 1: Add reduced-motion CSS overrides**

In `app/globals.css`, inside the cursor `@layer base` block, add a reduced-motion override (place it AFTER all other cursor rules, but BEFORE the closing `}` of the `@layer base`):

```css
  @media (prefers-reduced-motion: reduce) {
    .cursor-hover-scale,
    .cursor-click,
    .cursor-ring {
      transition: none !important;
    }
  }
```

- [ ] **Step 2: Update the component with all three guards**

Replace the entire contents of `components/Cursor.tsx` with the final version:

```tsx
"use client";
import { useEffect, useRef } from "react";

const HOVER_SELECTOR =
  'a, button, [role="button"], [data-interactive], input, textarea, label, select, .intelligence-card';

const MAGNET_RADIUS = 40;
const MAGNET_STRENGTH = 0.35;

export default function Cursor() {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Touch / no-hover devices: do not mount any logic. CSS also hides the
    // element via @media (hover: none).
    if (typeof window === "undefined") return;
    if (!window.matchMedia("(hover: hover)").matches) return;

    const root = rootRef.current;
    if (!root) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let cleanup = () => {};

    (async () => {
      const { gsap } = await import("gsap");

      const clickEl = root.querySelector<HTMLDivElement>(".cursor-click");

      const quickX = reduced
        ? null
        : gsap.quickTo(root, "x", { duration: 0.18, ease: "power3" });
      const quickY = reduced
        ? null
        : gsap.quickTo(root, "y", { duration: 0.18, ease: "power3" });

      let firstMove = true;

      const computeMagnet = (px: number, py: number): { x: number; y: number } => {
        if (reduced) return { x: px, y: py };
        const magnetics = document.querySelectorAll<HTMLElement>("[data-magnetic]");
        for (const el of magnetics) {
          const rect = el.getBoundingClientRect();
          const cx = rect.left + rect.width / 2;
          const cy = rect.top + rect.height / 2;
          const dx = cx - px;
          const dy = cy - py;
          const dist = Math.hypot(dx, dy);
          if (dist < MAGNET_RADIUS) {
            return {
              x: px + dx * MAGNET_STRENGTH,
              y: py + dy * MAGNET_STRENGTH,
            };
          }
        }
        return { x: px, y: py };
      };

      const handleMove = (e: PointerEvent) => {
        const { x, y } = computeMagnet(e.clientX, e.clientY);
        if (firstMove) {
          gsap.set(root, { x, y });
          root.dataset.ready = "true";
          firstMove = false;
          return;
        }
        if (reduced || !quickX || !quickY) {
          gsap.set(root, { x, y });
        } else {
          quickX(x);
          quickY(y);
        }
      };

      const handleLeave = () => {
        root.dataset.offscreen = "true";
      };

      const handleEnter = () => {
        root.dataset.offscreen = "false";
      };

      const handleOver = (e: PointerEvent) => {
        const target = e.target as Element | null;
        if (target?.closest?.(HOVER_SELECTOR)) {
          root.dataset.hovered = "true";
        }
      };

      const handleOut = (e: PointerEvent) => {
        const target = e.target as Element | null;
        const relatedInteractive =
          e.relatedTarget instanceof Element &&
          e.relatedTarget.closest(HOVER_SELECTOR);
        if (target?.closest?.(HOVER_SELECTOR) && !relatedInteractive) {
          root.dataset.hovered = "false";
        }
      };

      const handleDown = () => {
        if (!clickEl || reduced) return;
        gsap.to(clickEl, { scale: 0.85, duration: 0.12, ease: "power2.out" });
      };

      const handleUp = () => {
        if (!clickEl || reduced) return;
        gsap.to(clickEl, { scale: 1, duration: 0.2, ease: "power2.out" });
      };

      const handleVisibility = () => {
        if (document.visibilityState === "hidden") {
          root.dataset.offscreen = "true";
        }
      };

      window.addEventListener("pointermove", handleMove);
      document.documentElement.addEventListener("pointerleave", handleLeave);
      document.documentElement.addEventListener("pointerenter", handleEnter);
      document.addEventListener("pointerover", handleOver);
      document.addEventListener("pointerout", handleOut);
      window.addEventListener("pointerdown", handleDown);
      window.addEventListener("pointerup", handleUp);
      document.addEventListener("visibilitychange", handleVisibility);

      cleanup = () => {
        window.removeEventListener("pointermove", handleMove);
        document.documentElement.removeEventListener("pointerleave", handleLeave);
        document.documentElement.removeEventListener("pointerenter", handleEnter);
        document.removeEventListener("pointerover", handleOver);
        document.removeEventListener("pointerout", handleOut);
        window.removeEventListener("pointerdown", handleDown);
        window.removeEventListener("pointerup", handleUp);
        document.removeEventListener("visibilitychange", handleVisibility);
      };
    })();

    return () => cleanup();
  }, []);

  return (
    <div ref={rootRef} className="cursor-root" aria-hidden="true">
      <div className="cursor-hover-scale">
        <div className="cursor-click">
          <div className="cursor-ring" />
        </div>
      </div>
    </div>
  );
}
```

- [ ] **Step 3: Run lint + build**

```bash
npm run lint && npm run build
```
Expected: both pass.

- [ ] **Step 4: Browser check — touch emulation**

In Chrome DevTools, toggle device toolbar (Cmd-Shift-M), switch to a mobile profile (e.g. iPhone 14). Reload `http://localhost:3000`. Verify:
- No cursor ring visible.
- OS cursor / touch interaction works normally.

Toggle back to desktop, reload. Cursor ring returns.

- [ ] **Step 5: Browser check — reduced motion**

In macOS System Settings → Accessibility → Display → Reduce motion: ON. Reload the page. Verify:
- Ring still renders.
- Tracking is 1:1 (no lerp / smoothing — instant).
- Approaching a magnetic CTA: ring does NOT pull (magnetism off).
- Hovering an interactive element: ring scales / fills but with NO transition (instant).
- Clicking: no contract animation.

Turn reduced motion OFF, reload. All animations return.

- [ ] **Step 6: Browser check — tab switch**

Move the pointer to the middle of the page. Switch to another browser tab (Cmd-T to open new tab). Switch back. The ring should be hidden until you move the pointer again.

- [ ] **Step 7: Commit**

```bash
git add components/Cursor.tsx app/globals.css
git commit -m "feat(cursor): touch / reduced-motion / visibility fallbacks"
```

---

## Task 7: Final QA — cross-page, light + dark, build

**Goal:** Walk every page, verify the cursor behaves correctly in both light and dark theme.

**Files:** none (pure verification).

- [ ] **Step 1: Final lint + build**

```bash
npm run lint
npm run build
```
Expected: both pass with no new warnings.

- [ ] **Step 2: Page walk in light theme**

`npm run dev`. macOS in light mode. Visit each route and verify the listed behaviors:

- `/` (home)
  - Hero shader area: ring visible against the swirl (difference inverts to a contrasting tone)
  - Hovering the embedded Subscribe submit button at the bottom: magnetic pull + scale + fill
  - Scrolling: ring follows pointer normally, no jumps when the hero parallaxes
  - Navy footer: ring inverts to light, stays visible
- `/intelligence`
  - Hovering any card: card opens (accordion) AND ring scales + fills
  - With the card open, hovering the `Read →` link: magnetic pull + scale + fill
- `/intelligence/<any-slug>`
  - Hovering body text and selecting: ring stays idle, selection works
  - Hovering inline links in MDX (if any): ring scales + fills
- `/thesis`
  - Long-form Ledger prose: ring stays idle over body
  - Selecting text: works normally
- `/subscribe`
  - Subscribe page submit button: magnetic + scale + fill
  - Email input: scale + fill, native caret renders inside

- [ ] **Step 3: Page walk in dark theme**

macOS System Settings → Appearance → Dark. Reload. Walk the same routes. Verify the ring stays visible everywhere (difference inversion handles this; this is a check that nothing's broken).

- [ ] **Step 4: Update HANDOFF.md**

Append a new session entry to `HANDOFF.md` under `## Session Log`, dated today (`2026-05-30 (custom cursor)` if multiple entries that day):

```markdown
### 2026-05-30 (custom cursor)
- Shipped v1 custom cursor per `docs/superpowers/specs/2026-05-30-custom-cursor-design.md` and `docs/superpowers/plans/2026-05-30-custom-cursor.md`.
- Single hairline ring (24→36px on hover), `mix-blend-mode: difference`, GSAP `quickTo` smoothing.
- CTA-only magnetism via `data-magnetic` (Nav links, Subscribe forms, IntelligenceCard `Read →`).
- Three nested DOM wrappers (`cursor-root` for position, `cursor-hover-scale` for hover scale, `cursor-click` for click scale, `cursor-ring` for the visual) so GSAP transforms compose without collision.
- Touch + reduced-motion fallbacks: component no-ops on `(hover: none)`; reduced-motion disables smoothing, magnetism, and scale transitions but keeps the ring visible.
- v2 frosted-glass inner disc explicitly carved out in §10 of the spec as a future experiment.
```

Also update the gap list at the top of `HANDOFF.md`: remove item 6 ("Custom cursor — not yet brainstormed").

- [ ] **Step 5: Commit**

```bash
git add HANDOFF.md
git commit -m "docs(handoff): record custom cursor v1 ship"
```

---

## Done

The custom cursor v1 is shipped. Next obvious follow-ups (NOT in this plan):
- The frosted-glass v2 experiment (§10 of the spec).
- Wire `data-magnetic` into any future CTAs (hero CTAs once added).
- Lighthouse audit to confirm the cursor adds no measurable jank.
