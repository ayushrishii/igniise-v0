# Custom Cursor — Design Spec

_Date: 2026-05-30_

## Overview

A custom cursor that replaces the OS pointer across desktop surfaces of igniise. A single hairline ring, magnetic on primary CTAs only, blend-mode-aware so it stays legible across light, dark, and the WebGL shader hero. Coexists with `HeroShader.tsx`'s existing cursor-driven parallax — the ring is the foreground pointer indicator; the shader's parallax remains background atmosphere.

## Design Read

Editorial / sovereign-wealth brand site, HNW audience, joshuas.io benchmark. Architectural, restrained-motion language. Refined brand-mark cursor over the OS pointer, magnetism only on truly interactive elements, full coexistence with the existing HeroShader parallax.

## Goals

- Reinforce the brand's architectural / sovereign / precise voice through the pointer itself.
- Stay legible across every page-level surface: light bg, dark bg, the shader hero, photographic images, navy footer.
- Add weight to primary CTAs (Subscribe, Read →, Nav links) without making the page feel decorative or playful.
- Coexist with the existing `HeroShader.tsx` parallax (already moves the shader background to the cursor); the ring is the pointer indicator, the shader is atmosphere.
- Degrade gracefully on touch and under `prefers-reduced-motion: reduce`.
- Add zero new dependencies — built on GSAP (already in the project).

---

## 1. Form

A single **hairline ring**, no dot.

- Diameter: `24px` idle.
- Stroke: `1px solid #fff` (color comes from blend mode, see §2).
- Background: `transparent`.
- Centered on the OS pointer position.

Implementation: a single `<div>` rendered into `document.body`, `position: fixed`, `top: 0`, `left: 0`, `pointer-events: none`, `z-index` above all content (`z-index: 9999`).

OS cursor is hidden globally via `html { cursor: none; }` while the custom cursor is active (i.e., not on touch, not when component fails to mount).

## 2. Color & blend mode

- `border: 1px solid #fff`
- `background-color: transparent` (idle) / `rgba(255, 255, 255, 0.12)` (hover state, see §4)
- `mix-blend-mode: difference`

Auto-inverts against whatever is behind it — same technique already used for `public/logo.svg`. The ring reads as dark on light backgrounds and light on dark backgrounds without theme branching.

**Tradeoff accepted:** brand `--accent` (navy / blue) is not the rendered color of the ring. Both the stroke and the hover fill are rendered in white under the same `mix-blend-mode: difference`, so the hover fill reads as a subtle inverted-color "lensing" effect against the background rather than a brand-accent fill. Consistent v1 (one element, one blend mode); v2 can re-introduce brand color via a separate non-blended layer (see §10 future experiments).

## 3. Tracking & smoothing

- Raw pointer position captured on `pointermove` and stored in a ref. **Never `useState`** for continuous pointer values (see `design-taste-frontend/SKILL.md §3.B` — `useState` re-renders the React tree on every event and collapses on mobile).
- Position smoothing via GSAP `gsap.quickTo` — already a project dependency, well-tested for this exact pattern.
  - `gsap.quickTo(ringEl, "x", { duration: 0.18, ease: "power3" })`
  - `gsap.quickTo(ringEl, "y", { duration: 0.18, ease: "power3" })`
- Effective smoothing: fast enough to feel responsive (~180ms catch-up), slow enough to feel weighted.

## 4. Hover state — interactive elements

Triggered when the pointer is over any element matching:

```
a, button, [role="button"], [data-interactive],
input, textarea, label, select,
.intelligence-card
```

State changes:

- Ring effective diameter: `24px → 36px`, via `transform: scale(1.5)` on the hover-scale wrapper (see §9 DOM structure). Scaling rather than width/height changes keeps the click feedback (§6) composable in the same transform stack.
- Background-color: `transparent → rgba(255, 255, 255, 0.12)`. Under the same `mix-blend-mode: difference` as the stroke.
- Transition: `280ms var(--ease-igniise)` on `transform` and `background-color`.

Hover detection: a single delegated event listener on `document`, checking `event.target.closest(<selector>)`. No per-element listeners.

## 5. Magnetism — CTAs only

Applied to elements with the `data-magnetic` attribute. Initial set:

- Subscribe page primary submit button
- Subscribe section embedded submit button
- `Read →` link inside expanded IntelligenceCard
- Nav links (`Nav.tsx`)
- Hero CTAs (once they exist — none currently in the hero)

Behavior:

- When the pointer enters a `40px` radius around the element's bounding-box center, the ring center is pulled toward the element center by `35%` of the offset (i.e., if pointer is 20px from center, ring renders 7px closer to center than the raw pointer).
- Applied to the ring's `x` / `y` via GSAP `gsap.quickTo`, NOT React state.
- The underlying element does NOT move. Only the cursor ring deviates from the pointer.
- On exit (pointer beyond the 40px radius), magnetism releases and the ring returns to following the raw pointer (smoothed via §3).

Implementation: a single `mousemove` listener (the same one driving §3) checks proximity to all `[data-magnetic]` elements and computes the adjusted target position before passing to `gsap.quickTo`.

Magnetism is disabled under reduced motion (see §8).

- On `pointerdown`: click-scale wrapper goes to `scale(0.85)` over `120ms` (ease-out).
- On `pointerup`: click-scale wrapper returns to `scale(1.0)` over `200ms` (ease-out).

The click scale is applied to its own DOM layer (see §9 DOM structure) so it composes multiplicatively with the hover scale without GSAP property conflicts. Position translation (§3) is on a separate outer wrapper using `x` / `y`, also conflict-free.

## 7. Text inputs, body text, edit fields

- Over `input`, `textarea`, `[contenteditable]`: ring renders in the hover state (`36px` + 12% fill). We do NOT mimic an OS I-beam — the editorial vibe is poorly served by reproducing OS text-cursor semantics in a custom shape.
- The native text caret inside the input continues to render normally (browsers handle this independently of the `cursor` CSS property).
- Over body text, headings, paragraphs: ring stays in idle state. Text selection still works because `pointer-events: none` on the cursor element passes all events through to the document.

## 8. Edge cases & accessibility

### Off-window

- `pointerleave` on `<html>` → ring fades to `opacity: 0` over `200ms`.
- `pointerenter` on `<html>` → ring fades to `opacity: 1` over `200ms`.

### First paint

- Ring is `opacity: 0` until the first `pointermove` event fires, then fades to `opacity: 1` over `200ms`. Prevents the ring flashing in at `(0, 0)` on page load.

### Touch devices — `@media (hover: none)`

- Component is not mounted at all (checked via `window.matchMedia("(hover: none)").matches` on mount).
- `html { cursor: none; }` is also gated on `(hover: hover)` so the OS pointer remains intact on touch.

### Reduced motion — `@media (prefers-reduced-motion: reduce)`

The ring still renders (the visual feedback over interactive elements is useful), but:
- Lerp / smoothing is removed (1:1 tracking — `transform` updated directly from raw pointer position in rAF).
- Magnetism is disabled.
- Scale transitions (hover, click) become instant (`transition: none`).
- Opacity fades for off-window / first paint are preserved (these are not motion-vestibular).

### Browser tab inactive

- On `visibilitychange` → `hidden`: ring opacity to 0, GSAP timeline paused.
- On `visibilitychange` → `visible`: state restored on next `pointermove`.

### Hero coexistence

- No special-case behavior in the hero. The cursor ring is the foreground pointer indicator; `HeroShader.tsx`'s internal cursor parallax stays as background atmosphere. They read as two different visual layers.
- The shader's existing cursor smoothing (`smoothCursorRef` with `LERP_SPEED = 0.05` in `HeroShader.tsx`) is independent of the cursor ring's `gsap.quickTo` smoothing. Different smoothing speeds reinforce the layered effect (background atmosphere is slow / dreamy; foreground ring is responsive / precise).

## 9. Architecture

### DOM structure

Three nested wrappers, one ring element. Each wrapper owns exactly one transform property so the three animations (position, hover scale, click scale) compose multiplicatively without GSAP target collisions.

```
<div class="cursor-root">          <- position: fixed top:0 left:0; transform: translate3d via gsap.quickTo (x, y)
  <div class="cursor-hover-scale"> <- transform: scale; 1 idle / 1.5 hovered; transition 280ms
    <div class="cursor-click">     <- transform: scale; 1 idle / 0.85 pressed; GSAP-driven
      <div class="cursor-ring" />  <- 24×24 circle, border 1px white, bg transparent / white-12% hover, mix-blend-mode: difference
    </div>
  </div>
</div>
```

The hover and click scale are on separate elements so transitioning the hover scale (CSS transition) doesn't fight GSAP-set transforms on the click element, and vice versa.

### Files

- **New:** `components/Cursor.tsx` — client component, ~120 lines.
- **Modified:** `app/layout.tsx` — mount `<Cursor />` inside `<body>`, after `<SmoothScroll>`.
- **Modified:** `app/globals.css` — `html { cursor: none; }` under `@media (hover: hover)`, ring base styles in `@layer base`.
- **Modified:** elements that receive `data-magnetic` attribute:
  - `components/Nav.tsx` — primary nav links
  - `components/SubscribeForm.tsx` — submit button
  - `components/SubscribePageForm.tsx` — submit button
  - `components/IntelligenceCard.tsx` — `Read →` link (`data-read-link` already exists; add `data-magnetic` to the same element)

### Dependencies

- GSAP — already a project dependency.
- No new packages.

---

## 10. Future experiments — frosted-glass hover-state inner disc

Out of scope for v1. Documented here so we don't lose the direction.

### Goal

Replace (or augment) the flat 12% accent fill of the hover state with a **frosted-glass refractive disc** — Apple "Liquid Glass" feel, but with a frosted finish rather than clear, while preserving the refractive quality.

### Honest framing

Apple's Liquid Glass is documented for Apple platforms only. **There is no official `liquid-glass.css` for the web.** Any web implementation is an approximation built from:

- `backdrop-filter: blur()` — the frosted base
- `backdrop-filter: saturate()` — preserves color richness behind the disc
- Layered inner border highlights (`box-shadow: inset 0 1px 0 rgba(255,255,255,0.3)`) — edge refraction cue
- Optional radial gradient overlay — central highlight to suggest curvature
- Optional grain texture overlay (SVG noise filter at low opacity) — the "frosted" finish vs. clear glass

### Sketch

```css
.cursor-inner-glass {
  background-color: rgba(255, 255, 255, 0.06);
  backdrop-filter: blur(8px) saturate(1.4);
  -webkit-backdrop-filter: blur(8px) saturate(1.4);
  border-radius: 50%;
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.35),    /* top highlight   */
    inset 0 -1px 0 rgba(255, 255, 255, 0.10),   /* bottom rim      */
    0 4px 14px rgba(0, 0, 0, 0.08);             /* lift / shadow   */
}
```

The frosted-vs-clear knob is the `blur()` value (higher = frostier) and an optional noise overlay (SVG `<feTurbulence>` filter at ~3-5% opacity layered on top via mask).

### Open questions for the v2 spec session

- Does the disc replace the 12% accent fill, or layer over it?
- Does the disc render in the hover state only, or always present (so the cursor always has a "lensing" quality)?
- Performance budget — `backdrop-filter` on a small fast-moving element at 60fps is expensive. Need to measure on mid-range hardware before committing. Possible fallback: pre-rendered SVG circle with the glass treatment baked in (loses live refraction but cheap).
- `prefers-reduced-transparency` fallback — solid fill if the user has reduced transparency on.
- Coexistence with `mix-blend-mode: difference` on the ring stroke — the stroke and the inner disc would need different blend treatments (the stroke must keep its inversion for legibility; the disc wants the bg behind it for refraction). Layered children, different blend modes per layer.

### Trigger to revisit

After v1 ships and is in use for at least one session, evaluate whether the cursor needs more "presence" or if the hairline ring already carries it. If more presence is wanted, escalate to the v2 frosted-glass spec.

---

## Non-goals (v1)

- Per-page or per-section cursor variants (one cursor, all surfaces).
- Cursor "modes" beyond idle / hover / click (no special "scroll" or "drag" states).
- Custom text caret (the native caret stays).
- Trailing particles, motion blur, ghost trails.
- Server-rendered cursor state (cursor is purely client-side).
- Cursor animation tied to scroll position.

## Success criteria

- Ring is visible and legible on every existing page across light and dark themes.
- Ring is visible over the HeroShader hero without disappearing into the shader.
- Magnetism on Subscribe CTA feels weighted but not "grabby" — the pointer can still leave the button easily.
- No measurable frame-rate drop on the home page on a 2020-era laptop (target: 60fps idle, 60fps with motion).
- Falls back cleanly on touch (no ring rendered, OS pointer intact).
- Falls back cleanly under reduced motion (ring renders, smoothing/magnetism/scale disabled).
- No layout shift caused by cursor mount.
