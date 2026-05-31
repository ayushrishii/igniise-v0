# Preloader Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a first-visit-only full-screen preloader that draws the igniise logo outline, floods the fill from bottom to top, then lifts off the screen as a curtain — triggering the hero entrance animation mid-lift.

**Architecture:** A new `Preloader.tsx` client component mounts in `layout.tsx` above `PageShell` and runs a GSAP timeline on first session visit. It dispatches a `preloader:lifting` custom DOM event when the curtain begins to rise; `Hero.tsx` listens for this event on first visit and fires its entrance timeline on receipt. No shared state or context — the only contract between the two components is that single DOM event.

**Tech Stack:** React 19, Next.js 16, GSAP (already installed), sessionStorage, SVG `<clipPath>` for fill flood animation, CSS `data-preloading` attribute for cursor suppression.

**Spec:** `docs/superpowers/specs/2026-05-31-preloader-design.md`

---

## File Map

| Action | File | Responsibility |
|---|---|---|
| Create | `components/Preloader.tsx` | Full preloader: session gate, theme resolution, logo SVG, GSAP timeline, curtain lift, event dispatch |
| Modify | `app/layout.tsx` | Mount `<Preloader />` above `<PageShell>` |
| Modify | `components/Hero.tsx` | Session-gate the entrance effect; listen for `preloader:lifting` on first visit |
| Modify | `app/globals.css` | Add `html[data-preloading]` cursor-hide rule inside existing cursor `@layer base` block |

---

## Task 1: Add cursor-hide rule to globals.css

**Files:**
- Modify: `app/globals.css` (cursor `@layer base` block, currently ends at line ~481)

The preloader sets `data-preloading` on `<html>` while it's running. This rule hides the custom cursor elements during that window.

- [ ] **Step 1: Add the rule**

Open `app/globals.css`. Find the line:

```css
  @media (prefers-reduced-motion: reduce) {
    .cursor-hover-scale,
    .cursor-ring,
    .cursor-glass {
      transition: none !important;
    }
  }
}
```

This is the last block inside the cursor `@layer base { ... }`. Add the new rule immediately **before** the closing `}` of the block:

```css
  /* Preloader active: hide custom cursor until panel fully exits viewport. */
  html[data-preloading] .cursor-root,
  html[data-preloading] .cursor-glass {
    opacity: 0 !important;
  }
```

The full tail of the cursor block should now look like:

```css
  @media (prefers-reduced-motion: reduce) {
    .cursor-hover-scale,
    .cursor-ring,
    .cursor-glass {
      transition: none !important;
    }
  }

  /* Preloader active: hide custom cursor until panel fully exits viewport. */
  html[data-preloading] .cursor-root,
  html[data-preloading] .cursor-glass {
    opacity: 0 !important;
  }
}
```

- [ ] **Step 2: Commit**

```bash
git add app/globals.css
git commit -m "feat(preloader): hide custom cursor while preloader panel is active"
```

---

## Task 2: Create Preloader.tsx — skeleton with session gate and panel

**Files:**
- Create: `components/Preloader.tsx`

This task builds the component up to the point where it renders the correctly-themed full-screen panel. No animation yet.

- [ ] **Step 1: Create the file**

Create `components/Preloader.tsx` with the following content:

```tsx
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
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 9999,
        backgroundColor: panelColor,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <p style={{ color: logoColor, fontFamily: "sans-serif", fontSize: 14 }}>
        logo goes here
      </p>
    </div>
  );
}
```

- [ ] **Step 2: Mount in layout.tsx**

Open `app/layout.tsx`. Add the import and component:

```tsx
import Preloader from "@/components/Preloader";
```

Add `<Preloader />` as the **first child inside `<body>`**, before `<SmoothScroll />`:

```tsx
<body className="font-sans bg-surface-0 text-text-primary">
  <Preloader />
  <a
    href="#main-content"
    ...
  >
    Skip to content
  </a>
  <SmoothScroll />
  <Cursor />
  <PageShell>{children}</PageShell>
</body>
```

- [ ] **Step 3: Verify in browser**

Run `npm run dev`. Open the home page in a private/incognito window (clean sessionStorage). You should see a full-screen panel in the correct color for your OS theme. Reload — the panel should not appear (session key set). Open in another incognito window — panel reappears.

Open DevTools → check that `html[data-preloading]` attribute is set while the panel is visible. Custom cursor should be invisible.

- [ ] **Step 4: Commit**

```bash
git add components/Preloader.tsx app/layout.tsx
git commit -m "feat(preloader): scaffold session-gated full-screen panel"
```

---

## Task 3: Add inline SVG logo with two animation layers

**Files:**
- Modify: `components/Preloader.tsx`

The logo SVG is inlined (not the `<Logo>` component). Two layers of the same 5 paths are stacked: a stroke layer for the draw animation and a fill layer masked by a `<clipPath>` for the flood animation.

- [ ] **Step 1: Replace the placeholder `<p>` with the SVG structure**

Replace the `<p style={{ color: logoColor ... }}>logo goes here</p>` with:

```tsx
{/* Logo wrapper — sized to 260×130 (preserves 692/346 viewBox ratio) */}
<div style={{ position: "relative", width: 260, height: 130 }}>
  <svg
    viewBox="0 0 692 346"
    width="260"
    height="130"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    style={{ position: "absolute", inset: 0 }}
  >
    <defs>
      <clipPath id="preloader-fill-clip">
        {/*
          userSpaceOnUse coordinates match the 692×346 viewBox.
          Rect starts at y=346 (fully below content) and animates
          to y=0 — revealing fill from the bottom up.
        */}
        <rect
          ref={clipRectRef}
          x="0"
          y="346"
          width="692"
          height="346"
        />
      </clipPath>
    </defs>

    {/* Layer 1: stroke draw */}
    <g ref={strokeLayerRef}>
      <path d="M638.733 271.495C650.066 271.495 659.253 280.682 659.253 292.015C659.253 303.348 650.066 312.535 638.733 312.535C627.4 312.535 618.213 303.348 618.213 292.015C618.213 280.682 627.4 271.495 638.733 271.495ZM638.733 275.599C634.379 275.599 630.204 277.329 627.125 280.407C624.047 283.486 622.317 287.661 622.317 292.015C622.317 296.369 624.047 300.544 627.125 303.623C630.204 306.701 634.379 308.431 638.733 308.431C643.087 308.431 647.262 306.701 650.341 303.623C653.419 300.544 655.149 296.369 655.149 292.015C655.149 287.661 653.419 283.486 650.341 280.407C647.262 277.329 643.087 275.599 638.733 275.599ZM639.759 281.755C641.326 281.755 642.85 282.267 644.099 283.213C645.347 284.16 646.252 285.489 646.676 286.998C647.099 288.506 647.017 290.112 646.442 291.57C645.987 292.725 645.242 293.737 644.287 294.513C643.881 294.843 643.757 295.435 644.064 295.858L647.69 300.853C648.12 301.445 647.697 302.275 646.966 302.275H644.106C643.819 302.275 643.55 302.138 643.381 301.906L639.444 296.488C639.276 296.256 639.007 296.119 638.72 296.119H635.524C635.03 296.119 634.629 296.52 634.629 297.014V301.379C634.629 301.874 634.228 302.275 633.734 302.275H631.42C630.926 302.275 630.525 301.874 630.525 301.379V282.65C630.525 282.156 630.926 281.755 631.42 281.755H639.759ZM639.759 285.859H635.524C635.03 285.859 634.629 286.26 634.629 286.754V291.12C634.629 291.614 635.03 292.015 635.524 292.015H639.759C640.524 292.015 641.262 291.73 641.828 291.215C642.395 290.701 642.749 289.994 642.823 289.232L642.837 288.937C642.837 288.121 642.513 287.338 641.935 286.761C641.358 286.183 640.575 285.859 639.759 285.859Z" fill="none" stroke={logoColor} strokeWidth="2" />
      <path d="M313.774 168.523C313.774 158.633 305.756 150.615 295.865 150.615H269.003C259.113 150.615 251.095 158.633 251.095 168.523V186.431C251.095 196.322 259.113 204.339 269.003 204.339H295.865C305.756 204.339 313.774 196.322 313.774 186.431V168.523Z" fill="none" stroke={logoColor} strokeWidth="2" />
      <path d="M322.728 168.523C322.728 158.633 330.746 150.615 340.636 150.615H367.498C377.389 150.615 385.406 158.633 385.406 168.523V186.431C385.406 196.322 377.389 204.339 367.498 204.339H340.636C330.746 204.339 322.728 196.322 322.728 186.431V168.523Z" fill="none" stroke={logoColor} strokeWidth="2" />
      <path d="M322.728 258.064V298.357C322.728 308.248 330.746 316.266 340.636 316.266H586.874C596.764 316.266 604.782 308.248 604.782 298.357V216.041C604.782 211.406 602.985 206.952 599.769 203.614L515.372 116.032C504.412 104.658 512.472 85.6975 528.267 85.6975H586.874C596.764 85.6975 604.782 77.6797 604.782 67.7893V47.6426C604.782 37.7522 596.764 29.7344 586.874 29.7344H340.636C330.746 29.7344 322.728 37.7522 322.728 47.6426V70.0278C322.728 79.9183 330.746 87.936 340.636 87.936H398.05C402.85 87.936 407.449 89.863 410.816 93.2846L536.961 221.498C540.256 224.847 542.103 229.358 542.103 234.057V240.156C542.103 250.046 534.086 258.064 524.195 258.064H403.315C393.424 258.064 385.406 250.046 385.406 240.156V231.202C385.406 221.311 377.389 213.293 367.498 213.293H340.636C330.746 213.293 322.728 221.311 322.728 231.202V258.064Z" fill="none" stroke={logoColor} strokeWidth="2" />
      <path d="M49.6277 316.266C39.7373 316.266 31.7195 308.248 31.7195 298.357V216.041C31.7195 211.406 33.5164 206.952 36.7324 203.614L145.079 91.1793C148.454 87.6765 153.11 85.6975 157.974 85.6975H233.187C243.077 85.6975 251.095 77.6797 251.095 67.7893V47.6426C251.095 37.7522 259.113 29.7344 269.003 29.7344H295.865C305.756 29.7344 313.774 37.7522 313.774 47.6426V70.0278C313.774 79.9183 305.756 87.936 295.865 87.936H238.451C233.651 87.936 229.052 89.863 225.686 93.2846L99.5409 221.498C96.2452 224.847 94.3982 229.358 94.3982 234.057V240.156C94.3982 250.046 102.416 258.064 112.306 258.064H204.086H233.187C243.077 258.064 251.095 250.046 251.095 240.156V231.202C251.095 221.311 259.113 213.293 269.003 213.293H295.865C305.756 213.293 313.774 221.311 313.774 231.202V258.064V298.357C313.774 308.248 305.756 316.266 295.865 316.266H49.6277Z" fill="none" stroke={logoColor} strokeWidth="2" />
    </g>

    {/* Layer 2: fill flood (clipped bottom-to-top) */}
    <g clipPath="url(#preloader-fill-clip)">
      <path d="M638.733 271.495C650.066 271.495 659.253 280.682 659.253 292.015C659.253 303.348 650.066 312.535 638.733 312.535C627.4 312.535 618.213 303.348 618.213 292.015C618.213 280.682 627.4 271.495 638.733 271.495ZM638.733 275.599C634.379 275.599 630.204 277.329 627.125 280.407C624.047 283.486 622.317 287.661 622.317 292.015C622.317 296.369 624.047 300.544 627.125 303.623C630.204 306.701 634.379 308.431 638.733 308.431C643.087 308.431 647.262 306.701 650.341 303.623C653.419 300.544 655.149 296.369 655.149 292.015C655.149 287.661 653.419 283.486 650.341 280.407C647.262 277.329 643.087 275.599 638.733 275.599ZM639.759 281.755C641.326 281.755 642.85 282.267 644.099 283.213C645.347 284.16 646.252 285.489 646.676 286.998C647.099 288.506 647.017 290.112 646.442 291.57C645.987 292.725 645.242 293.737 644.287 294.513C643.881 294.843 643.757 295.435 644.064 295.858L647.69 300.853C648.12 301.445 647.697 302.275 646.966 302.275H644.106C643.819 302.275 643.55 302.138 643.381 301.906L639.444 296.488C639.276 296.256 639.007 296.119 638.72 296.119H635.524C635.03 296.119 634.629 296.52 634.629 297.014V301.379C634.629 301.874 634.228 302.275 633.734 302.275H631.42C630.926 302.275 630.525 301.874 630.525 301.379V282.65C630.525 282.156 630.926 281.755 631.42 281.755H639.759ZM639.759 285.859H635.524C635.03 285.859 634.629 286.26 634.629 286.754V291.12C634.629 291.614 635.03 292.015 635.524 292.015H639.759C640.524 292.015 641.262 291.73 641.828 291.215C642.395 290.701 642.749 289.994 642.823 289.232L642.837 288.937C642.837 288.121 642.513 287.338 641.935 286.761C641.358 286.183 640.575 285.859 639.759 285.859Z" fill={logoColor} />
      <path d="M313.774 168.523C313.774 158.633 305.756 150.615 295.865 150.615H269.003C259.113 150.615 251.095 158.633 251.095 168.523V186.431C251.095 196.322 259.113 204.339 269.003 204.339H295.865C305.756 204.339 313.774 196.322 313.774 186.431V168.523Z" fill={logoColor} />
      <path d="M322.728 168.523C322.728 158.633 330.746 150.615 340.636 150.615H367.498C377.389 150.615 385.406 158.633 385.406 168.523V186.431C385.406 196.322 377.389 204.339 367.498 204.339H340.636C330.746 204.339 322.728 196.322 322.728 186.431V168.523Z" fill={logoColor} />
      <path d="M322.728 258.064V298.357C322.728 308.248 330.746 316.266 340.636 316.266H586.874C596.764 316.266 604.782 308.248 604.782 298.357V216.041C604.782 211.406 602.985 206.952 599.769 203.614L515.372 116.032C504.412 104.658 512.472 85.6975 528.267 85.6975H586.874C596.764 85.6975 604.782 77.6797 604.782 67.7893V47.6426C604.782 37.7522 596.764 29.7344 586.874 29.7344H340.636C330.746 29.7344 322.728 37.7522 322.728 47.6426V70.0278C322.728 79.9183 330.746 87.936 340.636 87.936H398.05C402.85 87.936 407.449 89.863 410.816 93.2846L536.961 221.498C540.256 224.847 542.103 229.358 542.103 234.057V240.156C542.103 250.046 534.086 258.064 524.195 258.064H403.315C393.424 258.064 385.406 250.046 385.406 240.156V231.202C385.406 221.311 377.389 213.293 367.498 213.293H340.636C330.746 213.293 322.728 221.311 322.728 231.202V258.064Z" fill={logoColor} />
      <path d="M49.6277 316.266C39.7373 316.266 31.7195 308.248 31.7195 298.357V216.041C31.7195 211.406 33.5164 206.952 36.7324 203.614L145.079 91.1793C148.454 87.6765 153.11 85.6975 157.974 85.6975H233.187C243.077 85.6975 251.095 77.6797 251.095 67.7893V47.6426C251.095 37.7522 259.113 29.7344 269.003 29.7344H295.865C305.756 29.7344 313.774 37.7522 313.774 47.6426V70.0278C313.774 79.9183 305.756 87.936 295.865 87.936H238.451C233.651 87.936 229.052 89.863 225.686 93.2846L99.5409 221.498C96.2452 224.847 94.3982 229.358 94.3982 234.057V240.156C94.3982 250.046 102.416 258.064 112.306 258.064H204.086H233.187C243.077 258.064 251.095 250.046 251.095 240.156V231.202C251.095 221.311 259.113 213.293 269.003 213.293H295.865C305.756 213.293 313.774 221.311 313.774 231.202V258.064V298.357C313.774 308.248 305.756 316.266 295.865 316.266H49.6277Z" fill={logoColor} />
    </g>
  </svg>
</div>
```

Also add the two refs at the top of the component (alongside `useState`/`useEffect`):

```tsx
import { useState, useEffect, useRef } from "react";
// ...
const strokeLayerRef = useRef<SVGGElement>(null);
const clipRectRef = useRef<SVGRectElement>(null);
```

- [ ] **Step 2: Verify in browser**

In an incognito window, the logo should appear as a flat filled shape (both layers visible, no animation yet). The fill layer is clipped below the viewBox (rect starts at y=346) so only the stroke layer is visible — you should see just the outlined paths on the panel background. *(If the fill is already showing: check that the `<rect y="346">` is correct.)*

- [ ] **Step 3: Commit**

```bash
git add components/Preloader.tsx
git commit -m "feat(preloader): inline SVG logo with stroke + fill-clip layers"
```

---

## Task 4: Add GSAP animation timeline

**Files:**
- Modify: `components/Preloader.tsx`

This task wires up the full GSAP sequence: stroke draw → fill flood → hold → curtain lift. After this task the complete preloader animation runs.

- [ ] **Step 1: Add the ref for the panel and the animation useEffect**

Add `panelRef` alongside the other refs:

```tsx
const panelRef = useRef<HTMLDivElement>(null);
```

Add `ref={panelRef}` to the outer `<div>` of the return:

```tsx
<div
  ref={panelRef}
  style={{
    position: "fixed",
    inset: 0,
    zIndex: 9999,
    backgroundColor: panelColor,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  }}
>
```

- [ ] **Step 2: Add the animation useEffect**

Add this effect after the session-gate `useEffect`. It runs only when `phase === "animating"`, at which point all refs are populated:

```tsx
useEffect(() => {
  if (phase !== "animating") return;

  const panel = panelRef.current;
  const strokeLayer = strokeLayerRef.current;
  const clipRect = clipRectRef.current;
  if (!panel || !strokeLayer || !clipRect) return;

  let tlKill: (() => void) | undefined;

  (async () => {
    const { gsap } = await import("gsap");

    // Measure each stroke path and set initial dash state (fully hidden)
    const strokePaths = Array.from(
      strokeLayer.querySelectorAll<SVGPathElement>("path")
    );
    strokePaths.forEach((path) => {
      const len = path.getTotalLength();
      gsap.set(path, { strokeDasharray: len, strokeDashoffset: len });
    });

    // Ensure clip rect starts fully below the logo content
    gsap.set(clipRect, { attr: { y: 346 } });

    const tl = gsap.timeline();
    tlKill = () => tl.kill();

    // 1. Stroke draw — paths animate in with slight stagger
    tl.to(strokePaths, {
      strokeDashoffset: 0,
      duration: 0.8,
      ease: "power2.inOut",
      stagger: 0.06,
    });

    // 2. Fill flood — clip rect sweeps from y=346 to y=0, revealing fill bottom-up
    //    Starts at t=0.6s (overlapping the tail of the stroke draw)
    tl.to(
      clipRect,
      { attr: { y: 0 }, duration: 0.7, ease: "expo.out" },
      0.6
    );

    // 3. Hold — ~0.6s at full logo (timeline reaches t≈1.9s before lift)
    tl.to({}, { duration: 0.6 });

    // 4. Curtain lift — panel translates up out of viewport
    tl.to(panel, {
      y: "-100%",
      duration: 0.9,
      ease: "power3.inOut",
      onStart: () => {
        document.dispatchEvent(new CustomEvent("preloader:lifting"));
      },
      onComplete: () => {
        document.documentElement.removeAttribute("data-preloading");
        sessionStorage.setItem("igniise_preloader_shown", "1");
        setPhase("done");
      },
    });
  })();

  return () => { tlKill?.(); };
}, [phase]);
```

- [ ] **Step 3: Verify in browser**

In an incognito window on the home page:
- The panel appears immediately (correct color for theme)
- Logo strokes draw in over ~0.8s with a slight stagger
- Fill floods up from the bottom over ~0.7s with a fast-then-slow `expo.out` feel
- Logo holds at full opacity for ~0.6s
- Panel lifts upward and exits the viewport over ~0.9s
- After the lift, the panel is gone and the page is interactive
- Reload in same tab → no preloader (session key set)

Check both light and dark OS themes.

- [ ] **Step 4: Commit**

```bash
git add components/Preloader.tsx
git commit -m "feat(preloader): GSAP timeline — stroke draw, fill flood, curtain lift"
```

---

## Task 5: Update Hero.tsx to coordinate with preloader

**Files:**
- Modify: `components/Hero.tsx`

On first visit, the Hero entrance fires when it receives the `preloader:lifting` event. On repeat visits, it fires with the original `delay: 0.1`. A 3s safety valve prevents a broken preloader from freezing the hero forever.

- [ ] **Step 1: Refactor the entrance useEffect**

In `components/Hero.tsx`, find the first `useEffect` (the entrance animation, not the scroll parallax one). Replace it entirely with:

```tsx
useEffect(() => {
  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let cleanup: (() => void) | undefined;

  (async () => {
    const { gsap } = await import("gsap");
    const chars = line2Ref.current.filter(Boolean);

    if (prefersReduced) {
      gsap.set(
        [line1Ref.current, ruleRef.current, descRef.current, ctasRef.current],
        { opacity: 1, y: 0 }
      );
      gsap.set(chars, { y: "0%" });
      gsap.set(ruleRef.current, { width: 48 });
      return;
    }

    const runTimeline = (delay: number) => {
      const tl = gsap.timeline({ delay });

      tl.fromTo(
        line1Ref.current,
        { y: "110%", opacity: 1 },
        { y: "0%", duration: 0.85, ease: "power3.out" }
      );
      tl.fromTo(
        chars,
        { y: "-110%" },
        { y: "0%", duration: 0.65, ease: "power3.out", stagger: 0.03 },
        "+=0.25"
      );
      tl.fromTo(
        ruleRef.current,
        { width: 0, opacity: 1 },
        { width: 48, duration: 0.9, ease: "power3.out" },
        "-=0.4"
      );
      tl.fromTo(
        [descRef.current, ctasRef.current],
        { opacity: 0, y: 8 },
        { opacity: 1, y: 0, duration: 0.7, ease: "power3.out", stagger: 0.1 },
        "-=0.4"
      );
    };

    const alreadyShown = sessionStorage.getItem("igniise_preloader_shown");

    if (alreadyShown) {
      // Repeat visit — fire immediately with original delay
      runTimeline(0.1);
    } else {
      // First visit — wait for preloader lift signal
      const onLifting = () => runTimeline(0);
      document.addEventListener("preloader:lifting", onLifting, { once: true });

      // Safety valve: unblock hero if preloader event never arrives
      const fallback = setTimeout(() => {
        document.removeEventListener("preloader:lifting", onLifting);
        runTimeline(0);
      }, 3000);

      cleanup = () => {
        document.removeEventListener("preloader:lifting", onLifting);
        clearTimeout(fallback);
      };
    }
  })();

  return () => cleanup?.();
}, []);
```

- [ ] **Step 2: Verify the full sequence in browser**

In an incognito window, open the home page:
1. Preloader panel covers the screen
2. Logo draws and fills
3. Panel begins to lift — at the same moment, hero text starts animating underneath
4. Panel fully exits while hero sequence is mid-play
5. Hero finishes normally

Then reload (same tab, not incognito): no preloader, hero fires at normal `delay: 0.1`.

Navigate to `/intelligence`, `/thesis`, `/subscribe` — no preloader on inner pages.

- [ ] **Step 3: Commit**

```bash
git add components/Hero.tsx
git commit -m "feat(preloader): hero entrance waits for preloader:lifting on first visit"
```

---

## Task 6: Manual verification checklist

No code changes — this task is a final walkthrough before marking the feature complete.

- [ ] **Light theme, first visit** — panel is `#fcfffc`, logo draws and fills in `#18206f`. Curtain lifts. Hero animates during lift. Custom cursor hidden throughout.
- [ ] **Dark theme, first visit** — panel is `#18206f`, logo draws and fills in `#ffffff`. Same sequence.
- [ ] **Repeat visit (same session)** — panel does not appear. Hero fires at `delay: 0.1` as normal.
- [ ] **New session (clear sessionStorage)** — preloader runs again.
- [ ] **Reduced motion** — preloader does not appear. Hero text appears immediately (existing reduced-motion path).
- [ ] **Inner pages (`/intelligence`, `/thesis`)** — no preloader on any page other than the initial load.
- [ ] **Fast reload stress test** — reload the page rapidly 3 times in the same session. No ghost panels, no animation jank.
- [ ] **Cursor** — the ring and disc are invisible during the preloader. They reappear after the panel fully exits.
- [ ] **Console** — no errors or warnings.

- [ ] **Commit**

```bash
git add -p   # stage any incidental fixes from the walkthrough
git commit -m "feat(preloader): complete — logo draw, fill flood, curtain lift, hero handoff"
```
