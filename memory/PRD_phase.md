# igniise — UX Elevation Phases (2026-01)

## Phase 1 — Shader + Preloader + Hero (DONE, tested 7/7)
- Bespoke OGL WebGL field (Liquid Mercury + faint Capital Field) replacing the broken `shaders` lib;
  DPR-capped, paused offscreen/hidden, reduced-motion static frame, cursor-reactive.
- Preloader "Tape Calibration" (first-visit/session, skippable, reduced-motion bypass).
- Custom cursor reticle (fine-pointers; cursor:none + difference blend; inputs keep text caret).
- Magnetic CTAs; live hero tape (SMI/USDCHF/Gold/US10Y); opacity-only route transitions (app/template.tsx, skips /admin).

## Phase 2 — Institutional Intelligence components (NEXT)
- 2a: KPI/stat cards + embeddable <Chart> blocks (from /api/market/history or inline data) + callout/alert blocks.
- 2c: Reading scaffolding — sticky TOC, reading-progress meridian, AI "Key Takeaways", Methodology disclosure.
- 2b: Data/comparison tables (sticky headers, heat-map cells, in-cell mini-bars).
- CMS: extend the editor with insert buttons for these blocks (MDX-style directives) + teach the Claude drafter to emit them.

## Optional polish backlog
- Row→modal shared-element morph (Motion layoutId).
- Data-driven shader pulse on live market updates.
- CSP: whitelist cloudflareinsights if analytics wanted.
