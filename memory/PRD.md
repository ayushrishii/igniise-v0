# igniise — Product Requirements & Build Log

## Problem Statement
Elevate the UX/design + microinteractions for **igniise** — a private intelligence house publishing
editorial and IP at the standard of a Swiss sovereign fund ("Not managed. Engineered."). Add solid
live market-data readings to the home page and deepen the language to position igniise as a
FactSet-comparable IP in its niche.

## User Choices (from intake)
- Market data: curated cross-asset mix (indices, FX, commodities, rates, a touch of digital).
- Source: real data via no-key source with graceful fallback (no key required from user).
- Refine the existing Next.js repo; 10x the refinement/quality/proof-of-work.
- Visual: both light-archival and dark-editorial (adaptive via prefers-color-scheme).
- Also wants: newsletter/contact capture, AI editorial synthesis, and (future) an agentic CMS.

## Personas
- Family-office principals & sovereign-scale allocators.
- Operators/advisers who read the tape for *structure and regime*, not tips.

## Architecture (platform-native split)
- **Frontend** `/app/frontend` — Next.js 16 / React 19 / Tailwind v4 / MDX. Runs in **production mode**
  (`next start` on :3000). Calls relative `/api/*` (ingress -> :8001); server components fetch
  `http://localhost:8001` internally.
- **Backend** `/app/backend` — FastAPI on :8001, all routes under `/api`. MongoDB (motor).
  - `GET /api/market` — live cross-asset tape (Yahoo Finance, no key) + per-symbol deterministic
    fallback (flagged `stale`), 25s in-process cache. 11 instruments grouped Indices/Currencies/
    Commodities/Rates/Digital with price, change, %chg, 52w, sparkline, breadth.
  - `GET /api/market/read[?refresh=1]` — AI "Reading": Claude (claude-sonnet-4-6 via Emergent LLM key,
    emergentintegrations) editorial synthesis of the tape; cached daily in Mongo `market_reads`.
  - `POST /api/subscribe` — newsletter capture -> Mongo `subscribers` (+ optional Buttondown), honeypot.
- IMPORTANT: any frontend change requires `cd /app/frontend && yarn build && sudo supervisorctl restart frontend`.

## Implemented (2026-05-30)
- Relocated Next.js app to `/app/frontend`; stood up FastAPI backend `/app/backend`.
- **Home "Reading Room"**: live market board (color-coded sparklines, tabular prices, hover 52w marker,
  tick-flash on update, 30s polling), marquee ticker tape, live-pulse status, AI "The Reading" card
  (SSR'd, regime chip, headline/dek/body, re-read control with engineered corner ticks).
- **Reference Layer** band — FactSet-comparable positioning (Cross-asset / Continuous / Structure-first
  / Single standard).
- Microinteractions in globals.css: sparkline draw, live pulse, tick flash, shimmer skeleton, ticker,
  reference-cell hover, corner ticks; all reduced-motion safe.
- Deepened copy: hero eyebrow ("A Private Intelligence House · Sovereign-Scale Capital"), thesis block,
  home metadata.
- Newsletter capture moved to FastAPI + Mongo; AI editorial synthesis live (Claude).
- Testing: backend 10/10 pytest pass; frontend 100% (home render, subscribe flow, all routes).

## Known cosmetic notes (non-blocking, pre-existing)
- Hero WebGL `shaders` library emits TSL uniform names with `__` (GLSL-reserved) -> shader effect
  degraded in WebGL2-only browsers; CSS grid/gradient fallback renders the hero fully.
- Cloudflare beacon blocked by CSP (platform-injected) — console-only.
- A couple of legacy `Stack Sans Notch` font preloads 404 — text falls back cleanly.

## Backlog
- **P0 (next):** Agentic CMS layer — admin-authenticated console to manage live-data instruments and
  publish/edit Intelligence IP, with AI-assisted drafting (requires auth integration).
- **P1:** Persist/seed more Intelligence pieces from CMS; per-article hero image upload; market
  detail drill-down (52w range chart, intraday). OG image (`/og.png`), sitemap, robots.
- **P2:** Newsletter provider key (Buttondown) in prod; About page; Privacy/Terms; Lighthouse 90+.
