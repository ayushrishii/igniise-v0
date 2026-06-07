# igniise — Product Requirements & Build Log

## Problem Statement
Elevate the UX/design + microinteractions for **igniise** — a private intelligence house publishing
editorial and IP at the standard of a Swiss sovereign fund ("Not managed. Engineered."). Add solid
live market-data readings to the home page; deepen language to position igniise as a FactSet-comparable
IP. Follow-on: agentic CMS, market drill-down, housekeeping.

## Personas
- Family-office principals & sovereign-scale allocators.
- Advisers/operators who read the tape for *structure and regime*, not tips.
- (Internal) the house editor managing live data + publishing IP via the CMS.

## Architecture (platform-native split)
- **Frontend** `/app/frontend` — Next.js 16 / React 19 / Tailwind v4 / MDX. Runs in **production mode**
  (`next start` on :3000). Calls relative `/api/*` (ingress -> :8001); server components fetch
  `http://localhost:8001` internally. IMPORTANT: any FE change needs
  `cd /app/frontend && yarn build && sudo supervisorctl restart frontend` (no hot reload).
- **Backend** `/app/backend` — FastAPI on :8001, modular: `config.py`, `db.py`, `auth.py` (JWT),
  `market.py` (tape + AI read + history), `cms.py` (public Intelligence + admin CRUD + AI draft + seeds),
  `server.py` (app + subscribe). MongoDB (motor). Emergent LLM key -> Claude (claude-sonnet-4-6).

## Implemented
### 2026-01 — Reading Room + positioning (iteration 1)
- Live cross-asset tape (11 instruments via Yahoo, no key) with sparklines, ticker, breadth, 30s poll,
  tick-flash; AI "The Reading" (Claude, daily-cached, SSR'd). Reference Layer (FactSet-comparable band).
  Deepened hero/thesis copy. Newsletter capture -> Mongo. Backend 10/10.
### 2026-01 — Agentic CMS + drill-down + housekeeping (iteration 2)
- **JWT admin auth** (bcrypt, idempotent seed, 12h token, brute-force lockout). Admin: ayush@igniise.com.
- **CMS console** `/admin` (clean chrome, no marketing nav/Lenis): The Tape (add/edit/delete/reorder/
  enable instruments — feeds the live Reading Room) + Intelligence (create/edit/publish/delete with
  **Claude AI drafting**).
- **Public Intelligence migrated to DB** (MongoDB) — `/intelligence` + `/intelligence/[slug]` now
  DB-driven, markdown rendered via react-markdown. 3 pieces + 11 instruments seeded.
- **Market drill-down** — click any row -> modal with intraday/1M/6M/1Y line chart (hover crosshair) +
  52-week range bar (`GET /api/market/history`).
- **Housekeeping** — dynamic OG image (next/og), sitemap.xml (+ intel slugs), robots.txt (disallow
  /admin), About / Privacy / Terms pages.
- Testing: backend **27/27**, frontend 100% on all critical flows. Close-button unmount verified (1→0).

### 2026-01 — UX elevation Phase 1 (shader + preloader + hero)
- Bespoke OGL WebGL hero field (Liquid Mercury + faint Capital Field) replacing the broken `shaders`
  library — DPR-capped, paused offscreen/hidden, reduced-motion static frame, cursor-reactive.
- "Tape Calibration" preloader (first visit/session, skippable, reduced-motion bypass); custom cursor
  reticle; magnetic CTAs; live hero tape; opacity-only route transitions (`app/template.tsx`, skips /admin).
- Tested 7/7, no regressions (drill-down modal stays `position:fixed` under the transition wrapper).

### 2026-02 — Phase 2 Intelligence components wired into the reader (iteration 4)
- **Embeddable blocks** authored as fenced code in the Markdown body, parsed in
  `MarkdownContent.tsx` (overrides react-markdown `pre`/`code`) and dispatched to React components:
  - ```kpi``` → `KpiCards` (stat row, trend colour, optional sparkline)
  - ```chart``` → `IntelChart` (live SVG area/line/bar from `/api/market/history`, hover crosshair,
    "LIVE" badge; wrapper aspectRatio matched to viewBox so axis labels stay contained)
  - ```callout``` → `Callout` (alert / insight / note)
  - ```table``` → `DataTable` (sortable, heat-map cells, in-cell mini-bars, sticky header)
- **Reading scaffolding** in `IntelligenceReader.tsx` (two-column): AI `KeyTakeaways`
  (cached per content-hash via `/api/intelligence/{slug}/takeaways`), sticky `TableOfContents`
  (scroll-spy, slug ids minted on h2/h3), top `ReadingProgress` meridian, `Methodology` disclosure.
- Backend `enrich_showcase()` now idempotently injects all four blocks into the showcase piece.
- All new blocks/components carry `data-testid`s. Tested: backend 32/32 (+ new `test_igniise_reader.py`
  6/6), frontend 100% across all four blocks + scaffolding in light AND dark themes; chart labels
  contained; plain (block-free) articles unaffected.
- **Phase 2 remaining / next:** Extend the CMS editor (`IntelManager.tsx`) — insert-block toolbar +
  live block preview; ensure the Claude drafter emits the table block too. (Paused here for review.)

### 2026-02 — Visual craft + microinteraction elevation (iteration 5)
A design-led pass elevating motion/craft without touching the backend. Design blueprint in
`/app/design_guidelines.json`. New libs: none (reused framer-motion 12, gsap, lenis, canvas).
- **Particle preloader** (`Preloader.tsx` + new `ParticleField.tsx`): cursor-reactive constellation
  field (120 particles, friction/repel physics, DPR-scaled) with the **logo SVG** resolving out of
  blur (wordmark text removed); AnimatePresence slide-up exit. First-visit-per-session + skippable
  + reduced-motion bypass retained. `Logo.tsx` now exports `LOGO_PATHS` / `LOGO_VIEWBOX`.
- **Drawing cursor** (new `DrawingCursorCanvas.tsx`, mounted by `CustomCursor.tsx`): fixed canvas
  ink trail that follows the pointer with quadratic-bezier smoothing + age-based alpha/width fade
  (360 ms lifespan). z-index 9998, pointer-events:none (never intercepts clicks). pointer:fine +
  reduced-motion gated. Reticle dot/ring preserved.
- **Mouse-following gradient buttons/cards** (`.spotlight-btn` / `.spotlight-card` in globals.css):
  radial glow tracks `--mx/--my` set on pointermove. Applied to Hero CTA, both subscribe submit
  buttons (`SubscribeForm` + `SubscribePageForm`), KPI cards, and the sticky stack cards.
- **Sticky card stack** (new `StickyCardStack.tsx`, used by `IntelligencePreview.tsx`): homepage
  "Living Layer" cards pin via CSS sticky and scale/rotate/dim under GSAP ScrollTrigger scrub as the
  next card slides over (jitter-free). Desktop + non-reduced only; cards are spotlight-cards.
- **Graphs** (`IntelChart.tsx`): line/area/bars converted to `motion.path`/`motion.rect` draw-on
  (pathLength + scaleY) on viewport-enter; loading state now a shimmer skeleton.
- **Count-up + typewriter** (new `intel/CountUp.tsx`, `Typewriter.tsx`): spring count-up for KPI
  values + DataTable numeric cells (parseStat handles $/%/commas); char-stagger typewriter on the
  `/intelligence` H1. Both hydration-safe (reduced-motion resolved in `useEffect`, SSR default).
- **Footer easter egg** (`FooterLogo.tsx`): hovering the footer logo swaps the cursor to a tiny
  ASCII "igniise" (SVG data-URI in `--egg-cursor`), toggling `html.footer-egg` + hiding the reticle.
- Tested (iteration 5): 11/11 review items green after fixes. Fixed: React #418 hydration mismatch
  under prefers-reduced-motion (Typewriter/CountUp), and missing `spotlight-btn` on `/subscribe`.
  Verified 0 pageerrors on /, /intelligence, showcase article, /subscribe under reduced-motion; H1
  visible (opacity 1); drawing canvas never blocks clicks; sticky cards clickable; KPI/table numbers
  settle correctly; admin login regression green.

### 2026-02 — Follow-up refinements (iteration 5b)
- **Full archive as cinematic scroll**: `/intelligence` index now uses `StickyCardStack` for the
  whole feed (not just the homepage preview) — `app/intelligence/page.tsx` swapped the `divide-y`
  `IntelligenceCard` list for `<StickyCardStack pieces={pieces} />`. Verified: 3 distinct cards with
  distinct slugs, click-through navigates correctly, 0 pageerrors.
- **Button hover cleanup**: refined `.spotlight-btn` to a restrained, consistent treatment — softer
  sheen (white 0.16 / accent-secondary 28%), subtle 1px micro-lift + soft navy shadow, all gated to
  `@media (hover: hover)` and `transform`/`box-shadow`/`opacity` only (no jitter, no sticky touch
  hovers). Unified the About-page CTA onto `.spotlight-btn` so every public CTA shares one hover.

### 2026-02 — Phase 2 complete · CMS block editor (iteration 6)
- **Insert-block toolbar** in the Intelligence editor (`admin/IntelManager.tsx`): one-click
  + KPI row / + Chart / + Callout / + Table buttons splice ready-to-render fenced templates at the
  textarea caret (templates match the public `MarkdownContent` parser exactly).
- **Live preview**: Write / Preview toggle renders the current body via `<MarkdownContent>` inside
  the console — KPI count-up, live IntelChart, Callout, and DataTable all render in-editor before
  publish. Verified live: insert all 4 → preview shows kpi/chart/table/callout = true.
- **Drafter emits the table block**: `cms.py` `BLOCKS_GUIDE` now documents the `table` fence (and
  raised the allowance to three blocks). Verified end-to-end — a live Claude draft returned a body
  containing ```chart```, ```callout``` and ```table``` fences.

## Known cosmetic notes (non-blocking, pre-existing)
- Hero WebGL `shaders` library emits TSL uniform names with `__` -> decorative effect degrades to the
  CSS grid/gradient fallback in WebGL2-only browsers. Not a regression.
- Cloudflare beacon blocked by CSP (platform-injected). A couple of legacy font preloads 404 (text
  falls back cleanly).
- Theme: the JS-canvas accents (drawing-cursor ink, preloader particles) still follow OS
  `prefers-color-scheme`, not the explicit toggle. Core CSS-variable surfaces follow the toggle.

### 2026-02 — P1 batch: Contact, Theme toggle, Image upload + Audience CMS (iteration 6b)
- **Contact capture**: `/contact` page + `ContactForm` -> `POST /api/contact` (honeypot, email/length
  validation) persists to Mongo `contacts`. New "Contact" link in Nav + mobile overlay.
- **Light/Dark theme toggle** (`ThemeToggle.tsx`): explicit switch in Nav + mobile overlay, persisted
  to `localStorage('igniise-theme')`, drives `<html data-theme>`. globals.css refactored with
  `@custom-variant dark` + `:root[data-theme="dark"]` tokens and an OS-pref fallback; pre-paint inline
  script in `layout.tsx` + `suppressHydrationWarning` prevents FOUC and React #418.
- **Image upload (object storage)**: new `backend/storage.py` (Emergent object storage via
  `EMERGENT_LLM_KEY`). `POST /api/admin/upload` (admin, image-type + 8MB validated) -> `db.files` ->
  returns `/api/files/<path>`; public `GET /api/files/{path}` serves bytes. Editor cover-image block
  has upload button + preview; `<Image unoptimized>` for `/api/` srcs. 
- **Audience CMS**: new admin "Audience" tab — subscribers table + CSV export, and a contact inbox
  (`GET /api/admin/subscribers`, `GET /api/admin/contacts`).
- Tested (iteration 6): backend 21/21 pytest green; frontend 100% on all 4 features + 4 regressions;
  no hydration errors in either theme; object-storage upload→serve round-trip verified.

### 2026-02 — P1: Personalised daily "Reading" + quick wins (iteration 7)
- **Personalised Reading (`/reading`) — the conversion engine.** Email-gated composer: a principal
  curates an instrument set (grouped chips, max 8) and gets a tailored reading composed of
  (1) a Claude editorial written for that exact instrument mix, (2) the live tape filtered to just
  their instruments, and (3) curated Intelligence pieces matched by keyword relevance. Selection +
  email persist to `subscribers` (`source: "reading"`) — the composer doubles as a conversion surface.
  - Backend new module `reading.py`: `GET /api/reading/instruments` (public universe),
    `POST /api/reading` (email/symbol validation, honeypot, profile upsert, tape filter via
    `market.get_market`, relevance match against published Intelligence, Claude editorial **cached per
    day + sorted instrument-set** in `reading_reads`, fallback editorial on model failure). Mounted in
    `server.py`.
  - Frontend: `app/reading/page.tsx` + `components/reading/{ReadingRoom,InstrumentPicker,PersonalReading}.tsx`
    + `lib/reading.ts`. localStorage(`igniise-reading`) auto-restores + auto-composes for returning
    principals; "Edit selection" round-trips back to the composer preserving state; client-side email
    pre-check; `clean()` strips any stray markdown emphasis from the editorial. "Reading" link added to
    Nav + mobile overlay + sitemap.
- **Quick win — CMS inline JSON validation.** `IntelManager` editor now parses fenced
  kpi/chart/callout/table blocks and shows a per-block badge (`block-validation`) that flips green→red
  on malformed JSON, plus a save-time `block-warning`.
- **Quick win — removed unused `shaders` npm dependency** (Hero uses `ogl`). Leaner bundle.
- **PATCH (partial) instrument update.** New `PATCH /api/admin/instruments/{id}` (`InstrumentPatch`,
  `model_dump(exclude_unset=True)`) sets only the supplied fields, preserves the rest, guards symbol
  uniqueness (409), auth-gated. The CMS Tape enable/disable toggle (`TapeManager`) now sends just
  `{enabled}` via `api.patchInstrument` instead of re-PUTting the whole object. Tested:
  `test_igniise_patch.py` 6/6 + UI toggle verified (single PATCH on the wire).
- **Bug fixed (pre-existing):** mobile `MobileNavOverlay` self-closed on mount (close-on-route-change
  effect fired on mount) — guarded with a `prevPath` ref so the mobile menu (and the new Reading link)
  open correctly.
- Tested (iteration 7): backend **62/62** pytest (incl. new `test_igniise_reading.py` 8/8);
  frontend e2e 12/12 after the mobile-nav fix — composer gating, max-8 cap, live editorial + tape +
  matched pieces, piece navigation, edit-selection round trip, localStorage auto-restore, CMS JSON
  badges, theme/hydration regressions; mobile overlay → Reading link verified.

## Backlog
- **P0 (done · iteration 6):** ~~CMS insert-block toolbar + live preview + drafter table block.~~ ✅
- **P1 (done · iteration 6):** ~~Light/dark theme toggle.~~ ✅  ~~Contact capture form.~~ ✅
  ~~Image upload for Intelligence + CMS subscriber/contact view.~~ ✅
- **P1 (done · iteration 7):** ~~Personalised daily "Reading" per principal's instrument set
  (conversion engine).~~ ✅  ~~Inline JSON validation per block in the editor.~~ ✅
- **Refactor (done · iteration 7):** ~~remove the unused `shaders` npm dependency.~~ ✅
- **P1 (done · iteration 7):** ~~PATCH (partial) instrument update.~~ ✅
- **P1:** Email notification (Resend) when a new contact brief lands — deferred (needs Resend key).
- **P2:** Buttondown key in prod; Lighthouse 90+; prune font preloads.
- **P2:** Event Annotations on IntelChart.

## Code-review hardening (2026-01)
- Admin auth moved from localStorage token → **httpOnly Secure SameSite cookie** (Bearer still
  accepted for API/tests). Verified: localStorage holds no token; session persists across reload.
- JSON-LD output escaped (`<` → `\u003c`) to prevent `</script>` breakout on the article route.
- Test admin password sourced from env; test-isolation fixed (cookieless requests for the 401 gate
  tests); boolean asserts use `==`. Backend suite: 27/27.
- Added error logging to market poll/read catch blocks; stable keys for the Reading paragraphs;
  defensive default for `breadth`.
- Deliberately NOT changed (working code / false positives): `is None` idioms; exhaustive-branch
  "undefined" warnings; large component splits (Hero/HeroShader/SubscribePageForm — delicate GSAP);
  hook-dep suggestions that named a TS *type*, module constants, or local flags as dependencies.

## Code-review triage (2026-02, iteration 7)
- **Applied — stable React keys** where rows can reorder / have a unique id: `DataTable` rows now keyed
  by row content (fixes CountUp animation state mis-tracking on column sort), `AudienceManager`
  subscriber/contact rows keyed by email, `KpiCards`/`KeyTakeaways` composite keys. Verified: showcase
  table re-sorts cleanly, build green.
- **Declined (false positives — would break working code):**
  - "XSS via dangerouslySetInnerHTML" in `layout.tsx` (theme bootstrap `<script>`, hardcoded constant)
    and `[slug]/page.tsx` (JSON-LD, already `<`-escaped). Both are developer-controlled, non-HTML
    script tags with zero user input; DOMPurify would strip them and break theme + SEO. Article body
    already renders via react-markdown.
  - "Missing hook deps" — the named deps are local flags (`alive`), loop counters (`i`,`c`,`coords`),
    module constants (`POLL_MS`), and TS types (`MarketData`,`ApiError`); none are reactive deps.
    Project ESLint (next lint, in build) passes clean.
  - "Undefined `data`" (`server.py` serve_file) — the `except` branch always raises, so `data` is bound.
  - "`is` vs `==`" (`market.py`,`auth.py`) — these are `is None`/`is not None`, the required idiom.
  - "Insecure localStorage" (`lib/reading.ts`) — stores the user's own email + instrument selection
    (not an auth token) to power the user-requested auto-restore; intentional product behaviour.
  - "Empty catch blocks" — all are intentional, comment-documented swallows around browser-API access
    (localStorage/sessionStorage) that throws in private-mode/SSR; logging would spam the console.
  - High-complexity / long-function refactors (Hero, HeroShader, IntelEditor, tests) — risky rewrites
    of delicate GSAP/WebGL and working code; out of scope.
