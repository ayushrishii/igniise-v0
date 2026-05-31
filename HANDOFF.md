# igniise — Session Handoff

> **Instructions for Claude:** Read this file at the start of every session. Update it at the end of every session with: what changed, any new decisions, and revised next steps.

---

## What This Project Is

igniise.com is a sovereign wealth editorial platform targeting HNW family offices and sophisticated allocators. It is a brand experience + living intelligence surface — not a product, not a dashboard. The aesthetic benchmark is joshuas.io. The voice is architectural, sovereign, precise.

PRD: `igniise-PRD-v1.md`
Developer spec: `igniise-developer-draft-v2.md`

---

## Current Phase

**End of UX Polish. Core Build ~85% complete.**

### Phase status against PRD (`igniise-PRD-v1.md`)

| Phase | Status |
|---|---|
| Core Build (pages + design system) | ~85% — see gaps below |
| UX Polish (`docs/plans/2026-05-10-ux-polish-implementation.md`) | **Complete** — all 10 tasks done |
| Hero shader animation | **Complete** — HeroShader.tsx with Swirl + grain + Vignette |
| Card accordion + hero→thesis horizon (`docs/superpowers/plans/2026-05-24-…`) | **Complete** — merged to main 2026-05-25 |
| Data Integration (FRED/GDPNow/Alpha Vantage + Claude API synthesis) | Not started |
| Content Pipeline (automated publish workflow) | Not started |
| Launch Prep (perf, SEO, analytics) | Partial |

**PRD target launch:** Post-CFA L1 (September 2026). On track as of May 2026.

---

## What Is Built

### Pages
| Route | Status | Notes |
|---|---|---|
| `/` | Done | Hero + ThesisBlock + IntelligencePreview + SubscribeSection |
| `/intelligence` | Done | Card feed, FadeIn stagger, condensed subscribe section |
| `/intelligence/[slug]` | Done | MDX reader, JSON-LD structured data, static params |
| `/thesis` | Done | Full editorial copy, Ledger prose, GoldRule signature |
| `/subscribe` | Done | Two-column gated form, Buttondown API integration |

### Components (all in `components/`)
- `Hero.tsx` — full-viewport, left-aligned, GSAP entrance sequence + scroll parallax + shader fade (scroll indicator removed 2026-05-25)
- `HeroShader.tsx` — WebGL shader background for hero section (see Shader section below)
- `HorizonDivider.tsx` — scroll-driven hairline that draws across at the hero/thesis boundary; becomes the permanent divider
- `Nav.tsx` — fixed, blur-on-scroll, active link underline, mobile overlay
- `MobileNavOverlay.tsx` — full-screen mobile menu
- `Footer.tsx` — navy background, 4-col grid, parallax reveal via `PageShell.tsx`
- `FooterLogo.tsx` — footer-specific logo treatment
- `PageShell.tsx` — wraps every page; handles parallax footer reveal + smooth scroll registration
- `SmoothScroll.tsx` — Lenis smooth scroll wrapper (client component)
- `ThesisBlock.tsx` — two-column layout, ghost "01" watermark numeral
- `IntelligencePreview.tsx` — surface-1 bg, 4px blue left border, right-anchored "All intelligence →"
- `IntelligenceCard.tsx` — accordion-style: collapsed shows title + rounded thumbnail; on hover/focus/tap the image grows to fill the right column, excerpt + Read → wipe in, card gets a soft blue bg tint. Title padding is fixed so text never reflows.
- `MacroTicker.tsx` — full-width GSAP marquee of 8 macro indicators (GDPNow, Fed Funds, 10Y Yield, 2Y/10Y, CPI YoY, VIX, Gold, DXY). Scroll-velocity drives `timeScale()` for kinetic acceleration. Hover pauses. Direction-colored values (green ↑ / red ↓ / muted →). "Live Signal" fixed label desktop-only. Client component. SSR-safe (all GSAP in useEffect). **Note:** `ssr: false` in `dynamic()` is disallowed in Server Components in Next.js 16 — import directly.
- `Manifesto.tsx` — five numbered principles with ghost numerals (01–05), FadeIn stagger (`delay={i * 0.12}`, `rise={40}`). Server component.
- `SignalTaxonomy.tsx` — three-column grid (Architecture Read / Signal Brief / Structural Alert), cadence + read time + copy per column, hover tint via `hover:bg-[var(--surface-2)]` + padding transition. Server component.
- `IntelligenceReader.tsx` — article layout wrapper
- `SubscribeSection.tsx` — embedded and condensed variants
- `SubscribeForm.tsx` — email input + btn-sweep submit
- `SubscribePageForm.tsx` — full subscribe page form
- `FadeIn.tsx` — clip-path wipe reveal (not opacity fade), ScrollTrigger-driven; optional `rise` prop adds translateY-on-enter
- `GoldRule.tsx`, `SectionContainer.tsx`, `Logo.tsx` — shared primitives

### Backend
- `app/api/subscribe/route.ts` — POST handler, honeypot field, Buttondown integration
- `lib/subscribe.ts` — `subscribeToButtondown()` calls Buttondown v1 API with `BUTTONDOWN_API_KEY`
- `lib/content.ts` — `getAllIntelligenceMeta()`, `getIntelligenceBySlug()`, `formatDate()`, `getTypeLabel()`
- `lib/types.ts` — `IntelligenceMeta`, `IntelligenceType`

### Content
- `content/intelligence/metadata.ts` — source of truth for all article metadata. Schema includes optional `image?: { src; alt }`; all 3 articles populated.
- `public/intelligence/*.jpg` — placeholder Unsplash photos (1600×1200, ~250KB each). Will be replaced via CMS in a future phase.
- 3 published articles (MDX):
  - `the-architecture-read-strait-spread-structure`
  - `signal-brief-fed-pivot-architecture`
  - `structural-alert-family-governance-failure-modes`

---

## Gaps — What Is NOT Built Yet

| Item | Priority | Notes |
|---|---|---|
| `public/og.png` | High | Referenced in home `metadata` but file missing — blocks social sharing |
| `sitemap.xml` | Medium | Not generated — needed for SEO |
| `robots.txt` | Medium | Not present |
| About page (`/about`) | Medium | PRD distinguishes this from `/thesis` — brand story, no headshot, Substack link |
| Phase 2 teaser / waitlist | Low | PRD §4.7 — single section teasing Wealth Architecture Engine, separate waitlist |
| Privacy + Terms pages | Low | Linked from footer, routes return 404 |
| `BUTTONDOWN_API_KEY` in prod | Blocker for subscribe | Must be set as env var in Vercel (or wherever deployed) |
| Data integration layer | Next major phase | FRED, GDPNow, Alpha Vantage APIs + Claude API synthesis pipeline |
| Lighthouse audit | Pre-launch | Target: 90+ all metrics |

---

## Design System

### Fonts (`app/fonts.ts`, `app/globals.css`)
| Token | Font | Use |
|---|---|---|
| `font-display` | Space Grotesk | Headings, nav, CTAs |
| `font-serif` | Ledger | Editorial body, article headings, blockquotes |
| `font-sans` | Stack Sans Notch | Labels, UI, captions |

### Color tokens (light/dark in `app/globals.css`)
| Token | Light | Dark |
|---|---|---|
| `--surface-0` | `#fcfffc` | `#04080f` (blue-tinted near-black, NOT green) |
| `--surface-1` | `#f4f6fb` | `#080e18` |
| `--surface-2` | `#eaecf5` | `#0e1622` |
| `--accent` | `#18206f` (navy) | `#628be4` (blue) — navy too dark on dark bg |
| `--accent-secondary` | `#628be4` | `#18206f` |
| `--text-primary` | `#041007` | `#fcfffc` |

Dark mode via `@media (prefers-color-scheme: dark)` — no class toggle.

**Important:** dark surface colors must have blue undertone, NOT green. The hex values above are intentional.

### Custom utilities (`app/globals.css`)
- `max-w-reader` — 680px
- `max-w-reader-wide` — 760px
- `max-w-section` — 900px
- `link-sweep` — animated underline (pseudo `::after`, slides in from left)
- `card-hover` — lift + shadow on hover
- `btn-sweep` — fill-sweep background on hover (uses `::after` + `z-index`)
- `reveal-hidden` — `clip-path: inset(0 0 100% 0)` initial state
- `--ease-igniise` — `cubic-bezier(0.16, 1, 0.3, 1)`

### Logo (`public/logo.svg`)
- All paths use `fill="white"` + `mix-blend-mode: exclusion`
- This handles both light and dark themes automatically — do NOT change fill colors
- Aspect ratio: 692/346

---

## HeroShader Component

`components/HeroShader.tsx` — WebGL shader background for the hero section. Dynamically imported in `Hero.tsx` with `ssr: false`.

### Stack
- `shaders` npm package (`shaders/react` entry point)
- Components used: `Shader`, `Swirl`, `SimplexNoise`, `Vignette`

### Architecture
- **Deferred mount** (3000ms): WebGL canvas doesn't enter the DOM until the GSAP hero entrance animation (~2.8s) completes. Prevents frame budget competition during entrance.
- **Fade-in**: managed via DOM refs (`useLayoutEffect` sets opacity=0 before paint, then rAF triggers opacity=1 with 1.2s ease). NOT via React state to avoid re-render conflicts.
- **Cursor parallax**: smooth lerp in rAF (`LERP_SPEED = 0.05`) drives `translate(dx, dy)` on the canvas wrapper. SHIFT_X=80px, SHIFT_Y=45px. Canvas is oversized by inset `-45px -80px` on all sides so edges never show.
- **Grid highlight**: two CSS grid divs (base always visible, enhanced with cursor proximity reveal via `mask-image` radial gradient). `maskReadyRef` gates cursor highlight until 500ms after shader fades in.
- **Half-resolution rendering**: Shader fills a 50%-sized div that's scaled up 2× via `transform: scale(2); transform-origin: top left`. Reduces GPU fill rate by ~75% (renders ~1.6M physical pixels instead of ~6.3M at DPR=2).
- **Reduced motion**: all animation speeds set to 0 when `prefers-reduced-motion: reduce`.
- **Dark/light**: color palettes in `LIGHT` and `DARK` constants. Dark uses near-black navy (`#020810`) to bright blue (`#78a8f0`). Light uses brand navy (`#18206f`) to airy blue (`#a8ccff`).

### Color palettes
```
LIGHT: swirl_a: #18206f, swirl_b: #a8ccff, grain: #c0d8ff, vignette: #18206f
DARK:  swirl_a: #020810, swirl_b: #78a8f0, grain: #7aaae0, vignette: #020810
```

### Shader layers (in order)
1. `Swirl` — organic flow, `speed=0.45`, `detail=1.2`, `colorSpace="oklch"`
2. `SimplexNoise` (grain) — `scale=26`, `speed=9`, `blendMode="overlay"`, `opacity=0.75` — film grain texture
3. `Vignette` — `intensity=0.4`, `radius=0.85`

### Desktop mask
`radial-gradient(ellipse 78% 105% at 84% 50%, black 5%, transparent 72%)` — reveals shader in the right negative space, fades toward the left where the hero text lives. Two stops only (no intermediate stop — causes ghost ellipse artifact).

---

## Key Technical Decisions

- **Tailwind CSS 4**: `@theme inline` in `globals.css`, no `tailwind.config.ts`. All tokens defined there.
- **GSAP**: all animation. Dynamically imported (`await import("gsap")`) to avoid SSR issues. `ScrollTrigger` registered lazily in components that need it.
- **MDX via `@next/mdx`**: static import map in `app/intelligence/[slug]/page.tsx` — adding a new article requires updating `mdxModules` there AND `content/intelligence/metadata.ts`.
- **Smooth scroll**: Lenis in `SmoothScroll.tsx`, registered in `PageShell.tsx`. Lenis instance is created client-side only.
- **Parallax footer**: achieved in `PageShell.tsx` — footer has `position: sticky; bottom: 0` and main content pushes over it as you scroll.
- **Subscribe**: Buttondown (not Substack directly) via `BUTTONDOWN_API_KEY` env var. Honeypot field (`website`) blocks bots.
- **No `tailwind.config.ts`**: Tailwind v4 breaking change — config is entirely in `globals.css`.
- **Next.js 16**: has breaking changes from training data. Always read `node_modules/next/dist/docs/` before touching Next.js APIs. `params` in page components is now a `Promise` — must be awaited.
- **Commits**: never add "Co-Authored-By" lines.
- **`shaders` library internals**: hardcodes 60fps (`MIN_FRAME_INTERVAL = 1000/60 - 1`), no FPS cap prop. Uses Three.js `setAnimationLoop`. IntersectionObserver pauses to 1fps when off-screen. No external API to throttle render rate — that's why the half-res trick was needed.
- **IntelligenceCard accordion CSS**: initial `grid-template-rows: 0fr` lives in the CSS base layer (not a Tailwind utility class), so the `:hover` / `:focus-within` / `[data-open]` rules in the same layer can override it. A previous version used Tailwind's `grid-rows-[0fr]` and the utility layer always won the cascade — the panel never opened.
- **Next.js Image cache**: dev-mode optimized images live in `.next/dev/cache/images`. If you overwrite a source image (same filename) the cached version still serves — clear that folder if photos appear stale.

---

## File Map (key files only)

```
app/
  globals.css          — CSS vars + @theme inline + microinteraction utilities
  fonts.ts             — Font definitions (Space Grotesk, Ledger, Stack Sans Notch)
  layout.tsx           — Root layout, SmoothScroll wrapper
  page.tsx             — Home page
  thesis/page.tsx      — Thesis page
  intelligence/
    page.tsx           — Intelligence hub
    [slug]/page.tsx    — Article reader (MDX static import map here)
  subscribe/page.tsx   — Subscribe page
  api/subscribe/route.ts — Buttondown POST handler

components/            — All UI components (see full list above)
lib/
  content.ts           — Article metadata helpers
  types.ts             — IntelligenceMeta, IntelligenceType
  subscribe.ts         — Buttondown API call

content/intelligence/
  metadata.ts          — All article metadata (slug, title, type, dates, excerpt, readTime)
  *.mdx                — Article body files

docs/plans/
  2026-05-10-ux-polish-design.md       — Design reference for UX polish phase
  2026-05-10-ux-polish-implementation.md — Implementation plan (complete)
docs/superpowers/
  specs/
    2026-05-23-hero-shader-design.md
    2026-05-24-card-accordion-and-horizon-transition-design.md
  plans/
    2026-05-24-card-accordion-and-horizon-transition.md

igniise-PRD-v1.md      — Full product requirements document
```

---

## Next Steps (in priority order)

1. **OG image** — create `public/og.png` (1200×630) — blocks social sharing previews
2. **`sitemap.xml` + `robots.txt`** — add to `app/` using Next.js metadata file conventions
3. **About page** (`/about`) — brand story page per PRD §4.5; distinguish from `/thesis`
4. **Privacy + Terms stubs** — footer links 404 currently
5. **Phase 2 teaser** — waitlist section per PRD §4.7
6. **Preloader** — **Complete** — merged 2026-05-31. See session log below.
7. **Data integration** — FRED + GDPNow + Alpha Vantage APIs, Claude API synthesis, Supabase storage
8. **Lighthouse audit** — 90+ target before launch

---

## Session Log

### 2026-05-23
- Audited full project state against PRD and UX Polish plan
- Confirmed UX Polish plan (10 tasks) is complete
- Identified Hero.tsx uncommitted change: clip-path masked character slide for Line 2
- Created this HANDOFF.md

### 2026-05-24
- Committed Hero.tsx (clip-path character animation for Line 2)
- Fixed dark mode surface colors — changed from green-tinted (`#041007`, `#0a1410`, `#101a14`) to blue-tinted (`#04080f`, `#080e18`, `#0e1622`)
- Built `components/HeroShader.tsx` from scratch using `shaders` npm library:
  - Swirl + grain SimplexNoise + Vignette layers
  - Cursor parallax via CSS transform (not CursorRipples)
  - Deferred 3s mount to avoid GSAP entrance competition
  - Half-resolution rendering (50% CSS size, scale(2)) to reduce GPU fill rate
  - Grid highlight on cursor proximity (mask-image radial reveal)
  - Full dark/light mode and reduced motion support
- Dynamically imported HeroShader in Hero.tsx with `ssr: false`

### 2026-05-24 (session 2)
- Brainstormed + spec'd intelligence card accordion and hero→thesis horizon transition
- Spec: `docs/superpowers/specs/2026-05-24-card-accordion-and-horizon-transition-design.md`
- Plan: `docs/superpowers/plans/2026-05-24-card-accordion-and-horizon-transition.md`

### 2026-05-25
- Implemented and merged both features via `feat/intelligence-accordion-horizon` (now in main, push 5735857..6e84cba)
- Card accordion shipped with several iterations after the first pass:
  - Bug fix: panel wouldn't open because `grid-template-rows: 0fr` was applied via Tailwind utility class, which beat the base-layer hover rule in the cascade. Moved to a CSS rule in the base layer alongside the open/hover/focus rules.
  - Image animation: replaced the two-image fade (thumb + expanded) with a SINGLE image that grows in width + height, anchored top-right.
  - Title reflow: locked the title-area's `padding-right` to the expanded value so the title text never reflows while the image grows. Cleanest possible animation; collapsed-state has intentional whitespace in the right column.
  - Panel visual identity: soft `accent-secondary` 7% bg tint on hover/expand/focus.
  - Spacing: `py-5` / `py-6 featured` (down from `py-8`/`py-10`) + `px-6` on the card link gives the bg tint breathing room and tightens the divider stack.
  - Collapsed image upsized to 120×120 / 160×160 featured with `border-radius: 6px`. Expanded image is 40%×240 / 44%×280 featured.
  - Real photos: downloaded relevant Unsplash JPEGs to `public/intelligence/*.jpg`; optimized to 1600×1200, ~250KB. Will be CMS-driven later.
- Hero→Thesis horizon transition shipped:
  - `HorizonDivider` component (desktop scrub, touch one-shot via IntersectionObserver, reduced-motion static at full width)
  - Hero content parallaxes up at 0.5× scroll speed; HeroShader fades during second half of hero scroll
  - ThesisBlock lost its `border-t`; the horizon line IS the divider now
  - `FadeIn` gained an optional `rise` prop; ThesisBlock content rises 40px into place
- Scroll indicator removed from hero entirely (the cue felt redundant with the horizon).
- FooterLogo wordmark: removed `hover:opacity-60` (was reading as a fill-color shift).
- Docs: HANDOFF + PRD updated with the CMS per-article-image requirement; memory entry `cms_image_requirement.md` added.

**CMS image requirement** — The future content pipeline phase must support a per-article image upload, populating `IntelligenceMeta.image = { src, alt }`. Authors should be required to provide both `src` and `alt`. Recommended source dimensions: 1600×1200 (4:3) or wider; rendered card crops via `object-fit: cover`.

### 2026-05-30 (custom cursor)
- Shipped v1 custom cursor on branch `feat/custom-cursor` per `docs/superpowers/specs/2026-05-30-custom-cursor-design.md` and `docs/superpowers/plans/2026-05-30-custom-cursor.md`. 7 commits on the branch (acdd5b9 → 5f0954d → 29572da → e56900d, with this handoff commit on top).
- New: `components/Cursor.tsx`. Single hairline ring (24→36px on hover via scale 1.5), `mix-blend-mode: difference`, GSAP `quickTo` smoothing (180ms catch-up, `power3` ease).
- DOM: three nested wrappers (`cursor-root` for position, `cursor-hover-scale` for hover scale, `cursor-click` for click scale, `cursor-ring` for visual) so position / hover scale / click scale never collide in GSAP.
- CTA-only magnetism via `data-magnetic` (40px radius, 35% pull). Tagged: Nav `<Link>`s, `SubscribeForm` + `SubscribePageForm` submit buttons, `IntelligenceCard` `Read →` link.
- Click contract: `gsap.to(clickEl, { scale: 0.85 → 1 })` on pointerdown/up.
- Hover detection: single delegated `pointerover`/`pointerout` on `document`, selector `a, button, [role="button"], [data-interactive], input, textarea, label, select, .intelligence-card`. `relatedTarget` check prevents flicker when moving between nested interactive descendants.
- Fallbacks: component does not mount on `(hover: none)` (touch); reduced-motion disables smoothing (uses `gsap.set` directly), magnetism, and click animations; `visibilitychange` → hidden fades the ring (next pointermove resets it).
- CSS: lives in a new `@layer base` block in `app/globals.css` after the accordion block. `html { cursor: none }` is gated on `@media (hover: hover)`. Reduced-motion override removes transitions on the three scale layers.
- Also pending on main but not in this branch: accordion dampening from earlier in the day (520→720ms in `app/globals.css`), taste-skill install (`.agents/skills/`, `.claude/skills/`, `skills-lock.json` — all gitignored). The accordion dampening was on main's uncommitted working tree at the time the worktree was cut, so it must be re-applied or committed separately.
- v2 frosted-glass inner disc explicitly carved out in §10 of the spec — future experiment.

**Branch ready to merge.** Next step: open `feat/custom-cursor` in a desktop browser (`npm run dev` from the worktree), walk every route in light AND dark theme to verify the cursor reads correctly, then merge to main.

### 2026-05-30 (cursor v1.1 + merge)

**Accordion dampening (separate commit on main, `b95b6e1`)** — scaled all `.intelligence-card` transitions 520ms → 720ms (bg-color, image width/height, panel grid-template-rows). Excerpt clip-path delay 60ms → 100ms. Read-link fade 200ms / 320ms-delay → 240ms / 480ms-delay. Same `--ease-igniise` curve, just more breathing room.

**Taste-skill install** — `npx skills add Leonxlnx/taste-skill` dropped 13 design-taste skills into `.agents/skills/` with symlinks in `.claude/skills/`. All gitignored (added to `.gitignore` in `0142ec0`). Skills: brandkit, industrial-brutalist-ui, gpt-taste, image-to-code, imagegen-frontend-mobile, imagegen-frontend-web, minimalist-ui, full-output-enforcement, redesign-existing-projects, high-end-visual-design, stitch-design-taste, design-taste-frontend, design-taste-frontend-v1. Per-skill security: all low-risk per Gen/Socket/Snyk, v1 unscanned.

**Cursor v1 → v1.1 evolution** — v1.0 shipped per the entry above (hairline ring, `mix-blend-mode: difference`, GSAP `quickTo` at 0.18s `power3`). On browser-testing, user wanted (a) glassmorphism on an inner disc, (b) explicit theme-aware colors (the difference-blend was bugged anyway — see below), (c) more dampening, (d) the OS cursor hidden on first paint.

**What actually shipped (v1.1, merged in `5d1564f`):**

- **Two top-level cursor elements**, NOT one nested tree:
  - `.cursor-root` — position-fixed point, drives the ring stack via GSAP `quickTo(x, y)` (transform)
  - `.cursor-glass` — position-fixed sibling, drives via GSAP `quickTo(left, top)` (NOT transform — see below)
- **Ring** is a 24px hairline with `border: 1px solid color-mix(in srgb, var(--text-primary) 70%, transparent)`. Theme-aware (dark navy in light mode, off-white in dark). No blend modes.
- **Disc** is a 22px frosted lens with `backdrop-filter: blur(8px)`. No tint, no highlights, no inner gradient — pure blur. Centered via margin (`-11px 0 0 -11px`), NOT `transform: translate`, so GSAP can own the transform without conflict.
- **State machine** is fully CSS-driven via `data-hovered` / `data-clicked` attributes on `.cursor-root` and `.cursor-glass`. JS only toggles attributes; no GSAP scale tweens.
  - Idle: ring 24px, disc 22px
  - Hover on interactive: ring scales 2× (48px), disc grows to 36px (via width/height transition)
  - Click on interactive (hover + click): ring shrinks to 1.6× (≈38px) to **hug** the expanded disc
  - Click on empty space: ring contracts to 0.85× (general tactile feedback)
- **Dampening:** position lerp `0.50s` `power2.out` (was 0.18s `power3`); scale + width/height transitions `450ms` `var(--ease-igniise)`.

**Three non-obvious technical landmines hit (and resolved):**

1. **`mix-blend-mode: difference` was broken from the start.** The parent wrappers had `transform: scale(1)` which creates a backdrop root, isolating the difference-blend from the page. The white ring was blending against its own transparent parent (i.e., not at all). Fix: dropped difference entirely, switched to explicit `var(--text-primary)`-based colors.
2. **`backdrop-filter` on a nested disc samples nothing.** Same reason — transformed ancestors create backdrop roots that isolate the disc from the page backdrop. Fix: hoisted `.cursor-glass` to be a top-level sibling of `.cursor-root`, NOT a descendant.
3. **`backdrop-filter` breaks in Chromium browsers (Dia, Arc) when the element is on its own GPU compositor layer.** `transform: translate3d(...)` (which GSAP `quickTo(x, y)` writes) and `will-change: transform` both force compositor promotion. Fix: glass position is driven via `top`/`left` (GSAP `quickTo("left", ...)`) and `will-change` excludes `transform`. Verified in Dia + Safari.

**OS cursor first-paint trick:** `cursor: none` on `html, body, *` is honored, but macOS doesn't repaint the OS cursor until the next pointer event — so the previous cursor lingers visually until the user touches the trackpad. Workaround: declare `cursor: url("<1×1 transparent png>") 0 0, none !important` instead. A URL-based cursor commits on first paint where `none` defers.

**Files touched in v1.1 (vs. spec's original architecture):**
- `components/Cursor.tsx` — restructured: glass is now a sibling, click element removed (CSS-driven state)
- `app/globals.css` — cursor block fully rewritten: theme-aware colors, top-level glass with `backdrop-filter`, data-attribute state machine, transparent-PNG cursor declaration
- `components/Nav.tsx`, `SubscribeForm.tsx`, `SubscribePageForm.tsx`, `IntelligenceCard.tsx` — `data-magnetic` attributes (unchanged from v1.0)

**The `docs/superpowers/specs/2026-05-30-custom-cursor-design.md` spec is now outdated** — it describes v1.0. The actual shipped state is v1.1 per the above. If we revisit this, either update the spec or write a v1.1 spec doc and supersede.

**Worktree:** `/Users/ramneek/Downloads/igniise/.worktrees/feat-custom-cursor` still exists on branch `feat/custom-cursor`. Safe to remove with `git worktree remove .worktrees/feat-custom-cursor` and `git branch -d feat/custom-cursor` once verified nothing's broken on main.

**Known follow-up (separate from cursor work):** `eslint.config.mjs` globally-ignores `.next/**` (root only), but not `**/.next/**` (nested copies inside worktrees). When a worktree has a build cache, `npm run lint` from the repo root surfaces hundreds of errors from `.worktrees/*/.next/**`. Source code lint is clean; this is a config-gap noise issue. Fix: add `**/.next/**` to the `globalIgnores` array.

### 2026-05-31 (homepage expansion)

- Brainstormed, spec'd, planned, and implemented three new home page sections in a single session.
- Spec: `docs/superpowers/specs/2026-05-31-homepage-expansion-design.md`
- Plan: `docs/superpowers/plans/2026-05-31-homepage-expansion.md`
- New page order: Hero → ThesisBlock → **MacroTicker** → IntelligencePreview → **Manifesto** → **SignalTaxonomy** → SubscribeSection

**MacroTicker:** Full-width 64px band, `var(--surface-1)` bg, `var(--surface-2)` borders. 8 hardcoded indicators (Phase 1; real API data in Phase 2). GSAP `xPercent: -50, repeat: -1` marquee, scroll-velocity drives `timeScale()` via lerp (factor 0.08, clamp 0.2–4). Hover pauses the strip; individual item hover shifts label to accent. Green/red/muted direction coloring on value+arrow. Deferred GSAP import inside useEffect (codebase pattern). **Next.js 16 note:** `ssr: false` in `next/dynamic` is disallowed in Server Components — MacroTicker is imported directly; SSR is safe because all `window`/GSAP access is inside useEffect.

**Manifesto:** Five numbered principles with ghost numerals 01–05, FadeIn stagger. Copy lives in component-level `PRINCIPLES` array — edit there to update.

**SignalTaxonomy:** Three-column grid, one per intelligence type. Hover tint via Tailwind arbitrary value `hover:bg-[var(--surface-2)]` + `hover:px-8` padding transition. No client JS.

### 2026-05-31 (preloader)

- Brainstormed, spec'd, planned, and implemented the preloader in a single session.
- Spec: `docs/superpowers/specs/2026-05-31-preloader-design.md`
- Plan: `docs/superpowers/plans/2026-05-31-preloader.md`
- Merged to `main` via worktree `feat/preloader` (c318ae3).

**What shipped:**
- `components/Preloader.tsx` — new client component. Session-gated (first visit only via `igniise_preloader_shown` in sessionStorage). Phase state machine: `checking → animating → done`. Theme resolved in effect (not render). Two-layer inline SVG logo: stroke `<g ref={strokeLayerRef}>` (draw animation via `strokeDashoffset`) + fill `<g clipPath={...}>` (flood via SVG clipRect y-animation). `useId()` for clipPath ID safety.
- GSAP timeline: stroke draw 1.8s `sine.inOut` stagger 0.1 → fill flood 1.2s `expo.out` starts at t=1.5s → hold 0.7s → curtain lift `power3.out` 0.9s.
- **Frosted glass panel**: fully transparent background + `blur(40px) saturate/brightness` — no tint. Light: `brightness(1.04)`, dark: `brightness(0.96)`.
- `data-preloading` on `<html>` hides custom cursor throughout; removed in lift `onComplete` and cleanup.
- `preloader:lifting` custom DOM event dispatched 0.4s into the lift (delayed with `gsap.delayedCall`); Hero listens and fires its entrance timeline on receipt.
- **Hero fixes**: Line 1 starts at `translateY(110%)` inline so it's clipped before timeline fires (no flash). Double-fire bug fixed by hoisting `fallbackId` so `onLifting` clears the 3s safety-valve timer.
- Reduced motion: preloader skipped entirely (session key not set, so runs on next normal visit).

**Known edge:** `backdrop-filter` may not show on the frosted panel during the lift in some Chromium builds (Arc, Dia) — same compositor-promotion issue as cursor disc. Effect is only visible during draw/hold where it works correctly; the lift is fast enough that the degradation is imperceptible.
