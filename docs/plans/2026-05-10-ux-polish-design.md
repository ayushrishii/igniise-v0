# UX Polish Design — igniise
**Date:** 2026-05-10

## Overview
Elevate the site from functional to editorial-grade. Four areas: hero redesign, typography system fix, home layout alternation, and a layered microinteraction system.

---

## 1. Hero

**Layout:** Full viewport, left-aligned. `padding-left: clamp(48px, 8vw, 120px)`. No logo.

**Structure (top to bottom):**
- Eyebrow: `IGNIISE · SOVEREIGN WEALTH EDITORIAL` — Stack Sans Notch, 10px, tracked wide, `#628BE4`
- Headline line 1: Space Grotesk 300 — *"Most wealth is managed."*
- Headline line 2: Ledger italic — *"The kind that lasts is engineered."*
- 1px navy rule, 48px wide
- Descriptor: Stack Sans Notch, muted, one line
- Two CTAs: `Read the Intelligence` (navy filled) + `The Thesis →` (animated text link)
- Bottom-left: vertical SCROLL label + accent gradient line

**Background:** `#FCFFFC` + `#628BE4` radial at 4% opacity, bottom-right corner only.

**Entrance animation (GSAP):**
1. Eyebrow: `clip-path: inset(0 100% 0 0)` → `inset(0 0% 0 0)` (wipe from left)
2. Headline line 1: overflow hidden container, `translateY(100%)` → `translateY(0)` (slides up)
3. Headline line 2 (Ledger italic): same, 120ms stagger
4. Rule: width 0 → 48px
5. CTAs: opacity 0 → 1, together

---

## 2. Typography System

**Font role map:**

| Font | Role | Weight |
|---|---|---|
| Space Grotesk | Nav, eyebrows, CTAs, buttons, card tags, form labels, home section headings | 300–600 |
| Ledger | Article h1, h2, blockquotes, hero headline line 2 | 400 |
| Stack Sans Notch | Body copy, descriptors, captions, h3 labels, metadata | 400 |

**Key fixes:**
- MDX `h1`, `h2` → `font-serif` (Ledger), not `font-display` (Space Grotesk)
- `blockquote` → Ledger italic
- All reading text (article body, excerpts, ThesisBlock prose) → left-aligned always

---

## 3. Home Page Layout

| Section | Alignment | Background | Secondary blue |
|---|---|---|---|
| Hero | Left | `#FCFFFC` | `#628BE4` radial, bottom-right, 4% |
| Thesis Block | Left text + right ghost column | `#FCFFFC` | Ghost numeral `rgba(24,32,111,0.06)` |
| Intelligence Preview | Right-anchored header, full-width cards | `#F4F6FB` | 4px left border strip |
| Subscribe Section | Centred | `#FCFFFC` | None |

**Thesis Block:** Two-column. Left 60%: eyebrow, headline, prose, CTA. Right 40%: large "01" numeral in Space Grotesk 700, `rgba(24,32,111,0.06)` opacity — watermark only.

**Intelligence Preview:** Section label + "All intelligence →" right-anchored. Cards below: full width, left-aligned. Section background: `surface-1`. Left border: 4px solid `#628BE4`.

---

## 4. Microinteractions

### Card hover
- `translateY(-3px)` + `box-shadow: 0 8px 32px rgba(24,32,111,0.08)`
- Title colour: `#041007` → `#628BE4`
- Underline: `clip-path` width sweep 0 → 100% from left, 200ms
- Easing: `cubic-bezier(0.16, 1, 0.3, 1)`

### CTA button hover
- `#628BE4` pseudo-element sweeps left → right (`scaleX` 0 → 1, `transform-origin: left`)
- Text stays white
- Duration: 300ms, `ease-igniise`

### Text links
- Underline width: 0 → 100% on hover, 100% → 0 from right on leave
- Colour: → `#628BE4`

### Scroll reveal (replaces FadeIn)
- `clip-path: inset(0 0 100% 0)` → `inset(0 0 0% 0)` — wipes upward into view
- Stagger: 80ms between children
- Accent rules grow simultaneously
- Duration: 700ms, `power3.out`

### Nav
- Active link: 2px `#628BE4` underline, slides in
- On scroll: frosted header gains 2px `#628BE4` left border
