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

## Known cosmetic notes (non-blocking, pre-existing)
- Hero WebGL `shaders` library emits TSL uniform names with `__` -> decorative effect degrades to the
  CSS grid/gradient fallback in WebGL2-only browsers. Not a regression.
- Cloudflare beacon blocked by CSP (platform-injected). A couple of legacy font preloads 404 (text
  falls back cleanly).

## Backlog
- **P0 (next):** Extend the CMS editor (`IntelManager.tsx`) — insert-block toolbar (kpi/chart/callout/
  table) + live block preview; add the ```table``` block to the Claude drafter `BLOCKS_GUIDE`.
- **P1:** Explicit light/dark theme toggle (currently driven by `prefers-color-scheme` only — both
  themes render correctly but there is no user-facing switch).
- **P1:** Dedicated Contact capture form (newsletter capture already live -> Mongo).
- **P1:** Image upload for Intelligence (currently URL field); CMS subscriber list view; PATCH (partial)
  instrument update; richer markdown toolbar/preview in the editor.
- **P1:** Personalised daily "Reading" per principal's instrument set (conversion engine).
- **P2:** Buttondown key in prod; Lighthouse 90+; prune font preloads.
- **Refactor:** remove the unused `shaders` npm dependency (replaced by `ogl`).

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
