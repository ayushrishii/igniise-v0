# Hero Shader Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add an atmospheric WebGL shader to the igniise hero section that lives in the right-side negative space, using SimplexNoise + animating MultiPointGradient + CursorRipples + Vignette via the Shaders library.

**Architecture:** A new `HeroShader.tsx` client component wraps all shader logic; it is dynamically imported (`ssr: false`) into `Hero.tsx` and mounted as the first child of the hero `<section>`. The shader canvas covers `absolute inset-0 -z-10`. On desktop a CSS `mask-image` gradient confines it to the right negative space; on mobile it renders at 8% opacity across the full hero without a mask.

**Tech Stack:** Next.js 16, React 19, TypeScript strict, Tailwind CSS 4, `shaders` npm package (WebGPU/WebGL2)

---

## File Map

| Action | Path | Responsibility |
|---|---|---|
| Create | `components/HeroShader.tsx` | All shader logic — layers, animation rAF, dark mode, reduced motion, mobile |
| Modify | `components/Hero.tsx` | Add `dynamic` import of `HeroShader`, mount it as first section child |

---

## Task 1: Install the Shaders package

**Files:** `package.json` (modified by npm)

- [ ] **Step 1: Install the package**

```bash
npm install shaders
```

Expected output: package added, `"shaders"` appears in `package.json` dependencies.

- [ ] **Step 2: Verify the React entry point resolves**

```bash
node -e "require('shaders/react')" 2>&1 | head -5
```

Expected: no error (or a harmless browser-API warning since WebGPU isn't available in Node — that's fine).

- [ ] **Step 3: Commit**

```bash
git add package.json package-lock.json
git commit -m "chore: install shaders package"
```

---

## Task 2: Create HeroShader.tsx — static composition

Build the full component with all four layers but no animation yet (gradient points are static). This lets you verify the visual baseline before adding motion.

**Files:**
- Create: `components/HeroShader.tsx`

- [ ] **Step 1: Create the file**

`components/HeroShader.tsx`:

```tsx
"use client";
import { useEffect, useRef, useState } from "react";
import { Shader, SimplexNoise, MultiPointGradient, CursorRipples, Vignette } from "shaders/react";

const LIGHT = {
  surface0: "#fcfffc",
  noiseB:   "#1a3a6e",
  a: "#18206f",
  b: "#628be4",
  c: "#7ec8e3",
  d: "#a8c4f0",
};

const DARK = {
  surface0: "#041007",
  noiseB:   "#0d1f3c",
  a: "#0f1854",
  b: "#4a72cc",
  c: "#3a8fa8",
  d: "#6a9fd8",
};

const BASE = {
  a: { x: 0.72, y: 0.18 },
  b: { x: 0.95, y: 0.45 },
  c: { x: 0.85, y: 0.82 },
  d: { x: 0.65, y: 0.60 },
};

export default function HeroShader() {
  const [isDark, setIsDark]               = useState(false);
  const [surface0, setSurface0]           = useState(LIGHT.surface0);
  const [prefersReduced, setPrefersReduced] = useState(false);
  const [isMd, setIsMd]                   = useState(false);
  const [positions, setPositions]         = useState(BASE);
  const rafRef                            = useRef<number>(0);

  // Dark mode + CSS var resolution
  useEffect(() => {
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const update = () => {
      setIsDark(mq.matches);
      const s0 = getComputedStyle(document.documentElement)
        .getPropertyValue("--surface-0")
        .trim();
      setSurface0(s0 || (mq.matches ? DARK.surface0 : LIGHT.surface0));
    };
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  // Reduced motion
  useEffect(() => {
    setPrefersReduced(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }, []);

  // Viewport breakpoint tracking (for mobile vs desktop mask behaviour)
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 768px)");
    setIsMd(mq.matches);
    const handler = (e: MediaQueryListEvent) => setIsMd(e.matches);
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, []);

  const colors = isDark ? DARK : LIGHT;

  const wrapperStyle: React.CSSProperties = isMd
    ? {
        maskImage: "linear-gradient(to right, transparent 0%, transparent 42%, black 68%)",
        WebkitMaskImage: "linear-gradient(to right, transparent 0%, transparent 42%, black 68%)",
      }
    : { opacity: 0.08 };

  return (
    <div className="absolute inset-0 -z-10" style={wrapperStyle}>
      <Shader className="absolute inset-0">
        <SimplexNoise
          colorA={surface0}
          colorB={colors.noiseB}
          scale={2.5}
          speed={prefersReduced ? 0 : 0.4}
          balance={-15}
          contrast={8}
        />
        <MultiPointGradient
          colorA={colors.a}
          positionA={positions.a}
          colorB={colors.b}
          positionB={positions.b}
          colorC={colors.c}
          positionC={positions.c}
          colorD={colors.d}
          positionD={positions.d}
          smoothness={2.5}
          blendMode="screen"
          opacity={0.72}
        />
        <CursorRipples
          intensity={prefersReduced ? 0 : 4}
          decay={6}
          radius={0.35}
          chromaticSplit={0.5}
        />
        <Vignette
          color={isDark ? DARK.surface0 : "#000000"}
          intensity={0.45}
          radius={0.6}
          falloff={0.4}
        />
      </Shader>
    </div>
  );
}
```

- [ ] **Step 2: Check TypeScript compiles**

```bash
npx tsc --noEmit 2>&1 | head -30
```

Expected: no errors. If `shaders/react` has no types, you'll see `Could not find a declaration file for module 'shaders/react'`. Fix by adding to `components/HeroShader.tsx` before the import:

```ts
// If shaders has no bundled types:
// declare module 'shaders/react'
```

Or create `shaders.d.ts` at the project root:

```ts
declare module "shaders/react" {
  import { ComponentType, ReactNode } from "react";
  interface LayerProps {
    blendMode?: "normal" | "screen" | "multiply" | "overlay" | "lighten" | "darken" |
                "colorDodge" | "colorBurn" | "hardLight" | "softLight" |
                "difference" | "exclusion" | "hue" | "saturation" | "color" | "luminosity";
    opacity?: number;
    visible?: boolean;
  }
  interface ShaderProps {
    className?: string;
    style?: React.CSSProperties;
    children?: ReactNode;
  }
  interface SimplexNoiseProps extends LayerProps {
    colorA?: string;
    colorB?: string;
    colorSpace?: "linear" | "oklch" | "oklab" | "hsl" | "hsv" | "lch";
    scale?: number;
    balance?: number;
    contrast?: number;
    seed?: number;
    speed?: number;
  }
  interface MultiPointGradientProps extends LayerProps {
    colorA?: string; positionA?: { x: number; y: number };
    colorB?: string; positionB?: { x: number; y: number };
    colorC?: string; positionC?: { x: number; y: number };
    colorD?: string; positionD?: { x: number; y: number };
    colorE?: string; positionE?: { x: number; y: number };
    smoothness?: number;
  }
  interface CursorRipplesProps extends LayerProps {
    intensity?: number;
    decay?: number;
    radius?: number;
    chromaticSplit?: number;
    edges?: "stretch" | "transparent" | "mirror" | "wrap";
    children?: ReactNode;
  }
  interface VignetteProps extends LayerProps {
    color?: string;
    center?: { x: number; y: number };
    radius?: number;
    falloff?: number;
    intensity?: number;
    children?: ReactNode;
  }
  export const Shader: ComponentType<ShaderProps>;
  export const SimplexNoise: ComponentType<SimplexNoiseProps>;
  export const MultiPointGradient: ComponentType<MultiPointGradientProps>;
  export const CursorRipples: ComponentType<CursorRipplesProps>;
  export const Vignette: ComponentType<VignetteProps>;
}
```

Re-run `npx tsc --noEmit` — expect zero errors.

- [ ] **Step 3: Commit**

```bash
git add components/HeroShader.tsx
# include shaders.d.ts if you created it:
git add shaders.d.ts 2>/dev/null; true
git commit -m "feat: add HeroShader static composition"
```

---

## Task 3: Wire HeroShader into Hero.tsx

**Files:**
- Modify: `components/Hero.tsx`

- [ ] **Step 1: Add the dynamic import**

In `components/Hero.tsx`, add after the existing imports at the top of the file (after `import Link from "next/link"`):

```tsx
import dynamic from "next/dynamic";
const HeroShader = dynamic(() => import("./HeroShader"), { ssr: false });
```

- [ ] **Step 2: Mount the component**

Inside the `<section>` element in `Hero.tsx`, add `<HeroShader />` as the very first child — before the existing `{/* Secondary blue radial */}` div:

```tsx
<section
  className="relative min-h-screen flex flex-col overflow-hidden bg-surface-0"
  style={{ padding: "96px clamp(48px, 8vw, 120px) 0" }}
>
  <HeroShader />                    {/* ← add this line */}

  {/* Secondary blue radial — bottom right, very subtle */}
  <div
    aria-hidden="true"
    ...
```

- [ ] **Step 3: Start the dev server and verify**

```bash
npm run dev
```

Open `http://localhost:3000` in a browser that supports WebGPU (Chrome 113+, Edge 113+) or WebGL2 (any modern browser).

Expected:
- Hero section has the atmospheric shader visible in the right portion of the viewport
- Left-side text (headline, descriptor, CTAs) is unobstructed
- On a narrow window (< 768px), shader is present but very faint (8% opacity)
- Existing GSAP entrance animation still fires correctly
- Console: no errors

If you see a WebGPU warning about fallback to WebGL2 — that's expected and fine.

- [ ] **Step 4: Commit**

```bash
git add components/Hero.tsx
git commit -m "feat: wire HeroShader into hero section"
```

---

## Task 4: Add mesh gradient animation

Add the rAF loop that drifts the four `MultiPointGradient` control points independently so the mesh gradient animates continuously.

**Files:**
- Modify: `components/HeroShader.tsx`

- [ ] **Step 1: Add animation constants before the component**

In `components/HeroShader.tsx`, add these constants after the `BASE` object (before `export default function HeroShader`):

```tsx
// Each point's orbit period in seconds — no shared multiple so the loop never visibly repeats
const PERIODS = { a: 18, b: 22, c: 26, d: 30 } as const;
// Phase offsets in radians so no two points start in sync
const PHASES  = { a: 0, b: 2.1, c: 4.7, d: 1.3 } as const;
// UV drift radius — how far each point strays from its base position
const DRIFT   = 0.12;
```

- [ ] **Step 2: Add the animation useEffect**

In `HeroShader`, add a new `useEffect` after the existing `useEffect` blocks (before the `const colors` line):

```tsx
// Mesh gradient animation
useEffect(() => {
  if (prefersReduced) return;

  const tick = () => {
    const t = performance.now() / 1000;
    setPositions({
      a: {
        x: BASE.a.x + Math.sin((t / PERIODS.a) * Math.PI * 2 + PHASES.a) * DRIFT,
        y: BASE.a.y + Math.cos((t / PERIODS.a) * Math.PI * 2 * 1.3 + PHASES.a) * DRIFT,
      },
      b: {
        x: BASE.b.x + Math.sin((t / PERIODS.b) * Math.PI * 2 + PHASES.b) * DRIFT,
        y: BASE.b.y + Math.cos((t / PERIODS.b) * Math.PI * 2 * 1.3 + PHASES.b) * DRIFT,
      },
      c: {
        x: BASE.c.x + Math.sin((t / PERIODS.c) * Math.PI * 2 + PHASES.c) * DRIFT,
        y: BASE.c.y + Math.cos((t / PERIODS.c) * Math.PI * 2 * 1.3 + PHASES.c) * DRIFT,
      },
      d: {
        x: BASE.d.x + Math.sin((t / PERIODS.d) * Math.PI * 2 + PHASES.d) * DRIFT,
        y: BASE.d.y + Math.cos((t / PERIODS.d) * Math.PI * 2 * 1.3 + PHASES.d) * DRIFT,
      },
    });
    rafRef.current = requestAnimationFrame(tick);
  };

  rafRef.current = requestAnimationFrame(tick);
  return () => cancelAnimationFrame(rafRef.current);
}, [prefersReduced]);
```

- [ ] **Step 3: Verify animation in the browser**

With the dev server still running (`npm run dev`), reload `http://localhost:3000`.

Expected:
- The gradient color points drift slowly and independently — the mesh gradient subtly shifts over 20–30s
- No visible loop or snap-back
- Cursor moving over the right side of the hero triggers ripple distortion in the shader
- With `prefers-reduced-motion: reduce` forced in DevTools (Rendering panel → Emulate: Prefers reduced motion), the gradient is frozen and cursor ripples are absent

- [ ] **Step 4: Check for memory leaks — verify rAF cancels on unmount**

In browser DevTools → Performance → start recording → navigate away from home page → stop recording.

Expected: no ongoing rAF calls after navigation (no endless animation frames from an unmounted component).

- [ ] **Step 5: Commit**

```bash
git add components/HeroShader.tsx
git commit -m "feat: animate mesh gradient via rAF in HeroShader"
```

---

## Task 5: Visual QA and tuning

**Files:** `components/HeroShader.tsx` (tune values as needed)

- [ ] **Step 1: Check light mode**

In Chrome at `http://localhost:3000` with system in light mode:

- [ ] Shader is visible in the right ~40–60% of the hero
- [ ] Left text area (headline, descriptor, CTAs) has zero shader bleed at the mask boundary
- [ ] The fade from invisible to visible feels gradual, not abrupt (if too sharp, widen the mask gradient: change `42%` to `38%` and/or `68%` to `72%`)
- [ ] Gradient palette reads as navy/blue/teal — not muddy, not neon

- [ ] **Step 2: Check dark mode**

Switch system to dark mode:

- [ ] Surface-0 background switches to `#041007` — shader base color follows
- [ ] Gradient points shift to the darker DARK palette (indigo/deep blue range)
- [ ] No jarring color pop on theme switch

- [ ] **Step 3: Check mobile**

Resize browser to 375px width (or use DevTools device emulation):

- [ ] Shader is present but very faint (8% opacity)
- [ ] No text legibility issues
- [ ] No mask artifacts (the mask is inactive at mobile)

- [ ] **Step 4: Check cursor ripple feel**

Move cursor over the right side of the hero at desktop:

- [ ] Ripple is visible but not violent — it reads as "disturbing the surface"
- [ ] Ripple fades over ~1–2s after cursor stops moving
- [ ] If too intense: lower `intensity` from `4` toward `2`
- [ ] If too fast-fading: lower `decay` from `6` toward `4`
- [ ] If chromatic split too visible: lower `chromaticSplit` from `0.5` toward `0`

- [ ] **Step 5: Check build**

```bash
npm run build
```

Expected: build succeeds with no errors. Warnings about bundle size from the `shaders` package are acceptable.

- [ ] **Step 6: Commit tuned values**

```bash
git add components/HeroShader.tsx
git commit -m "feat: tune hero shader — polish mask, ripple, and gradient values"
```
