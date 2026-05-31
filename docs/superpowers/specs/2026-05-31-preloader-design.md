# Preloader — Design Spec
**Date:** 2026-05-31
**Status:** Approved

---

## Overview

A full-screen preloader runs on first visit only (sessionStorage-gated). It shows the igniise logo drawing its outline stroke, then flooding the fill from bottom to top, then lifts off the screen as a curtain to reveal the hero — which begins its own entrance animation mid-lift.

---

## Behaviour

| Condition | Result |
|---|---|
| First visit (no session key) | Full preloader sequence runs |
| Repeat visit (session key set) | Preloader skipped; Hero fires with normal `delay: 0.1` |
| `prefers-reduced-motion: reduce` | Preloader skipped; session key NOT set (runs next normal visit) |

The session key is `igniise_preloader_shown` in `sessionStorage`. It is set to `'1'` when the lift tween completes.

---

## Theme-Aware Colors

Resolved once at mount: check `document.documentElement.getAttribute('data-theme')` first, then fall back to `matchMedia('(prefers-color-scheme: dark)')`.

| Token | Light | Dark |
|---|---|---|
| Panel background | `#fcfffc` (surface-0) | `#18206f` (brand navy) |
| Logo paths | `#18206f` (navy) | `#ffffff` |

---

## Architecture

### New file
`components/Preloader.tsx` — client component, mounts in `app/layout.tsx` above `PageShell`.

### Changed files
- `app/layout.tsx` — add `<Preloader />` above `<PageShell>`
- `components/Hero.tsx` — entrance `useEffect` conditionally waits for `preloader:lifting` event on first visit
- `app/globals.css` — add cursor-hide rule for `html[data-preloading]`

### Coordination contract
A single custom DOM event: `document.dispatchEvent(new CustomEvent('preloader:lifting'))`.

Preloader dispatches it in the lift tween's `onStart`. Hero listens with `{ once: true }` on first visit and fires its timeline on receipt. No shared state, no context.

---

## Logo SVG

The logo is inlined directly into `Preloader.tsx` — not the `<Logo>` component (which uses `mix-blend-mode: exclusion`, unsuitable here). The SVG has 5 paths from `public/logo.svg`, rendered at a fixed display size (e.g. `width="260"` preserving the 692/346 aspect ratio → ~130px tall). Centered in the panel.

### Two layered copies of the paths

**Layer 1 — stroke draw**
- `fill="none"`, `stroke={logoColor}`, `strokeWidth="2"`, `strokeLinecap="round"`, `strokeLinejoin="round"`
- On mount: GSAP reads each path's `getTotalLength()` and sets `strokeDasharray` + `strokeDashoffset` to that length (fully invisible)
- Timeline animates `strokeDashoffset` → `0` with a slight stagger across paths so they don't all start simultaneously

**Layer 2 — fill flood (bottom-to-top)**
- `fill={logoColor}`, `stroke="none"`
- Masked by an SVG `<clipPath>` containing a `<rect>` that starts at `y="100%"` (fully below) and animates to `y="0%"` — revealing the fill from the bottom up
- GSAP animates via `gsap.to(rect, { attr: { y: '0%' }, ... })`

Both layers share the same SVG `viewBox="0 0 692 346"`, stacked via `position: absolute; inset: 0` inside a `position: relative` wrapper sized to the logo dimensions.

---

## GSAP Timeline

All timings are wall-clock durations. Total preloader visible time before lift: ~2s (measured feel).

| Step | Start | Duration | Ease | Notes |
|---|---|---|---|---|
| Stroke draw | `0` | `0.8s` | `power2.inOut` | Stagger `0.06s` across 5 paths |
| Fill flood | `0.6s` (overlap) | `0.7s` | `expo.out` | Starts 0.2s before draw completes; ends t=1.3s. Fast rush from the bottom that decelerates at the top — liquid rising feel. |
| Hold | `1.3s` | `0.6s` | — | Full logo visible, static; ends t=1.9s ≈ 2s |
| Curtain lift | `1.9s` | `0.9s` | `power3.inOut` | `translateY(-100%)` on panel wrapper |

**Lift `onStart`:** dispatch `preloader:lifting`, start Hero entrance.
**Lift `onComplete`:** remove `data-preloading` from `<html>`, set sessionStorage key, call React `setDone(true)` to unmount.

---

## Curtain Lift

```
gsap.to(panelRef.current, {
  y: '-100%',
  duration: 0.9,
  ease: 'power3.inOut',
  onStart: () => {
    document.dispatchEvent(new CustomEvent('preloader:lifting'));
  },
  onComplete: () => {
    document.documentElement.removeAttribute('data-preloading');
    sessionStorage.setItem('igniise_preloader_shown', '1');
    setDone(true);
  },
});
```

The panel is `position: fixed; inset: 0; z-index: 9999; overflow: hidden` so it covers Nav, Hero, and Cursor throughout.

---

## Hero Handoff

`Hero.tsx` entrance `useEffect` gains a branch at the top:

```ts
const alreadyShown = sessionStorage.getItem('igniise_preloader_shown');

if (alreadyShown) {
  // Repeat visit — run timeline with normal delay
  runTimeline({ delay: 0.1 });
} else {
  // First visit — wait for preloader lift signal
  const onLifting = () => runTimeline({ delay: 0 });
  document.addEventListener('preloader:lifting', onLifting, { once: true });

  // Safety valve: if event never fires (e.g. broken preloader), unblock after 3s
  const fallback = setTimeout(() => {
    document.removeEventListener('preloader:lifting', onLifting);
    runTimeline({ delay: 0 });
  }, 3000);

  return () => {
    document.removeEventListener('preloader:lifting', onLifting);
    clearTimeout(fallback);
  };
}
```

The existing timeline code is extracted into a `runTimeline({ delay })` helper inside the effect.

---

## Cursor Hiding

Preloader sets `document.documentElement.setAttribute('data-preloading', '')` synchronously on mount (before any animation). The following rule is added to `app/globals.css` in the cursor block:

```css
html[data-preloading] .cursor-root,
html[data-preloading] .cursor-glass {
  opacity: 0;
}
```

The attribute is removed in the lift tween's `onComplete` — so the cursor appears only after the panel has fully exited the viewport.

---

## Reduced Motion

Check `window.matchMedia('(prefers-reduced-motion: reduce)').matches` at the top of the Preloader mount effect. If true: do not run any animation, do not set the session key, `return` immediately (component renders nothing). Hero fires immediately with its own reduced-motion path (already implemented).

---

## Files Affected

| File | Change |
|---|---|
| `components/Preloader.tsx` | New — full preloader component |
| `app/layout.tsx` | Add `<Preloader />` above `<PageShell>` |
| `components/Hero.tsx` | Entrance effect gains session-key check + event listener |
| `app/globals.css` | Add `html[data-preloading]` cursor-hide rule |

---

## Out of Scope

- Frosted-glass panel variant (noted as a future experiment)
- Progress indicator or loading percentage counter
- Per-route preloaders (only runs on session first load)
