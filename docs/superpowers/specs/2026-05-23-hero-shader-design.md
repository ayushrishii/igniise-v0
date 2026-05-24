# Hero Shader — Design Spec
_Date: 2026-05-23_

## Overview

A polished WebGL/WebGPU shader animation for the igniise hero section, built with the [Shaders](https://shaders.com) component library. The effect lives exclusively in the **negative space** to the right of the hero text — it never occludes or competes with the headline, descriptor, or CTAs.

---

## Goals

- Add a living, atmospheric visual quality to the hero without hurting text legibility
- Express the igniise brand palette (navy, blue, light teal) with motion and depth
- Respond to cursor interaction in a way that feels considered, not gimmicky
- Zero regressions to existing GSAP entrance animation or text structure

---

## Design Decisions

### Placement — Negative Space Only

The hero content is left-aligned in a `max-w-[820px]` block with `clamp(48px, 8vw, 120px)` left padding. The shader canvas covers `absolute inset-0 -z-10` (full hero bounds, behind all content), but a CSS `mask-image` gradient hides it on the left and reveals it on the right:

```css
mask-image: linear-gradient(
  to right,
  transparent 0%,
  transparent 42%,
  black 68%
);
```

This creates a seamless fade from invisible (over text) to fully visible (right negative space). No hard edge, no bounding box seam.

**Mobile (`< 768px`):** No right-side negative space exists. The shader renders at `8% opacity` globally — enough to give the surface a living quality without impeding any text.

### Component Stack

Layers evaluated top-to-bottom on the GPU:

| Order | Component | Purpose |
|---|---|---|
| 1 | `SimplexNoise` | Atmospheric breathing base texture |
| 2 | `MultiPointGradient` | Animating mesh gradient — color depth |
| 3 | `CursorRipples` | Cursor-triggered distortion |
| 4 | `Vignette` | Grounds the right edge |

```jsx
<Shader className="absolute inset-0 -z-10 [mask-image:linear-gradient(to_right,transparent_0%,transparent_42%,black_68%)]">
  <SimplexNoise
    colorA={resolvedSurface0}  {/* read via getComputedStyle — CSS vars don't resolve in WebGPU context */}
    colorB="#1a3a6e"
    scale={2.5}
    speed={0.4}
    octaves={4}
  />
  <MultiPointGradient
    points={[
      { x: 0.72, y: 0.18, color: "#18206f" },
      { x: 1.05, y: 0.45, color: "#628be4" },
      { x: 0.85, y: 0.82, color: "#7ec8e3" },
      { x: 0.60, y: 0.60, color: "#a8c4f0" },
    ]}
    blendMode="screen"  {/* verify exact prop name against MultiPointGradient component docs */}
    opacity={0.72}
  />
  <CursorRipples radius={180} strength={0.35} decay={0.92} />
  <Vignette strength={0.45} />
</Shader>
```

### Color Palette

Brand-anchored with extended light blue/teal range:

| Role | Light mode | Dark mode |
|---|---|---|
| Noise base | `var(--surface-0)` = `#fcfffc` | `var(--surface-0)` = `#041007` |
| Noise depth | `#1a3a6e` (deep navy) | `#0d1f3c` |
| Gradient — anchor | `#18206f` (brand navy) | `#0f1854` |
| Gradient — mid | `#628be4` (brand blue) | `#4a72cc` |
| Gradient — light | `#7ec8e3` (teal extension) | `#3a8fa8` |
| Gradient — highlight | `#a8c4f0` (light blue) | `#6a9fd8` |

Dark mode colors loaded via a `useColorScheme` hook that swaps the points array when `prefers-color-scheme: dark` matches.

### Mesh Gradient Animation

`MultiPointGradient` points animate via `requestAnimationFrame` driving dynamic props. Each point drifts on an independent sine/cosine path:

- Point periods: 18s, 22s, 26s, 30s (no common multiple = never loops visibly)
- Drift radius: ±0.12 in UV space (subtle, not distracting)
- Each point has a unique phase offset so they never move in sync

### Cursor Ripple

`CursorRipples` props:
- `radius: 180` — covers a comfortable cursor neighborhood
- `strength: 0.35` — visible but not violent
- `decay: 0.92` — ripple fades over ~1.5s after cursor stops

The ripple distorts the entire composition beneath it (noise + gradient together), so it reads as disturbing the surface rather than being a separate overlay effect.

### SSR / Next.js Integration

- `HeroShader.tsx` is a `"use client"` component
- Imported in `Hero.tsx` via `next/dynamic(..., { ssr: false })`
- Canvas is `absolute inset-0 -z-10` — no layout contribution, no hydration shift
- The `<section>` background `bg-surface-0` shows during the dynamic load gap

### Reduced Motion

When `prefers-reduced-motion: reduce`:
- `SimplexNoise speed` → `0` (static noise texture)
- Point animation `rAF` loop does not start
- `CursorRipples strength` → `0` (ripples disabled)
- Gradient remains visible and beautiful — just frozen

### Prominence

"Considered presence" — the shader is noticeable and polished but text is always the primary element. Achieved via:
- Mask hiding it over the text area entirely
- `MultiPointGradient opacity: 0.72` (not full opacity)
- `SimplexNoise` as a supporting texture, not a dominant surface
- `Vignette` preventing the right edge from blooming

---

## New File

**`components/HeroShader.tsx`** — self-contained, ~80 lines.

Responsibilities:
- Renders the `<Shader>` canvas with the described stack
- Manages the `rAF` loop for point animation
- Reads `prefers-color-scheme` and `prefers-reduced-motion`
- Applies mobile opacity class at `< 768px`
- Cleans up `rAF` on unmount

---

## Changes to Existing Files

**`components/Hero.tsx`** — two additions only:
1. `import dynamic from "next/dynamic"` + dynamic import of `HeroShader`
2. `<HeroShader />` as the first child of `<section>` (before the existing radial gradient div)

No changes to existing GSAP animation, text structure, refs, or layout.

---

## Dependencies

```bash
npm install shaders
```

No other new dependencies. The library provides its own WebGPU/WebGL runtime.

---

## Out of Scope

- Shader on any page other than the hero
- Custom GLSL — the Shaders library handles all shader compilation
- Scroll-driven shader changes (shader is hero-section only, not viewport-persistent)
