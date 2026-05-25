# Card Accordion + Hero→Thesis Horizon Transition — Design Spec

_Date: 2026-05-24_

## Overview

Two coordinated design changes on the home page (and one on the intelligence index):

1. **Intelligence card accordion** — replace the current text-only hover lift with a hover-driven accordion that reveals a per-article image alongside the excerpt.
2. **Hero → Thesis transition** — a scroll-driven "horizon" line that emerges as the user leaves the hero, becomes the permanent divider between hero and thesis, and carries the chaos→architecture narrative.

The two changes are scoped together because both ship in the same session and both modify the home page reading flow.

---

## Goals

- Give the intelligence index a distinctive, editorial hover state worthy of the brand voice (sovereign, architectural, precise).
- Introduce per-article image support in a way that the future CMS phase can populate without further schema work.
- Make the hero→thesis boundary feel authored, not incidental: organic noise (the shader) resolves into a single architectural line.
- Preserve current motion vocabulary (`--ease-igniise`, clip-path wipes, ~500–800ms gestures).
- Degrade gracefully on mobile and under `prefers-reduced-motion: reduce`.

---

# Topic 1 — Intelligence Card Accordion

## Scope

Affects every render site of `IntelligenceCard`:

- `components/IntelligencePreview.tsx` (home page, top 3 articles)
- `app/intelligence/page.tsx` (full index, all articles)

Same component, same behavior in both places.

## Collapsed State

Two visible rows (metadata strip, then title + thumb), no excerpt:

```
TYPE LABEL · DATE · READ TIME
TITLE                                       [thumb]
```

- The existing metadata strip (type label, formatted date, read-time minutes) sits **above** the title — unchanged from current.
- Title sits on the left, occupying the available width minus the right-side thumbnail column.
- Thumbnail sits at the right, aligned to the title row baseline:
  - Standard cards: **52×52 px**, `object-fit: cover`, no border-radius (matches editorial voice).
  - Featured card (first home-page card only): **72×72 px**.
- No excerpt visible. No `Read →` link visible.
- Card has padding `py-8` (standard) / `py-10` (featured) — slightly tighter than current to compensate for excerpt absence.

## Expanded State (hover on desktop, tap on mobile)

```
TYPE LABEL · DATE · READ TIME
TITLE                                       ┌─────────┐
EXCERPT BODY COPY……………………………………………        │         │
………………………………………………………………………………………        │  IMAGE  │
………………………………………………………                       │         │
                                            │         │
Read →                                      └─────────┘
```

- Panel height expands downward in one continuous gesture; siblings push down (true accordion, no overlay).
- Image grows from the title-baseline thumbnail into a **right column ≈ 38% of card width, full panel height**, with `object-fit: cover` and `object-position: center`. Image is anchored at top-right; it grows downward + leftward in the same beat.
- Excerpt fills the left ≈ 62%, with the existing typography (`font-serif text-[15px] text-text-muted leading-[1.7]`) constrained by `max-w-reader`.
- A `Read →` link appears at the bottom-left of the expanded panel:
  - Uses `link-sweep` utility.
  - `font-sans text-[11px] uppercase tracking-[0.18em] text-accent`.
  - On desktop: decorative — entire card is still a `<Link>` so any click navigates.
  - On mobile: the **only** way to navigate. Tapping the card body toggles expand/collapse.

## Motion Choreography (Approach A: Unfold)

One continuous gesture, ~520ms, `var(--ease-igniise)` (`cubic-bezier(0.16, 1, 0.3, 1)`):

| Channel              | From                                                     | To                                               | Easing             | Duration           |
| -------------------- | -------------------------------------------------------- | ------------------------------------------------ | ------------------ | ------------------ |
| Panel height         | collapsed (auto, title-row only)                         | expanded (auto, includes excerpt + image column) | `--ease-igniise` | 520ms              |
| Image wrapper height | 52px (or 72px featured)                                  | 100% of expanded panel height                    | `--ease-igniise` | 520ms              |
| Image wrapper width  | 52px (or 72px featured)                                  | 38% of card width                                | `--ease-igniise` | 520ms              |
| Excerpt              | `clip-path: inset(0 0 100% 0)` (hidden, wipe from top) | `clip-path: inset(0 0 0% 0)`                   | `--ease-igniise` | 520ms, 60ms delay  |
| `Read →` link     | `opacity: 0`                                           | `opacity: 1`                                   | `linear`         | 200ms, 320ms delay |

Reverse animation on hover-out / tap-outside uses the same easing and durations.

Use CSS transitions where possible (height + width on a `grid-template-rows: 0fr → 1fr` trick, or on a wrapper with `max-height` + intrinsic content height). Fall back to GSAP if necessary for clip-path scrub on the excerpt. Prefer the CSS path — it's lighter and more reliable across the 3+ simultaneous expansions possible on `/intelligence`.

## Click / Tap Behavior

| Surface                                | Desktop                              | Mobile (touch)            |
| -------------------------------------- | ------------------------------------ | ------------------------- |
| Card body                              | navigate to `/intelligence/[slug]` | toggle expand/collapse    |
| `Read →` link inside expanded panel | navigate (same target)               | navigate                  |
| Outside the card                       | nothing                              | collapse open card if any |

Detect touch via `(hover: none)` media query — not user agent sniffing.

Implementation note: the card wrapper is always an `<a href>` (so right-click "open in new tab", middle-click, keyboard navigation all work). On touch (`(hover: none)`), an `onClick` handler calls `preventDefault()` for the first tap and toggles expanded state; the `Read →` link inside the panel is a separate `<a>` that always navigates. On desktop, `onClick` is a no-op so the link's default behavior runs.

## Keyboard / Accessibility

- The card expands on `:hover` **or** `:focus-within`. Tabbing to a card via keyboard expands it the same way hovering does.
- `aria-expanded` on the card link reflects the current state for screen readers.
- The `Read →` link inside the expanded panel is the same `<a href>` as the card wrapper — but rendered as a visible secondary affordance. (For non-mobile, `tabindex="-1"` since it's redundant; for mobile, it's the only nav target and stays tabbable.)

## Multiple Open Cards

- Desktop: only one card open at a time in practice (mouse can only hover one). No explicit "close others" logic needed; CSS hover handles it.
- Mobile: allow multiple cards to be open simultaneously. Less surprising than auto-closing siblings when the user just wanted to peek at two articles.

## Data Model

Add an optional image field to `IntelligenceMeta` (`lib/types.ts`):

```ts
export interface IntelligenceMeta {
  slug: string;
  type: IntelligenceType;
  title: string;
  publishedAt: string;
  updatedAt: string;
  excerpt: string;
  readTime: number;
  image?: { src: string; alt: string };
}
```

- Optional for backwards compatibility: any article without an image renders a fallback (see below).
- The CMS phase will require this field to be authorable per-article.

## Placeholder Images

Three placeholders, one per existing article, in `public/intelligence/`:

| Slug                                                 | Image                 | Theme                             |
| ---------------------------------------------------- | --------------------- | --------------------------------- |
| `the-architecture-read-strait-spread-structure`    | `strait-spread.jpg` | abstract geometric / cartographic |
| `signal-brief-fed-pivot-architecture`              | `fed-pivot.jpg`     | macro / data texture              |
| `structural-alert-family-governance-failure-modes` | `governance.jpg`    | architectural / structural        |

Source: use license-clean abstract images (Unsplash or similar). 1200×900 (4:3), JPEG ~85%, optimized to <120KB each. Final selection deferred to implementation.

## Fallback (No Image)

If `meta.image` is absent:

- Collapsed: render a 52×52 (or 72×72) muted block using `var(--surface-2)` with a single hairline diagonal stroke in `var(--text-faint)` — a quiet "missing image" mark, not a generic placeholder graphic.
- Expanded: same muted block fills the right column.

This is intentional: when CMS lands, authors should feel a real visual gap if they skip image upload — encourages compliance.

## Reduced Motion

When `prefers-reduced-motion: reduce`:

- Card renders **permanently expanded** — no hover-driven state changes.
- Metadata + title + excerpt + image all visible always.
- Card still functions as a link.

This is more accessible than instant snap-on-hover (which can cause vestibular issues when the cursor passes near a sea of cards).

## Featured Card

First card on the home page only (not on `/intelligence`):

- Larger title: `clamp(22px, 3vw, 34px)` (current featured) preserved.
- Larger thumbnail (collapsed): 72×72 px.
- Larger expanded panel: image column ≈ 42% width (vs. standard 38%), and the expanded panel has `py-10` instead of `py-8` padding.
- Standard cards on `/intelligence` are all equal (no featured treatment outside home).

## CMS Phase Requirement

Document in `igniise-PRD-v1.md` and `HANDOFF.md`:

> The CMS phase (data integration / content pipeline) must support a per-article image upload, populating `IntelligenceMeta.image = { src, alt }`. Authors should be required to provide both `src` and `alt` text. Recommended source dimensions: 1600×1200 (4:3) or wider; the rendered card crops via `object-fit: cover`.

---

# Topic 2 — Hero → Thesis Horizon Transition (Approach D)

## Concept

As the user scrolls past the hero, a single horizontal line draws itself across the viewport — like a horizon emerging from noise. Above the line, the shader fades and the hero text drifts upward at half scroll-speed. Below the line, the thesis content rises into place. When the line finishes drawing, it stays in place and becomes the permanent hairline divider between hero and thesis. One line, drawn once, earns its place as the architecture of the section boundary.

No scroll pinning. The transition plays during natural scroll.

## Three Scroll-Driven Layers

### Layer 1 — Hero Content Parallax + Shader Fade

Driven by `gsap.ScrollTrigger` with `scrub: 0.5` (slight smoothing), triggered on the hero section:

- Hero content (text container + scroll indicator) translates upward at **0.5× scroll speed**, contained by the hero's existing `overflow: hidden`.
- HeroShader opacity scrubs from 1 → 0 across **scroll progress 0.5 → 1.0** of the hero's height. (Above 0.5 the shader is at full opacity; from 0.5 onward it linearly fades.)
- "Scroll" indicator fades from 1 → 0 across **scroll progress 0 → 0.25**.

### Layer 2 — Horizon Line Draws

A new component, `HorizonDivider`, lives at the bottom of the hero section (or as the top edge of `ThesisBlock` — see implementation note below).

- The line is **absolutely positioned**, hairline (1px), `var(--accent)` color, full viewport width, `pointer-events: none`.
- Initial state: `transform: scaleX(0)`, `transform-origin: center`.
- A `ScrollTrigger` with `scrub: true` drives `scaleX` from 0 → 1 over a scroll range defined by:
  - **Start:** when the hero/thesis boundary reaches **75%** of viewport height.
  - **End:** when the hero/thesis boundary reaches **50%** of viewport height (~25vh of scroll distance later).
- Once fully drawn (`scaleX = 1`), the line stays drawn — no fade out.

### Layer 3 — Horizon Becomes the Divider

Once the horizon is fully drawn, it IS the divider. Implementation:

- `ThesisBlock` **loses** its current `border-t` style.
- `HorizonDivider` lives as a sibling element positioned at the hero/thesis boundary (e.g., as the last child of the hero section, absolutely positioned at `bottom: 0`).
- After scroll passes the boundary, the horizon naturally scrolls up out of view with the rest of the page — but anyone scrolling back up sees it intact at the boundary.
- On page reload at any scroll position past the hero, the horizon is already at `scaleX = 1` because ScrollTrigger evaluates the trigger condition on init.

### Layer 4 — ThesisBlock Entrance

The existing `FadeIn` only does a clip-path wipe (no translateY). To add a "rise" feel:

- Extend `FadeIn` with an optional `rise?: number` prop (default `0`). When `rise > 0`, the wrapper additionally tweens `y: rise → 0` alongside the clip-path animation.
- Apply `<FadeIn rise={40}>` to the ThesisBlock content wrapper.
- Same duration (0.7s) and easing (`power3.out`) as the existing FadeIn so the two animations land together as one gesture.

## Mobile Fallback (`< 768px`)

Touch + smooth-scroll + scrubbing is jittery. Degrade to:

- **No hero text parallax.** Hero scrolls naturally.
- **Shader still opacity-fades** (CSS-driven via IntersectionObserver, not scrub) as the hero leaves the viewport.
- **Horizon line still draws** but triggered by IntersectionObserver, not scrub: when the hero/thesis boundary enters the viewport, fire a one-shot `scaleX: 0 → 1` animation over 800ms, `--ease-igniise`.
- **ThesisBlock entrance** uses the existing FadeIn (no enhancement).

## Reduced Motion

When `prefers-reduced-motion: reduce`:

- No parallax. Hero scrolls naturally.
- Shader does not fade — but it's already animation-disabled by the HeroShader's existing reduced-motion handling.
- Horizon line is rendered at `scaleX = 1` (already drawn). It IS the divider, always.
- ThesisBlock entrance is instant (existing FadeIn already handles reduced motion).

## Integration with HeroShader Deferred Mount

HeroShader mounts after 3000ms (entrance animation budget). If the user scrolls before then:

- Shader is simply not present in the DOM yet → opacity scrub has nothing to drive → no error, no visual artifact. Whatever is behind (the hero `bg-surface-0`) shows through.
- Parallax + horizon + thesis rise still work — they don't depend on the shader being mounted.

## Integration with Lenis Smooth Scroll

Already wired in `SmoothScroll.tsx` — `lenis.on("scroll", ScrollTrigger.update)` and `gsap.ticker.add((time) => lenis.raf(time * 1000))` are present. No changes needed.

---

## Files Affected

**New:**

- `components/HorizonDivider.tsx` — horizon line component
- `public/intelligence/strait-spread.jpg`
- `public/intelligence/fed-pivot.jpg`
- `public/intelligence/governance.jpg`

**Modified:**

- `components/IntelligenceCard.tsx` — full rebuild for accordion
- `components/IntelligencePreview.tsx` — pass `image` prop, possibly minor styling
- `app/intelligence/page.tsx` — pass `image` prop
- `components/Hero.tsx` — add scroll parallax for content, fade scroll indicator on scroll, integrate horizon at bottom
- `components/ThesisBlock.tsx` — remove `border-t`, add translateY-on-enter
- `components/FadeIn.tsx` — add optional `rise?: number` prop
- `lib/types.ts` — add `image` to `IntelligenceMeta`
- `content/intelligence/metadata.ts` — add placeholder image entries
- `HANDOFF.md` — log session, add CMS image note
- `igniise-PRD-v1.md` — add CMS image requirement note
- `~/.claude/projects/-Users-ramneek-Downloads-igniise/memory/MEMORY.md` (+ a new memory file) — note CMS image requirement

---

## Verification

After implementation:

1. **Card accordion (desktop):**
   - Hover each card on home and `/intelligence`; verify panel expands smoothly, image grows, excerpt wipes in, `Read →` appears.
   - Hover out; verify reversal.
   - Click expanded card body; verify navigation.
2. **Card accordion (mobile / touch emulation):**
   - Tap card; verify it expands.
   - Tap card body again; verify it collapses (does NOT navigate).
   - Tap `Read →`; verify navigation.
   - Tap outside an open card; verify it collapses.
3. **Card accordion (reduced motion):**
   - Toggle Reduce Motion in OS.
   - Verify all cards render permanently expanded; no animation on hover.
4. **Horizon transition (desktop):**
   - Scroll slowly from hero top to thesis; verify line draws from center outward.
   - Verify line replaces the old hairline border.
   - Reload at mid-thesis; verify line is already at full width.
   - Verify hero text parallax at 0.5× speed.
   - Verify shader fades during second half of hero scroll.
5. **Horizon transition (mobile):**
   - Scroll through hero/thesis boundary; verify line draws once on entry, no jitter.
   - No parallax.
6. **Horizon transition (reduced motion):**
   - Verify line is static at full width.
   - No parallax, no fade.
7. **Lighthouse / perf:** verify no CLS regression from the new image elements (use explicit `width`/`height` on images).
