# igniise — Homepage Expansion Design Spec
## Date: 2026-05-31

---

## Overview

The home page currently ends too quickly. Visitors get the hero, a brief thesis, three article cards, and a subscribe form — not enough depth to fully understand what igniise is or earn sustained attention. This spec adds three new sections that extend the narrative arc, add scroll depth, and onboard the visitor on what igniise delivers.

### New page order

```
Hero
ThesisBlock
[NEW] MacroTicker       — live market signal band; platform feels alive
IntelligencePreview     — existing article cards
[NEW] Manifesto         — five numbered operating beliefs
[NEW] SignalTaxonomy    — three content types explained; pre-convert moment
SubscribeSection
```

---

## Section 1: MacroTicker

### Purpose

Signals immediately that igniise is a *living intelligence surface*, not a static editorial blog. Sits between ThesisBlock and IntelligencePreview as a visual and conceptual bridge from "brand philosophy" to "here's the intelligence."

### Layout

Full-width band, ~64px tall (desktop), ~56px tall (mobile). Thin `1px` border top and bottom using `var(--surface-2)`. Background: `var(--surface-1)`.

Left edge: a fixed label `LIVE SIGNAL` in Stack Sans Notch uppercase, ~11px, `var(--text-primary)` at 45% opacity. Separated from the scrolling content by a thin `1px` vertical rule. This label does not scroll. Width: ~120px on desktop, hidden on mobile (strip runs edge-to-edge).

Scrolling content: infinite marquee loop. Content duplicated twice to create seamless loop.

### Indicators (hardcoded Phase 1, real API data Phase 2)

```
GDPNow      2.4%    ↑
Fed Funds   5.25%   →
10Y Yield   4.38%   ↑
2Y/10Y      +0.31%  ↑
CPI YoY     3.2%    ↓
VIX         18.4    ↓
Gold        $2,341  ↑
DXY         104.2   →
```

### Typography

Stack Sans Notch throughout. Indicator name: ~11px, `var(--text-primary)` at 50% opacity, uppercase, letter-spacing 0.08em. Value + arrow: ~13px, colored by direction — `↑` up: `#22c55e` (green), `↓` down: `#ef4444` (red), `→` flat: `var(--text-primary)` at 60% opacity. These are semantic status colors, not brand tokens — hardcoded, same in light and dark. Separator between items: a `·` dot, `var(--text-primary)` at 25% opacity, with ~32px horizontal margin each side.

### Animation

**Baseline crawl:** GSAP `gsap.to()` on the marquee track, looping. Default speed: moderate editorial pace (not urgently fast — calm, considered).

**Scroll-driven acceleration:** On each scroll event (read from Lenis `scroll` callback), capture the scroll `velocity`. Map velocity to a GSAP timeline `timeScale()` modifier — scrolling down increases timeScale (accelerates), scrolling up decreases it (decelerates). Lerp the timeScale change each rAF tick for smoothness (no snapping). Lerp factor: `~0.08` per frame. Velocity clamped to a sensible range so extreme fast-scrolling doesn't send the ticker into hyperspeed.

**Hover:** Entire strip pauses (`timeScale → 0`, lerped). Individual item hover: indicator name transitions to `var(--accent)`. Value + arrow retain their direction color. Transition: `200ms ease`.

**Reduced motion:** Static layout, no scroll. All indicators visible, wrapping naturally. No animation.

### Component

`components/MacroTicker.tsx` — client component (GSAP, Lenis). Dynamically imported in `app/page.tsx` with `ssr: false`.

Indicator data defined as a typed array at the top of the file — easy to swap for API-driven data in Phase 2:

```ts
type Indicator = {
  label: string;
  value: string;
  direction: 'up' | 'down' | 'flat';
};
```

---

## Section 2: Manifesto

### Purpose

Five numbered operating beliefs. Extends the ThesisBlock philosophy deeper without repeating it. The visitor has now seen the brand, read the thesis, seen the intelligence — the Manifesto is where igniise's *worldview* lands. Positioned after IntelligencePreview.

### Layout

Full-width section, `max-w-section` (900px) centered, `px-6`. Large vertical padding — generous breathing room between the IntelligencePreview above and the SignalTaxonomy below.

A section label above the entries: `PRINCIPLES` in Stack Sans Notch uppercase, muted — same style as other section labels in the design system.

Five entries, stacked vertically with a `1px` rule between each. Each entry:

- Ghost numeral (`01`–`05`) — large, positioned absolutely behind the text, same treatment as ThesisBlock's watermark `01`. `var(--text-primary)` at 5% opacity, `font-display`, oversized (~120px).
- Headline: Space Grotesk, bold, ~24px (desktop) / ~20px (mobile), `var(--text-primary)`.
- Body sentence: Ledger, regular, ~17px, `var(--text-primary)` at 75% opacity. One sentence only. No line breaks.

### Copy

```
01  Wealth is architecture, not a portfolio.
    Structure outlasts markets.

02  Macro is the weather. Architecture is your shelter.
    Understanding conditions matters less than being built for them.

03  Most financial content is noise in formal clothing.
    Signal is rare, and rarity has a standard.

04  Independence of thought is the prerequisite of clear thinking.
    igniise has no product to sell you.

05  Precision is a form of respect.
    For your capital, your time, and your intelligence.
```

### Animation

Each entry uses the existing `FadeIn` component with `rise` prop — scroll-triggered clip-path wipe + 40px translateY rise. Entries stagger: `0.12s` delay increment between each (so they cascade down as you scroll into the section).

**Reduced motion:** entries visible immediately, no animation.

### Component

`components/Manifesto.tsx` — server component (no interactivity, pure markup + FadeIn wrappers).

---

## Section 3: SignalTaxonomy

### Purpose

Pre-conversion explainer: "here's exactly what you're signing up for." Three columns — one per content type. Sits immediately above SubscribeSection.

### Layout

Full-width section, `max-w-section` (900px) centered, `px-6`. Three columns on desktop (`grid-cols-3`), stacked on mobile (`grid-cols-1`).

A section label above: `INTELLIGENCE TYPES` in Stack Sans Notch uppercase, muted.

Each column structure (top to bottom):
1. Tag — `ARCHITECTURE READ` / `SIGNAL BRIEF` / `STRUCTURAL ALERT` — Stack Sans Notch uppercase, `var(--accent)`, ~10px, letter-spacing 0.12em.
2. Cadence — `Weekly · Friday` / `2–3× / Week` / `Event-driven` — Stack Sans Notch, muted, ~12px.
3. Read time — `8–12 min` / `90 sec` / `4–6 min` — same style as cadence.
4. Thin `1px` horizontal rule.
5. Purpose copy — one sentence, Ledger, ~15px, `var(--text-primary)` at 70% opacity.

Copy per column:
- **Architecture Read:** "The weekly macro synthesis translated through the wealth architecture lens. Where conditions are, and what they mean for how capital should be structured."
- **Signal Brief:** "High signal-to-noise distillation on a single development. Built to be read in 90 seconds, acted on immediately."
- **Structural Alert:** "Event-driven. Triggered by a specific data release or policy shift. Connects one macro signal to one architectural implication."

### Hover interaction

On hover of a column: background transitions to `var(--surface-2)` tint (same as IntelligenceCard panel tint). Tag color stays `var(--accent)` — already highlighted. Transition: `300ms var(--ease-igniise)`. Padding adds `8px` horizontal breathing room on hover via CSS padding transition (not transform, to avoid reflow of adjacent columns — use `padding-inline` transition).

No expand/collapse, no tooltip. The tint is purely tactile.

### Animation

Columns use `FadeIn` with stagger (0, 0.1s, 0.2s delay). No `rise` prop — horizontal elements feel better without the Y motion.

### Component

`components/SignalTaxonomy.tsx` — server component (CSS hover only, no GSAP).

---

## Implementation Notes

- All three components follow existing patterns: server components unless GSAP/Lenis is required.
- `MacroTicker` is the only client component (needs GSAP + Lenis scroll events).
- No new CSS utilities needed — reuse `max-w-section`, `font-display`, `font-serif`, `font-sans`, existing color tokens.
- Lenis velocity: access via `lenis.on('scroll', ({ velocity }) => ...)` — Lenis exposes `velocity` on the scroll event object.
- MacroTicker indicator data lives in the component file for Phase 1. Phase 2: extract to `lib/market-data.ts` and fetch from FRED/Alpha Vantage.
- `app/page.tsx`: add `MacroTicker` (dynamic import, ssr:false), `Manifesto`, and `SignalTaxonomy` imports and placement.

---

## Out of Scope

- Real API data (Phase 2)
- Timestamp / last-updated label on the ticker (Phase 2 — only meaningful when data is live)
- Ticker item drill-down or tooltip (post-launch)
- Manifesto copy changes (editorial — can be updated directly in the component)
