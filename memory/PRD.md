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
- **Phase 2 next:** institutional Intelligence components (KPI cards, embeddable charts, callouts,
  sticky TOC + progress, AI Key-Takeaways, then heat-map data tables). See `/app/memory/PRD_phase.md`.

## Known cosmetic notes (non-blocking, pre-existing)
- Hero WebGL `shaders` library emits TSL uniform names with `__` -> decorative effect degrades to the
  CSS grid/gradient fallback in WebGL2-only browsers. Not a regression.
- Cloudflare beacon blocked by CSP (platform-injected). A couple of legacy font preloads 404 (text
  falls back cleanly).

## Backlog
- **P1:** Image upload for Intelligence (currently URL field); CMS subscriber list view; PATCH (partial)
  instrument update; richer markdown toolbar/preview in the editor.
- **P1:** Personalised daily "Reading" per principal's instrument set (conversion engine).
- **P2:** Buttondown key in prod; Lighthouse 90+; hero-shader TSL fix / three.js bump; prune font preloads.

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
