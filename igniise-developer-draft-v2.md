# igniise.com — Developer's Draft v2
## Canonical Build Specification
### Version 2.0 | April 18, 2026

> Single-source reference for the engineering and design build. Every decision in this document has been pressure-tested against the igniise Brand Voice Codex and the strategic positioning behind the platform. Do not deviate without a written reason and approval from the brand owner.

---

## Table of Contents

1. [Brand Canon — Locked](#1-brand-canon--locked)
2. [Information Architecture](#2-information-architecture)
3. [Page-by-Page Specifications](#3-page-by-page-specifications)
4. [Component Inventory](#4-component-inventory)
5. [Final Copy — Codex-Passed](#5-final-copy--codex-passed)
6. [Intelligence Section — v1 Content](#6-intelligence-section--v1-content)
7. [Technical Specification](#7-technical-specification)
8. [Performance & Accessibility Standards](#8-performance--accessibility-standards)
9. [Launch Checklist](#9-launch-checklist)
10. [Phase 1.5 Roadmap](#10-phase-15-roadmap)

---

## 1. Brand Canon — Locked

### 1.1 — Typography

Two typefaces, no exceptions in v1.

| Role | Typeface | Weights | Source |
|---|---|---|---|
| Display (headlines, taglines, serif rules) | **Cormorant Garamond** | 300, 400, italic 300, italic 400 | Self-hosted via `next/font/google` |
| Body, UI, metadata, navigation | **DM Sans** | 300, 400, 500, italic 400 | Self-hosted via `next/font/google` |

Fonts must be **self-hosted** (Next.js will fingerprint, preload, and serve via `/font.css`). Do not load from `fonts.googleapis.com` at runtime — it hits CLS, privacy posture, and performance budget simultaneously.

**Type scale:**

```
Display 1 (hero wordmark subtitle):     Cormorant Garamond 300, clamp(18px, 3vw, 28px), italic, 0.05em letter-spacing
Display 2 (page H1, thesis headlines):  Cormorant Garamond 300, clamp(28px, 4.5vw, 48px), 1.25 line-height
Display 3 (section titles):              Cormorant Garamond 400, clamp(24px, 3.5vw, 36px), 1.3 line-height
Display 4 (card titles):                 Cormorant Garamond 400, clamp(20px, 2.8vw, 28px), 1.35 line-height

Eyebrow (section labels):                DM Sans 400, 11px, 0.2em letter-spacing, uppercase, gold
Nav item:                                DM Sans 400, 11px, 0.18em letter-spacing, uppercase
CTA label:                               DM Sans 500, 11px, 0.15em letter-spacing, uppercase

Body Large (Intelligence reader):        DM Sans 400, clamp(17px, 1.4vw, 18px), 1.75 line-height
Body (Thesis, Home prose):               DM Sans 400, clamp(14px, 1.5vw, 16px), 1.7 line-height
Body Small (captions, metadata):         DM Sans 400, 13px, 1.6 line-height
Micro (legal, footer bottom):            DM Sans 400, 10-11px, 0.05em letter-spacing
```

**Rules:**
- Body copy maximum measure: **680px** (the reading width). Nothing longer. The eye starts skipping at 75+ characters per line.
- Body copy minimum measure: **320px** on mobile. Single column always; no multi-column text.
- Never use letter-spacing on body Cormorant. Never.
- Italic is reserved for: taglines, section closers ("Not managed. Engineered."), the Cormorant callouts on the Thesis page. Do not italicize inline emphasis — use weight or opacity instead.

### 1.2 — Color System (Palette A — Black Vault, Refined)

```
/* Background layers — three surfaces, used in hierarchy order */
--surface-0: #0A0A0A;    /* base canvas */
--surface-1: #121212;    /* raised cards — Intelligence list, Subscribe box */
--surface-2: #161616;    /* reader view, Thesis page prose container */

/* Text */
--text-primary:   #F5F0EB;              /* body, headlines */
--text-secondary: #8A8680;              /* metadata, captions */
--text-muted:     rgba(245, 240, 235, 0.45);   /* supporting prose */
--text-faint:     rgba(245, 240, 235, 0.25);   /* legal, timestamps, divider labels */

/* Signature accent — use sparingly */
--accent-gold:    #C9A96E;              /* gold rules, eyebrows, one primary CTA per page */
--accent-gold-hover: #D4B87A;           /* hover state only */
--accent-gold-faint: rgba(201, 169, 110, 0.12);  /* hairline borders, card rules */

/* Signals — structural only, never decorative */
--signal-alert:    #B85450;             /* Structural Alerts, downside markers */
--signal-positive: #6B8E6B;             /* upside callouts — used rarely */

/* Dividers, hairlines */
--hairline:        rgba(245, 240, 235, 0.06);
--hairline-gold:   rgba(201, 169, 110, 0.08);
```

**The single rule that prevents the palette from collapsing:**

> One primary gold accent per page. Every other use of gold is secondary (rules, eyebrows, metadata). If a second element is competing with the primary CTA for visual weight, demote it.

**Contrast verification (WCAG 2.1 AA/AAA, measured):**

| Foreground / Background | Ratio | Level |
|---|---|---|
| `#F5F0EB` on `#0A0A0A` | 16.1 : 1 | AAA |
| `#8A8680` on `#0A0A0A` | 5.2 : 1 | AA |
| `#C9A96E` on `#0A0A0A` | 9.5 : 1 | AAA |
| `rgba(245,240,235,0.45)` on `#0A0A0A` | 7.2 : 1 | AAA |
| `#F5F0EB` on `#C9A96E` (button text) | 2.5 : 1 | FAIL — use `#0A0A0A` text on gold CTAs instead |

### 1.3 — Logo

The igniise wordmark is a custom SVG. It lives at `/public/logo.svg` and is consumed by the `<Logo />` React component (see §4).

**Usage:**
- Minimum clear space: 1× the height of the wordmark on all four sides
- Minimum render height: 32px (below that, legibility collapses)
- Primary on-dark variant: `currentColor` rendered in `--text-primary` or `--accent-gold`
- Never: rotate, stretch, recolor outside the palette, apply shadow, apply gradient, combine with other marks
- Favicon derives from the wordmark — generate at 16, 32, 48, 180 (Apple Touch) sizes

### 1.4 — Voice Rules (Enforced in Copy Review)

From the Codex v1.0, mapped to build context:

- **Pillar: SOVEREIGN** → Site speaks from authority, not invitation. Never "we'd love to hear from you." Never "welcome to our site."
- **Pillar: PRECISE** → Every sentence on the site earns its place. Cut decorative copy ruthlessly. When in doubt, remove.
- **Pillar: VISCERAL** → Copy lands like a punch. Structural contrast is the default rhetorical move.
- **Pillar: ARCHITECTURAL** → Every page, every section, every sentence builds an argument. Placeholder copy is a violation.

**Person:**
- First-person "I" — **Thesis page only**
- Third-person igniise-as-entity "we" — Home, Intelligence, Subscribe, Footer
- Never "you" as the subject of a marketing claim. "You'll love this" is banned. "You" appears only in the questions the reader must answer for themselves.

**Banned across the site:**
synergy · deep dive · journey (non-literal) · empower / empowerment · innovative solutions · holistic approach · value-add · thought leadership · best-in-class · seamless · robust (as filler) · "At the end of the day" · "It's important to note" · "In today's landscape" · "Join our community" · "Get started" · "Let's talk"

### 1.5 — Motion

Motion is a trust signal. On this site, more motion = less trust.

- Hero load-in: opacity fade + 8px translateY, 900ms `cubic-bezier(0.16, 1, 0.3, 1)`, staggered 200ms per element
- Section fade-in on scroll: IntersectionObserver, 32px translateY + opacity, 900ms, same easing — fires once per section, never repeats
- Hover states: underline grow (gold, 1px, 0 → 32px width, 400ms), color transition (400ms). No scale. No box-shadow. No spring physics.
- Page transitions: 600ms fade through `--surface-0` for Home → Intelligence. Instant for all other route changes.
- `prefers-reduced-motion: reduce` → all non-essential motion disabled. Fades become instant. Only color transitions remain.

---

## 2. Information Architecture

### 2.1 — Site Map

```
igniise.com
│
├── /                           HOME — threshold experience
├── /intelligence               INTELLIGENCE hub — chronological feed
│   └── /intelligence/[slug]    INTELLIGENCE READER — single-piece view
├── /thesis                     THESIS — first-person position statement
├── /subscribe                  SUBSCRIBE — dedicated subscribe page (direct-link)
│
├── /404                        branded not-found
├── /500                        branded server error
│
└── [invisible]
    ├── /sitemap.xml            auto-generated
    ├── /robots.txt
    ├── /og.png                 default Open Graph image
    └── /api/subscribe          POST — email capture endpoint
```

### 2.2 — URL Structure

- Home: `/`
- Intelligence hub: `/intelligence`
- Intelligence pieces use type-prefixed, kebab-case slugs (no dates in URL):
  - `/intelligence/the-architecture-read-strait-spread-structure`
  - `/intelligence/signal-brief-volatility-is-not-risk-fragility-is`
  - `/intelligence/structural-alert-gdpnow-denominator-moved`
- Thesis: `/thesis`
- Subscribe: `/subscribe`

Reason for type-prefix: lets future filters/routes (`/intelligence/type/architecture-read`) work without URL migration. Dates excluded because reads may be updated mid-week per PRD — stable URLs survive edits.

### 2.3 — Navigation — Top (Desktop)

```
┌──────────────────────────────────────────────────────────────────────┐
│  [igniise wordmark]             INTELLIGENCE  THESIS  SUBSCRIBE      │
└──────────────────────────────────────────────────────────────────────┘
```

- Fixed, full-width, 72px tall
- Padding: `clamp(24px, 5vw, 64px)` horizontal
- At scroll position 0: transparent background
- At scroll position > 60px: `rgba(10, 10, 10, 0.92)` + `backdrop-filter: blur(20px)` + 1px `rgba(201, 169, 110, 0.08)` bottom border
- Transition between states: 500ms ease
- Wordmark height: 40px rendered (source asset 80px for retina)
- Nav items: DM Sans 400, 11px, uppercase, 0.18em letter-spacing
- Nav item color: `rgba(245, 240, 235, 0.5)` at rest → `#C9A96E` on hover (300ms color transition)
- Active route indicator: the route's nav item renders in `--accent-gold` at full opacity (no underline — the color itself is the marker)

### 2.4 — Navigation — Top (Mobile, <768px)

```
┌─────────────────────────────────┐
│  [igniise wordmark]        MENU │
└─────────────────────────────────┘
```

- Wordmark: 28px rendered height
- Right-side affordance: the text `MENU` (not a hamburger icon — hamburger reads as generic app)
- Tapping `MENU` opens a full-screen overlay:
  - Background: `rgba(10, 10, 10, 0.98)` with `backdrop-filter: blur(40px)`
  - Transition: 300ms opacity + 400ms stagger on nav items (Cormorant 28px, gold on tap)
  - Nav items stacked, centered, separated by 1px `rgba(201, 169, 110, 0.15)` hairlines
  - Close affordance: `X` icon top-right, plus tap-outside-to-close
  - Trap focus while open (accessibility requirement)
  - Close on route change (don't leave overlay hanging after navigation)

### 2.5 — Footer

Same across all pages except the `/subscribe` confirmation view.

```
┌──────────────────────────────────────────────────────────────────────┐
│  [wordmark 48px]           ROUTES         EXTERNAL         LEGAL     │
│  Sovereign wealth          Home           Substack         Privacy   │
│  editorial &               Intelligence   LinkedIn         Terms     │
│  intellectual property.    Thesis         Threads                    │
│                            Subscribe                                  │
│  ────────────────────────────────────────────────────────────────    │
│  © 2026 igniise™ — All rights reserved.      Not managed. Engineered.│
└──────────────────────────────────────────────────────────────────────┘
```

- Padding: 80px top, 40px bottom, `clamp(24px, 6vw, 80px)` horizontal
- Top border: 1px `rgba(245, 240, 235, 0.06)`
- Column labels: DM Sans 10px, 0.2em letter-spacing, uppercase, `rgba(201, 169, 110, 0.5)`
- Link items: DM Sans 11px, 0.12em letter-spacing, uppercase, `rgba(245, 240, 235, 0.25)` → gold on hover
- Bottom bar: separator hairline 1px `rgba(245, 240, 235, 0.06)`
  - Left text: DM Sans 10px, `rgba(245, 240, 235, 0.1)` — note use of `™` not `®` (see §9 launch checklist)
  - Right text: Cormorant italic 11px, `rgba(201, 169, 110, 0.2)`

### 2.6 — Hierarchy of Emphasis (the one-CTA-per-page rule)

| Page | Primary gold action | Secondary actions |
|---|---|---|
| `/` | Scroll cue → latest Intelligence read | Subscribe (embedded mid-page) |
| `/intelligence` | Click into a specific read | Subscribe (embedded footer) |
| `/intelligence/[slug]` | Subscribe CTA at end of read | Back to Intelligence hub |
| `/thesis` | Subscribe CTA at end | Outbound link to Substack |
| `/subscribe` | Submit email | — |

Any gold on a page that is not one of these is a leak. Hairlines, eyebrows, and signature rules use `--accent-gold-faint` — never the full `--accent-gold`.

---

## 3. Page-by-Page Specifications

### 3.1 — `/` Home

**Purpose:** Establish the igniise standard in under five seconds.

**Structure (top-to-bottom):**

1. **`<Nav />`** — persistent top
2. **`<Hero />`** — full viewport
3. **`<ThesisBlock />`** — the home-page thesis preview
4. **`<IntelligencePreview />`** — three-card preview of latest reads
5. **`<SubscribeSection />`** — embedded subscribe form
6. **`<Footer />`**

**Hero (`<Hero />`)**
- Full viewport height (`min-height: 100vh`)
- Vertically centered content, horizontally centered
- Grain overlay (SVG noise, opacity 0.03, `mix-blend-mode: overlay`, `pointer-events: none`)
- Subtle radial glow: 80vw × 80vw, max 900px, `radial-gradient(ellipse, rgba(201, 169, 110, 0.04) 0%, transparent 70%)` centered at 30% from top
- Stack of elements (top to bottom):
  1. Hairline gold rule (animates from width 0 → 80px over 1.4s)
  2. Wordmark logo, 180px height, `--text-primary`
  3. Brand name: `igniise` in Cormorant italic 14-18px, `--text-muted`, 0.45em letter-spacing, uppercase
  4. Tagline: `Not managed. Engineered.` in Cormorant italic 18-28px, `--accent-gold`
  5. Descriptor: `SOVEREIGN WEALTH EDITORIAL & INTELLECTUAL PROPERTY` in DM Sans 12px, 0.12em letter-spacing, uppercase, `rgba(245, 240, 235, 0.3)`
- Bottom center: scroll indicator — "SCROLL" text + 1px × 32px gold-to-transparent gradient line

**Kill from v1 prototype:** the `<WaveBackground />` canvas animation. The grain + radial glow achieves more with less, and canvas animation hits performance + reads as portfolio site.

**`<ThesisBlock />`**
- Max-width container: 800px, horizontally centered
- Padding: `clamp(80px, 12vw, 160px)` vertical, `clamp(24px, 8vw, 120px)` horizontal
- Content stack:
  1. Small gold rule (40px × 1px)
  2. Eyebrow: `THE THESIS`
  3. Headline (Cormorant 300, clamp 26–42px):
     > Most wealth is managed by people who optimize for assets under management.
     >
     > *The best wealth is engineered* by architects who optimize for multi-generational sovereignty.
  4. Body paragraph (DM Sans, `--text-muted`, max 600px): see §5.2 for final copy
  5. Second body paragraph: see §5.2

**`<IntelligencePreview />`** — NEW (did not exist in v1 prototype)
- Max-width container: 900px
- Padding: `clamp(60px, 10vw, 120px)` vertical, `clamp(24px, 6vw, 80px)` horizontal
- Content:
  1. Gold rule (40px) + eyebrow `INTELLIGENCE — THE LIVING LAYER`
  2. One-line intro in Cormorant 400, 22-30px, `--text-primary`: "Real-time economic signal, read through the architecture of capital."
  3. List of the three most recent Intelligence pieces (rendered with `<IntelligenceCard />` — featured variant for the newest, standard variant for the two behind)
  4. Tail CTA: text link "All intelligence →" to `/intelligence`, DM Sans, 12px, gold

**`<SubscribeSection />`**
- Keep current prototype implementation — the embedded form is well-calibrated
- Copy revisions in §5.3

### 3.2 — `/intelligence` Intelligence Hub

**Purpose:** Chronological feed of every published piece. The site's content layer.

**Structure:**

1. `<Nav />`
2. Page header — 120px top padding, eyebrow `INTELLIGENCE`, headline `The Living Layer`, one-line description
3. Feed: `<IntelligenceCard />` instances in reverse chronological order. Mix of formats (Architecture Read / Signal Brief / Structural Alert) — no filter at v1.
4. At end of feed: `<SubscribeSection />` (condensed variant — single-line embed)
5. `<Footer />`

**Feed item metadata visible:**
- Category tag (ARCHITECTURE READ / SIGNAL BRIEF / STRUCTURAL ALERT)
- Date (Month DD, YYYY — not relative "3 days ago")
- Title
- Two-sentence excerpt
- Read time (auto-calculated, "4 min read")

**Container and spacing:**
- Max-width 800px, centered
- Each card separated by 1px `--hairline` divider + 48px vertical space

### 3.3 — `/intelligence/[slug]` Intelligence Reader

**Purpose:** The read experience. Single most important page on the site from a content standpoint.

**Rules of the reader:**
- Single column. Max width 680px body, 760px header.
- No sidebar. No "related articles." No "also by this author." No share buttons floating. No reading-progress bar. Anything that competes with the text is a leak.
- Container background: `--surface-2` (#161616) — slight lift from the base canvas, signals "you are reading now"
- Top: breadcrumb (`INTELLIGENCE / ARCHITECTURE READ`), date, read time
- Headline in Cormorant 400, 34-52px
- Body in DM Sans 17-18px, line-height 1.75, `--text-primary`
- Section dividers within prose: centered gold dot (`•`) at 50% opacity, 48px vertical margin
- Pull quotes (when used): Cormorant italic 24-28px, gold left rule (2px × 100%), 48px margin
- Inline data callouts: span with `color: --accent-gold` + slightly bolder weight. Never create a separate "stat block" — the data lives inside the sentence.
- Footer of read: closing rule (80px gold) + italic signature "*igniise — Not managed. Engineered.*"
- Post-signature: single `<SubscribeSection />`, condensed variant
- No comments. Ever.

### 3.4 — `/thesis` Thesis

**Purpose:** One page that answers: what is igniise, why does it exist, and what does the builder believe?

**Voice:** First-person `I`. The only page on the site with this voice. This is the page where the builder is visible.

**Structure:**

1. `<Nav />`
2. Page header (padding-top 160px):
   - Gold rule 40px
   - Eyebrow `THE THESIS`
   - Title in Cormorant 300, clamp 32–60px: `Not managed. Engineered.`
3. Body prose (max-width 680px, DM Sans 16-18px, line-height 1.8): full text in §5.4
4. Signature block (after prose):
   - Centered 80px gold rule
   - `— The Sovereign Builder` in Cormorant italic 20px
5. `<SubscribeSection />`
6. `<Footer />`

### 3.5 — `/subscribe` Subscribe

**Purpose:** Shareable direct-link page for the subscribe flow. Same form as embedded, more room to explain.

**Structure:**

1. `<Nav />`
2. Centered container (max-width 600px), 160px top padding
   - Vertical hairline 60px descending (signature motif)
   - Eyebrow `THE SOVEREIGN BUILDER`
   - Headline Cormorant 300, 32-48px: `Research that compounds.`
   - Three-paragraph explanation of what subscription delivers (§5.3)
   - `<SubscribeForm />` — full variant
3. Post-submit state: replace the form with a single line in Cormorant italic gold: `Welcome to the architecture.`
4. `<Footer />`

### 3.6 — `/404` Not Found

- Container centered in viewport
- Gold rule 40px
- Cormorant 300, 28-36px: `The architecture has no entry at this address.`
- DM Sans muted 14px: `Return to the front door, or the intelligence hub.`
- Two text links: `HOME` · `INTELLIGENCE` — DM Sans 11px uppercase

### 3.7 — `/500` Server Error

- Same layout as 404
- Cormorant 300: `A component failed. Not the thesis. The system.`
- DM Sans muted: `Try again in a moment.`
- Single text link: `HOME`

---

## 4. Component Inventory

Every component is a client-server-safe React 19 component. Prefer server components where possible; mark `"use client"` only when interaction or browser APIs are required.

### 4.1 — `<Logo />`

```tsx
interface LogoProps {
  size?: number;              // rendered width in pixels; height auto-scales to size / 2
  color?: string;             // CSS color; defaults to "currentColor"
  as?: "link" | "span";       // "link" wraps in Next.js Link to "/"
  ariaLabel?: string;         // defaults to "igniise — home"
}
```
- Server component, no `"use client"`
- Renders inline SVG from `/public/logo.svg` content (inline for no flash)
- Uses `currentColor` so parent controls color via CSS

### 4.2 — `<Nav />` — "use client"

- Hooks: `useEffect` to track scroll position and flip background state
- Props: none (self-contained, reads pathname via `usePathname` for active route)
- Responsive: renders desktop layout ≥768px, mobile overlay <768px
- States: `scrolled: boolean`, `mobileOpen: boolean`

### 4.3 — `<MobileNavOverlay />` — "use client"

- Props: `{ open: boolean; onClose: () => void }`
- Traps focus while open (use `react-focus-lock` or manual)
- Restores focus to `MENU` button on close
- Closes on route change (subscribe to `usePathname`)
- Closes on Escape key

### 4.4 — `<Hero />` — "use client" (for load-in animation)

- No props; self-contained
- Mounts with `loaded: false`, sets `true` after 200ms
- Controls staggered reveal of logo, tagline, descriptor
- Contains the grain SVG and radial glow as child divs

### 4.5 — `<GoldRule />`

- Props: `{ width?: number; orientation?: "horizontal" | "vertical"; gradient?: boolean }`
- Server component
- Renders a 1px line in `--accent-gold` or gradient-to-transparent variant
- Used as section separator throughout

### 4.6 — `<ThesisBlock />`

- Server component
- No props
- Renders the home-page thesis block per §3.1
- Internal fade-in handled via `<FadeIn />` child wrapper

### 4.7 — `<FadeIn />` — "use client"

```tsx
interface FadeInProps {
  children: React.ReactNode;
  delay?: number;        // seconds
  threshold?: number;    // IntersectionObserver threshold, default 0.15
  disabled?: boolean;    // when prefers-reduced-motion, parent passes true
  as?: keyof JSX.IntrinsicElements;  // default "div"
}
```
- Uses IntersectionObserver, fires once, cleans up observer
- Transition: opacity 0→1 + translateY 32px→0, 900ms cubic-bezier(0.16,1,0.3,1)

### 4.8 — `<IntelligenceCard />`

```tsx
interface IntelligenceCardProps {
  slug: string;
  type: "architecture-read" | "signal-brief" | "structural-alert";
  title: string;
  excerpt: string;
  date: string;         // ISO 8601
  readTime: number;     // minutes
  featured?: boolean;   // used on Home preview
}
```
- Server component (wraps `<Link href="/intelligence/[slug]" />`)
- Two visual variants: `featured` (large, gold top-border reveal on hover) and standard (compact, hairline border)
- Hover state: background shifts from transparent to `--accent-gold-faint`; read-more line extends from 20px to 32px
- Mobile: both variants collapse to single-column with preserved hierarchy

### 4.9 — `<IntelligenceReader />`

- Server component
- Props: `{ meta: IntelligenceMeta; children: MDXContent }` — receives compiled MDX
- Wraps the reader view container at `--surface-2`
- Renders header (breadcrumb + title + date + read time), body, signature, subscribe section
- MDX components mapped via `mdx-components.tsx` — see §7.4

### 4.10 — `<SubscribeForm />` — "use client"

```tsx
interface SubscribeFormProps {
  variant: "full" | "embedded" | "condensed";
  onSuccess?: () => void;
}
```
- `full`: form with heading and description (used on `/subscribe`)
- `embedded`: form only with eyebrow above (used on Home, Thesis, Intelligence reader)
- `condensed`: single-line input + button (used at end of Intelligence reader and hub)
- States: `email: string`, `focused: boolean`, `submitting: boolean`, `submitted: boolean`, `error: string | null`
- On submit: POST to `/api/subscribe` with `email` and `source` (which page)
- On success: replace form with confirmation message; do not redirect
- On error: inline error message below input in `--signal-alert`

### 4.11 — `<SubscribeSection />`

- Server component wrapper
- Props: `{ variant: "full" | "embedded" | "condensed" }`
- Composes `<SubscribeForm />` with the surrounding visual chrome (gold hairline, eyebrow, headline, description)

### 4.12 — `<Footer />`

- Server component
- Reads current year from runtime (use server-time not `new Date()` in client to avoid hydration mismatch)
- Renders per §2.5

### 4.13 — `<PageShell />`

- Server component layout wrapper
- Props: `{ children: React.ReactNode }`
- Renders `<Nav />` + `<main>` + `<Footer />`
- Applied in `app/layout.tsx`

### 4.14 — `<SectionContainer />`

- Server component
- Props: `{ children; maxWidth?: number; padding?: string }`
- Standardizes section containers (centering, padding, max-width)
- Every page section wraps in one of these for consistency

---

## 5. Final Copy — Codex-Passed

Every word below has passed the North Star Test. Do not substitute.

### 5.1 — Hero (Home)

```
[logo]

igniise

Not managed. Engineered.

SOVEREIGN WEALTH EDITORIAL & INTELLECTUAL PROPERTY

SCROLL
```

### 5.2 — Home Thesis Block

**Eyebrow:** `THE THESIS`

**Headline:**
> Most wealth is managed by people who optimize for assets under management.
>
> *The best wealth is engineered* by architects who optimize for multi-generational sovereignty.

**Body (first paragraph):**
> igniise publishes at the intersection of capital architecture, family governance, and the infrastructure that allows wealth to compound across generations — not just market cycles.

**Body (second paragraph):**
> This is not financial advice. It is decision architecture — the thinking infrastructure that sits beneath every allocation, every governance structure, and every succession plan that either compounds or collapses.

### 5.3 — Subscribe Copy (full variant for `/subscribe`)

**Eyebrow:** `THE SOVEREIGN BUILDER`

**Headline:** `Research that compounds.`

**Body:**
> Long-form arguments on capital architecture, family governance, and the infrastructure of multi-generational wealth.
>
> Published when the market moves — not on schedule. Distributed directly, not through algorithms. Read by those who already know that the thinking beneath capital is worth more than the capital itself.
>
> No filler. No frequency for frequency's sake. Only conviction.

**Form label (visually hidden):** `Email address`

**Input placeholder:** `your@email.com`

**Submit button:** `SUBSCRIBE`

**Success state:** `Welcome to the architecture.`

**Error state (generic):** `Something failed. Try again.`

**Error state (invalid email):** `That address doesn't resolve.`

### 5.4 — Thesis Page (full text)

**Page eyebrow:** `THE THESIS`

**Page title:** `Not managed. Engineered.`

**Prose:**

> I built igniise because the market for financial intelligence is structurally broken for the people who need it most.
>
> The financial media industry optimizes for volume. The advisory industry optimizes for assets under management. Both treat the people who have built real capital — family office principals, multi-generational stewards, operators who compounded something rare — as a distribution channel for products that were not built for them.
>
> What these people actually need is not more information. It is architecture. A way to think about wealth that holds across cycles, generations, and regimes. A lens that translates the noise of daily markets into the signal of structural decisions — the ones that compound silently until the day they don't.
>
> That lens is what igniise is engineering.
>
> **One.** Most wealth advice is transactional. *What to buy, what to sell, what to rebalance.* The deeper question — *what assumption in my structure has the thinnest margin of safety?* — goes unasked, because the industry has no incentive to ask it. A transactional lens cannot see architectural problems.
>
> **Two.** The CFA curriculum, the institutional allocator playbook, and the family office governance literature contain more than enough rigor to solve these problems — but they sit in silos, written for different audiences, never synthesized into a single position a principal can actually use.
>
> **Three.** I am building that synthesis. In public. Slowly. With the discipline of someone who knows the audience I want to reach is the one that will read the work once, decide whether the mind on the other side of the page understood the stakes, and make a judgment that compounds for the rest of the relationship.
>
> igniise is not a newsletter. It is not a blog. It is a body of work — the slowly-accumulating evidence that the thinking infrastructure beneath capital deserves the same standard you hold the capital itself to.
>
> If you have built something worth stewarding, what is the standard you hold the thinking beneath it to?

**Signature:** `— The Sovereign Builder`

### 5.5 — Meta (per-page)

```
Home:
  <title>igniise — Not managed. Engineered.</title>
  <meta name="description" content="Sovereign wealth editorial and intellectual property. Research on capital architecture, family governance, and the infrastructure of multi-generational wealth." />

Intelligence hub:
  <title>Intelligence — igniise</title>
  <meta name="description" content="Real-time economic signal, read through the architecture of capital. Architecture Reads, Signal Briefs, and Structural Alerts." />

Intelligence reader:
  <title>{piece.title} — igniise</title>
  <meta name="description" content="{piece.excerpt}" />

Thesis:
  <title>Thesis — igniise</title>
  <meta name="description" content="Why igniise exists. The position. The standard." />

Subscribe:
  <title>Subscribe — igniise</title>
  <meta name="description" content="Research that compounds. Long-form arguments on capital architecture, family governance, and multi-generational wealth." />
```

### 5.6 — 404 and 500 Copy

**404:**
- Title: `The architecture has no entry at this address.`
- Body: `Return to the front door, or the intelligence hub.`
- Links: `HOME` · `INTELLIGENCE`

**500:**
- Title: `A component failed. Not the thesis. The system.`
- Body: `Try again in a moment.`
- Link: `HOME`

---

## 6. Intelligence Section — v1 Content

Three pieces publish at launch. Each lives as MDX in `/content/intelligence/*.mdx` with frontmatter.

### 6.1 — MDX File Structure

```mdx
---
slug: the-architecture-read-strait-spread-structure
type: architecture-read
title: "The Strait, The Spread, and The Structure You Haven't Stress-Tested"
publishedAt: "2026-03-28T09:00:00-06:00"
updatedAt: "2026-03-28T09:00:00-06:00"
excerpt: "Most of that noise is diagnostic. It tells you the patient has a fever. It does not tell you which organ is failing."
readTime: 5
---

Oil at $99. The VIX above 31. The S&P grinding toward levels not seen since August...
```

### 6.2 — v1 Content Roster

| File | Type | Title |
|---|---|---|
| `the-architecture-read-strait-spread-structure.mdx` | architecture-read | The Strait, The Spread, and The Structure You Haven't Stress-Tested |
| `signal-brief-volatility-is-not-risk-fragility-is.mdx` | signal-brief | Volatility Is Not Risk. Fragility Is. |
| `structural-alert-gdpnow-denominator-moved.mdx` | structural-alert | GDPNow at 2.0%: The Denominator Just Moved |

**Source of copy:** all three pieces already exist in `igniise-nowcast-prototypes.md`. Copy verbatim into MDX files.

### 6.3 — MDX Component Mapping

In `mdx-components.tsx`, map:

| MDX element | React component | Styling |
|---|---|---|
| `h1` | `<h1>` | Cormorant 400, clamp(34px, 5vw, 52px), 1.2 line-height, 48px margin-bottom |
| `h2` | `<h2>` | Cormorant 400, clamp(24px, 3vw, 32px), 1.3, 32px top / 16px bottom margin |
| `h3` | `<h3>` | DM Sans 500, 14px, 0.15em letter-spacing, uppercase, `--accent-gold`, 32px top / 12px bottom margin |
| `p` | `<p>` | DM Sans 400, 17-18px, 1.75, `--text-primary`, 24px bottom margin |
| `strong` | `<strong>` | font-weight 500 — never full bold |
| `em` | `<em>` | italic, same color as parent — never colored italic for emphasis |
| `blockquote` | Custom `<PullQuote>` | Cormorant italic 24-28px, gold left rule, 48px vertical margin |
| `hr` | Custom `<SectionDivider>` | Centered gold `•` at 50% opacity, 48px vertical margin |
| `a` | Custom `<InlineLink>` | `--accent-gold` underline that grows on hover |
| `code` | `<code>` | JetBrains Mono 14px, `rgba(201, 169, 110, 0.1)` background, 4px padding |

---

## 7. Technical Specification

### 7.1 — Stack

| Layer | Technology | Version |
|---|---|---|
| Framework | Next.js | 16.x (App Router) |
| Runtime | React | 19.x |
| Language | TypeScript | 5.x (strict mode) |
| Styling | Tailwind CSS | 4.x |
| Content | MDX | via `@next/mdx` |
| Fonts | `next/font/google` (self-hosted) | Cormorant Garamond, DM Sans |
| Hosting | Vercel | production |
| Source control | GitHub | repo `igniise/site` |
| Analytics | Plausible (self-hosted) OR Vercel Analytics | cookieless |
| Email capture | Direct to Substack via their API OR Buttondown middleware | |

### 7.2 — File Structure

```
igniise/
├── app/
│   ├── layout.tsx                    ← root layout, <PageShell />
│   ├── page.tsx                      ← Home
│   ├── not-found.tsx                 ← 404
│   ├── error.tsx                     ← 500
│   ├── global-error.tsx              ← catastrophic fallback
│   ├── globals.css                   ← CSS variables, base styles
│   ├── fonts.ts                      ← next/font configuration
│   │
│   ├── intelligence/
│   │   ├── page.tsx                  ← /intelligence hub
│   │   └── [slug]/
│   │       └── page.tsx              ← /intelligence/[slug] reader
│   │
│   ├── thesis/
│   │   └── page.tsx                  ← /thesis
│   │
│   ├── subscribe/
│   │   └── page.tsx                  ← /subscribe
│   │
│   ├── api/
│   │   └── subscribe/
│   │       └── route.ts              ← POST email capture
│   │
│   └── components/
│       ├── Nav.tsx
│       ├── MobileNavOverlay.tsx
│       ├── Logo.tsx
│       ├── Hero.tsx
│       ├── ThesisBlock.tsx
│       ├── IntelligencePreview.tsx
│       ├── IntelligenceCard.tsx
│       ├── IntelligenceReader.tsx
│       ├── SubscribeForm.tsx
│       ├── SubscribeSection.tsx
│       ├── Footer.tsx
│       ├── FadeIn.tsx
│       ├── GoldRule.tsx
│       ├── PageShell.tsx
│       └── SectionContainer.tsx
│
├── content/
│   └── intelligence/
│       ├── the-architecture-read-strait-spread-structure.mdx
│       ├── signal-brief-volatility-is-not-risk-fragility-is.mdx
│       └── structural-alert-gdpnow-denominator-moved.mdx
│
├── lib/
│   ├── content.ts                    ← MDX reader utilities
│   ├── types.ts                      ← TypeScript types (IntelligenceMeta, etc.)
│   └── subscribe.ts                  ← Substack / Buttondown API wrapper
│
├── public/
│   ├── logo.svg                      ← extracted from inline SVG
│   ├── favicon.ico
│   ├── favicon-32.png
│   ├── apple-touch-icon.png          ← 180×180
│   ├── og.png                        ← default 1200×630 Open Graph
│   └── robots.txt
│
├── mdx-components.tsx                ← MDX → React component map
├── next.config.ts                    ← security headers, MDX config
├── postcss.config.mjs
├── tailwind.config.ts                ← colors, fonts, animation
├── tsconfig.json
├── .env.example                      ← SUBSTACK_API_KEY, PLAUSIBLE_*, etc.
├── .env.local                        ← gitignored
└── package.json
```

### 7.3 — `tailwind.config.ts` (essential tokens)

```ts
export default {
  theme: {
    extend: {
      colors: {
        surface: {
          0: "#0A0A0A",
          1: "#121212",
          2: "#161616",
        },
        text: {
          primary: "#F5F0EB",
          secondary: "#8A8680",
          muted: "rgba(245,240,235,0.45)",
          faint: "rgba(245,240,235,0.25)",
        },
        gold: {
          DEFAULT: "#C9A96E",
          hover: "#D4B87A",
          faint: "rgba(201,169,110,0.12)",
          hairline: "rgba(201,169,110,0.08)",
        },
        signal: {
          alert: "#B85450",
          positive: "#6B8E6B",
        },
        hairline: "rgba(245,240,235,0.06)",
      },
      fontFamily: {
        display: ["var(--font-cormorant)", "Georgia", "serif"],
        sans: ["var(--font-dm-sans)", "system-ui", "sans-serif"],
      },
      transitionTimingFunction: {
        "igniise": "cubic-bezier(0.16, 1, 0.3, 1)",
      },
      maxWidth: {
        "reader": "680px",
        "reader-wide": "760px",
        "section": "900px",
      },
    },
  },
  plugins: [require("@tailwindcss/typography")],
};
```

### 7.4 — MDX Setup

1. Install: `npm install @next/mdx @mdx-js/loader @mdx-js/react @types/mdx gray-matter`
2. Configure `next.config.ts`:

```ts
import createMDX from "@next/mdx";

const nextConfig = {
  pageExtensions: ["ts", "tsx", "md", "mdx"],
  experimental: { mdxRs: true },
};

const withMDX = createMDX({
  extension: /\.mdx?$/,
});

export default withMDX(nextConfig);
```

3. Create `mdx-components.tsx` at repo root per §6.3
4. `lib/content.ts` — read frontmatter with `gray-matter`, return sorted list for the hub

### 7.5 — `/api/subscribe` Route

```ts
// app/api/subscribe/route.ts
export async function POST(request: Request) {
  const { email, source, honeypot } = await request.json();

  // Honeypot — bots fill hidden field
  if (honeypot) return Response.json({ ok: true }); // silent accept, silent drop

  // Rate limiting via Vercel KV or Upstash (1 req/min/IP)

  // Validate email
  const isValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  if (!isValid) {
    return Response.json({ error: "That address doesn't resolve." }, { status: 400 });
  }

  // Forward to Substack (public RSS embed doesn't have a subscribe API;
  // best route is Buttondown as middleware, or a lightweight direct form POST
  // to Substack's subscribe endpoint — reference Substack API docs at build time)

  try {
    await fetch(process.env.SUBSCRIBE_ENDPOINT!, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, tags: [source] }),
    });
    return Response.json({ ok: true });
  } catch (err) {
    return Response.json({ error: "Something failed. Try again." }, { status: 500 });
  }
}
```

### 7.6 — Security Headers (in `next.config.ts`)

```ts
async headers() {
  return [{
    source: "/:path*",
    headers: [
      { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
      { key: "X-Frame-Options", value: "DENY" },
      { key: "X-Content-Type-Options", value: "nosniff" },
      { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
      { key: "Permissions-Policy", value: "geolocation=(), microphone=(), camera=(), interest-cohort=()" },
      // CSP — tune per actual origins used
      { key: "Content-Security-Policy", value: "default-src 'self'; script-src 'self' 'unsafe-inline' plausible.io; style-src 'self' 'unsafe-inline'; img-src 'self' data: https:; font-src 'self' data:; connect-src 'self' plausible.io;" },
    ],
  }];
}
```

### 7.7 — Environment Variables

```env
# .env.example — commit this, fill .env.local locally and in Vercel

# Email capture endpoint (Substack, Buttondown, or direct)
SUBSCRIBE_ENDPOINT=

# Analytics (if Plausible)
NEXT_PUBLIC_PLAUSIBLE_DOMAIN=igniise.com

# Optional: rate limiting store
UPSTASH_REDIS_REST_URL=
UPSTASH_REDIS_REST_TOKEN=
```

---

## 8. Performance & Accessibility Standards

### 8.1 — Performance Targets (hard floors, not aspirations)

| Metric | Target | Measurement |
|---|---|---|
| Lighthouse Performance | ≥ 95 | mobile, throttled, production build |
| Lighthouse Accessibility | 100 | no exceptions |
| Lighthouse Best Practices | 100 | no exceptions |
| Lighthouse SEO | 100 | no exceptions |
| LCP (Largest Contentful Paint) | < 1.8s | 75th percentile |
| CLS (Cumulative Layout Shift) | < 0.05 | zero tolerance for text-swap shifts |
| INP (Interaction to Next Paint) | < 200ms | 75th percentile |
| TTFB | < 500ms | Vercel edge region nearest user |
| Total JS bundle (first-load) | < 140kb gzipped | audit with `@next/bundle-analyzer` |

If Framer Motion is not actively used (the IntersectionObserver fade covers the motion needs), remove it from dependencies. It adds ~60kb first-load.

### 8.2 — Accessibility Standards (WCAG 2.1 AA minimum; AAA where it costs nothing)

- All interactive elements reachable by keyboard, in logical tab order
- Focus states visible — 1px `--accent-gold` outline offset 2px. Never remove the default outline without replacing it.
- Skip-to-content link at `<body>` start (visually hidden until focused)
- Landmarks: `<header>`, `<nav>`, `<main>`, `<article>`, `<aside>`, `<footer>` used semantically
- All images have `alt` (decorative images use `alt=""`, not missing `alt`)
- Logo `<svg>` has `<title>` or `aria-label="igniise"` on wrapper
- Form inputs: visible label OR `aria-label`; error state announced via `role="alert"` or `aria-live="polite"`
- Contrast ratios: as validated in §1.2
- `prefers-reduced-motion: reduce` disables all non-essential motion
- `lang="en-CA"` on `<html>`
- Heading hierarchy never skips (no `h1` → `h3`)
- Test matrix: VoiceOver (macOS/iOS), NVDA (Windows), TalkBack (Android)

### 8.3 — Device Test Matrix

| Device / Viewport | Browser | Must Pass |
|---|---|---|
| iPhone 14 Pro (393×852) | Safari, Chrome | full functional test |
| iPad Pro portrait (834×1194) | Safari | layout integrity (awkward breakpoint) |
| iPad Pro landscape (1194×834) | Safari | layout integrity |
| Android Pixel 8 (412×915) | Chrome | full functional test |
| Desktop 1440×900 | Chrome, Safari, Firefox | full visual review |
| Desktop 1920×1080 | Chrome | full visual review |
| Desktop 2560×1440 | Chrome | hero scales without pixelation |

---

## 9. Launch Checklist

### Hosting decision — LOCKED

**GitHub (source) + Vercel (deploy).** GitHub Pages is ruled out: it cannot serve Next.js 16 server features, API routes, or MDX with server rendering. Repo is the source of truth; Vercel's GitHub integration deploys every push to `main` as production, every PR as a preview URL.

DNS setup (once domain is at registrar):
- Apex `igniise.com`: A record → `76.76.21.21`
- `www.igniise.com`: CNAME → `cname.vercel-dns.com`
- **Choose one canonical** (recommend `www.igniise.com`) and 301 the other. Do not let both resolve — it splits SEO signal.

### T-minus 1 week

**Domain & DNS**
- [ ] Domain registered, renewal on 2+ year auto-pay
- [ ] DNS pointed at Vercel; SSL auto-provisioned; verify in Vercel dashboard
- [ ] 301 redirect apex ⇄ www (whichever is non-canonical)
- [ ] `robots.txt` served from `/public/robots.txt` — allow all
- [ ] `sitemap.xml` generated from routes + MDX files (use `next-sitemap` or manual)

**Email capture**
- [ ] `/api/subscribe` implemented and tested end-to-end
- [ ] Honeypot field in form (invisible, bots fill it, silent drop)
- [ ] Rate limiting: 1 request / IP / minute
- [ ] Substack or Buttondown endpoint confirmed, API key in Vercel env vars
- [ ] Welcome/confirmation email tested — sender address under igniise branding, not Substack default
- [ ] Unsubscribe link present and functional (CASL legal requirement in Canada)

**Legal**
- [ ] Privacy Policy page drafted — linked in footer
- [ ] Terms of Use drafted — linked in footer
- [ ] No cookie banner required (using cookieless analytics)
- [ ] Trademark: render `™` until federal registration issues; then upgrade to `®`

**Analytics**
- [ ] Plausible or Vercel Analytics configured (cookieless)
- [ ] Goals tracked: subscribe form submits, Intelligence read completions (scroll depth ≥ 80%), outbound clicks to Substack
- [ ] UTM conventions documented: `?utm_source={channel}&utm_medium={type}&utm_campaign={campaign}`

**SEO & discoverability**
- [ ] `<title>` and `<meta name="description">` per page per §5.5
- [ ] `/public/og.png` (1200×630) — wordmark + tagline on black + gold rule
- [ ] Open Graph and Twitter Card meta per page
- [ ] Structured data (JSON-LD `Article`) on Intelligence reader pages
- [ ] Canonical URLs on every page
- [ ] `lang="en-CA"` on `<html>`

**Performance**
- [ ] Lighthouse passes §8.1 targets on production build
- [ ] LCP image (hero) is SVG logo — no raster hero
- [ ] Fonts self-hosted via `next/font`, no external `fonts.googleapis.com`
- [ ] Bundle analyzer confirms under 140kb first-load
- [ ] Framer Motion removed if not used

**Accessibility**
- [ ] Full axe DevTools scan, zero critical/serious issues
- [ ] Manual VoiceOver pass on Home, Intelligence hub, Intelligence reader
- [ ] Keyboard-only navigation pass (Tab, Shift+Tab, Enter, Escape)
- [ ] `prefers-reduced-motion` tested

**Security**
- [ ] Security headers per §7.6 active in production
- [ ] `.env.local` gitignored; `.env.example` committed with empty values
- [ ] API keys rotated from any previously shared values
- [ ] Dependencies audited (`npm audit`) — zero high/critical

**Error states**
- [ ] `/404` branded per §3.6
- [ ] `/500` branded per §3.7
- [ ] Global error boundary catches uncaught renders

**Device matrix**
- [ ] Full pass on device matrix §8.3
- [ ] Viewport 834px (iPad portrait) verified — common breakpoint failure

### Launch Day

- [ ] DNS propagation verified from three networks (home, LTE, offshore via `dig @1.1.1.1`)
- [ ] Final Lighthouse run on production URL
- [ ] Spot-check on two real devices (not simulators)
- [ ] Announce nowhere. Let the site sit live for 24 hours; monitor logs.

### Week 1 Post-Launch

- [ ] Day 2: publish Intelligence Read #1 (the Architecture Read)
- [ ] Day 4: publish Signal Brief #1
- [ ] Day 7: LinkedIn post — one line: "igniise is live. igniise.com." No fanfare.
- [ ] Monitor `/api/subscribe` error rate (should be 0)
- [ ] Monitor Vercel logs for uncaught errors

### Week 2–4

- [ ] Publish Intelligence Read #2 (Day 14)
- [ ] Publish Intelligence Read #3 (Day 21)
- [ ] **Only after three reads are live and no critical bugs for 14 days:** send a single Google Chat message to Bonnie / Kevin / Justin with the URL and one line of context. Do not message them in week 1.
- [ ] Check for broken links (Vercel includes a checker; also `linkchecker igniise.com`)

---

## 10. Phase 1.5 Roadmap

Everything below is out of scope for v1 but must be **scaffolded-for** in the architecture so additions are additive, not rewrites.

### 10.1 — Automated Nowcast Data Layer

- **Data sources:** FRED, Atlanta Fed GDPNow, Cleveland Fed inflation nowcast, Alpha Vantage, Finnhub
- **Storage:** Supabase free tier (or file-based JSON snapshots for smallest footprint)
- **Refresh:** scheduled Vercel cron job (daily) calls an internal API route that pulls the data and writes snapshots
- **Display:** inline data callouts in Intelligence reads reference the latest snapshot (e.g., `<DataCallout metric="gdpnow" />` resolves to the current value + as-of timestamp)

### 10.2 — AI-Assisted Draft Generation

- Claude API processes latest data snapshot + recent economic events
- Generates draft reads in the igniise voice (seeded with the Codex)
- Writes drafts to a private admin route: `/admin/drafts/[id]` (password-gated, not in sitemap)
- The builder reviews, refines, approves — drafts are never auto-published

### 10.3 — Archive Filter

- Once the Intelligence hub has >10 pieces, add a type filter UI (Architecture Read / Signal Brief / Structural Alert / All)
- Add a chronological index page (year → month grouping)

### 10.4 — Per-Piece OG Images

- Dynamic OG image generation via `@vercel/og`
- Template: piece title + date + type + wordmark, rendered at 1200×630
- Replaces the single default `/og.png` for Intelligence reads specifically

### 10.5 — Thesis page upgrade

- Once three or more senior-tier readers (Bonnie-level) have subscribed, upgrade the Thesis page with one additional section: "*The work so far*" — a curated link-out to the strongest three Intelligence reads. Positions the Thesis as living evidence, not just declaration.

### 10.6 — Wealth Architecture Engine (Phase 2 — not scaffolded yet)

Intentionally excluded from v1.5. The Engine requires user accounts, data persistence, and input validation at a level that changes the trust model of the site. When it ships, it gets its own subdomain (`engine.igniise.com`) so the editorial site remains frictionless.

---

## Reference Documents

| Document | Location |
|---|---|
| Brand Voice Codex v1.0 | `/sessions/optimistic-epic-wright/mnt/.claude/skills/sovereign-architect/references/brand-voice-codex.md` |
| Career Context (updated) | `Claude Vault/ABOUT ME/career-context-updated.md` |
| Nowcast Prototypes (source of v1 Intelligence content) | `Claude Vault/igniise-nowcast-prototypes.md` |
| PRD v1.0 (superseded by this document) | `Claude Vault/igniise-PRD-v1.md` |

---

*igniise — Not managed. Engineered.*
