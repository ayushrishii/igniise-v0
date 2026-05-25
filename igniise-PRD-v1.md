# igniise.com — Product Requirements Document
## Phase 1: Editorial Experience + Nowcast Lens
### Version 1.0 | March 28, 2026

---

## 1. Product Overview

### What igniise.com Is

igniise.com is an editorial-grade web experience that translates real-time economic intelligence into wealth architecture language. It is the brand home for igniise — a sovereign intellectual property platform targeting HNW and sophisticated investors who are drowning in market noise and starving for structural signal.

The site serves as both a brand experience (establishing igniise's credibility and taste) and a living intelligence surface (providing ongoing, AI-synthesized wealth intelligence that no other platform delivers).

### What igniise.com Is NOT

- Not a portfolio tracker or trading platform
- Not a robo-advisor or financial planning tool
- Not a data terminal or dashboard
- Not a content aggregator or news site
- Not a Substack mirror — the same ideas, radically different delivery

### The Two Arms of igniise

| Arm | Platform | Purpose | Relationship |
|---|---|---|---|
| **Editorial IP Engine** | Substack ("The Sovereign Builder") | Long-form essays, arguments, intellectual capital | The thinking |
| **Brand Experience + Intelligence Surface** | igniise.com | Immersive editorial experience + nowcast lens | The gallery |

Substack is where subscribers read the arguments. igniise.com is where someone encounters the brand for the first time and understands they're dealing with a different standard.

---

## 2. Target Audience

### Primary: HNW / Sophisticated Individuals

- Net worth $5M+ (aspirational: $50M+ family office principals)
- Financially literate — they understand markets, they don't need simplification
- Currently underserved: too sophisticated for Wealthsimple, not institutional enough for Bloomberg, tired of advisor-generated noise
- What they want: a curated, architecturally-minded lens on how macro conditions affect their wealth *structure* — not just their portfolio

### Secondary: Senior Financial Professionals

- Investment counsellors, family office advisors, private bankers
- Looking for thinking that elevates their own advisory conversations
- Would share igniise content with their principals as a credibility signal

### Tertiary: Ambitious Next-Gen Builders

- Young professionals in finance building toward HNW advisory roles
- The igniise Substack audience in product form
- Aspire to think at the level the site demonstrates

---

## 3. Competitive Positioning

### The Market Gap

No platform currently combines:
1. Editorial-grade design (joshuas.io-level craft)
2. Real-time economic intelligence (nowcasting translated to wealth context)
3. Direct-to-HNW delivery (not through advisors)
4. Wealth architecture framing (structural thinking, not product recommendations)

### Competitive Landscape Summary

| Competitor | What They Do | What They Miss |
|---|---|---|
| **The Diff / The Generalist** | Brilliant financial editorial | Zero tools, zero interactivity, zero design differentiation |
| **Finimize** | Accessible market news | Mass market. Not HNW. Simplification, not architecture. |
| **Bloomberg Terminal** | Institutional data gold standard | $24K/year. Terminal aesthetic. Not for principals. |
| **Nevis / Wavvest / TIFIN** | AI-powered wealth advisor tools | Advisor-facing only. No direct-to-client experience. |
| **Wealthsimple** | Canadian fintech leader | Mass market positioning. "Accessible," not architectural. |
| **Atlanta Fed GDPNow** | Real-time GDP nowcasting | Central bank tool. No wealth translation. No design. |

### igniise's Position

igniise sits at the intersection that nobody occupies: **editorial craft + real-time intelligence + wealth architecture lens + HNW audience**. The moat is not technology (the data is free, the AI is available). The moat is voice, framework, taste, and the body of work itself.

---

## 4. Phase 1 Feature Specification

### 4.1 — Site Architecture

```
igniise.com/
├── Home (immersive landing experience)
├── Intelligence (The Nowcast Lens)
│   ├── The Architecture Read (weekly flagship)
│   ├── Signal Briefs (2-3x/week)
│   └── Structural Alerts (event-driven)
├── Archive (past intelligence reads)
├── About (brand story, philosophy, Codex-aligned)
├── Subscribe (email capture → Substack bridge)
└── [Phase 2 Teaser] (waitlist for the Wealth Architecture Engine)
```

### 4.2 — Home Page

**Purpose:** First impression. Establish the igniise standard in under 5 seconds.

**Design Reference:** joshuas.io — immersive, full-bleed, editorial-grade. Adapted to finance context with the igniise black/white brand palette.

**Elements:**
- Full-viewport hero with the igniise wordmark (logo assets provided — see brand assets section)
- Tagline: "Not managed. Engineered." — minimal, typographic, no stock imagery
- Scroll-triggered transition into the latest Intelligence read
- Persistent but minimal navigation (wordmark top-left, menu top-right)
- Subtle animation — smooth scroll, parallax depth, typography that breathes. Nothing that feels "tech startup." Everything should feel like entering a private library.
- Email capture (non-intrusive, positioned at natural scroll pause)

**Critical Aesthetic Requirements:**
- Dark mode primary (black background, white/cream typography)
- Typography: serif for headlines (suggestion: Editorial New, Playfair Display, or similar), clean sans-serif for body (Inter, Söhne, or similar)
- No stock photography. No gradients. No "fintech blue."
- Whitespace is sacred. Negative space communicates confidence.
- Mobile-first responsive design (many HNW individuals browse on mobile)

### 4.3 — Intelligence Section (The Nowcast Lens)

**Purpose:** The living layer. This is what makes igniise.com more than a brochure — it's an intelligence surface that updates with the market.

**Content Types:**

#### The Wealth Architecture Read (Weekly)
- 600–900 words
- Published every Friday, updated mid-week if conditions shift materially
- Full macro synthesis translated through the wealth architecture lens
- Structured as narrative, not data dump
- SEE: `igniise-nowcast-prototypes.md` → Prototype 1 for reference

#### The Signal Brief (2–3x/week)
- 200–300 words
- High signal-to-noise distillation
- Designed to be read in 90 seconds
- SEE: `igniise-nowcast-prototypes.md` → Prototype 2 for reference

#### Structural Alert (Event-driven)
- 300–400 words
- Triggered by specific data releases (CPI, jobs, Fed decisions, GDPNow revisions)
- Connects one macro signal to one wealth architecture implication
- SEE: `igniise-nowcast-prototypes.md` → Prototype 3 for reference

**Design for Intelligence Section:**
- Clean reading experience — no sidebar clutter, no ads, no "related articles" noise
- Large, confident typography for headlines
- Inline data callouts (key numbers highlighted within the narrative, not in a separate data box)
- Date/time stamp prominent (signals freshness — this is a *living* intelligence surface)
- Minimal but intentional use of data visualization — only when a chart communicates something the text cannot. No charts for decoration.
- Each read ends with the igniise signature: *"igniise — Not managed. Engineered."*

**Per-article image (added 2026-05-24).** Each intelligence article supports an optional image (`IntelligenceMeta.image = { src: string; alt: string }`) displayed in card listings (home preview + /intelligence index). The card accordion design (see `docs/superpowers/specs/2026-05-24-card-accordion-and-horizon-transition-design.md`) uses the image as both a small thumbnail (collapsed state) and a panel-filling visual (expanded state). The CMS phase must require authors to upload an image and provide alt text for every article. Recommended source: 1600×1200 (4:3) or wider, ≤200KB after optimization.

### 4.4 — Data Integration (Nowcast Engine)

**Purpose:** Power the intelligence reads with real-time economic data.

**Data Sources (Free/Low-Cost):**

| Source | Data | Cost | API |
|---|---|---|---|
| **FRED** (Federal Reserve Economic Data) | GDP, inflation (CPI/PCE), unemployment, yields, money supply | Free | fred.stlouisfed.org/docs/api/ |
| **Atlanta Fed GDPNow** | Real-time GDP nowcast | Free | atlantafed.org (scrape or FRED series) |
| **Cleveland Fed** | Inflation nowcast (CPI/PCE) | Free | clevelandfed.org |
| **Alpha Vantage** | Stock/forex/crypto data, technical indicators | Free (basic) / $249/mo (premium) | alphavantage.co |
| **Finnhub** | Market data + social sentiment | Free (basic) | finnhub.io |

**Implementation:**
- Server-side data fetching (API calls on a schedule — daily or more frequent for key indicators)
- Data stored in simple database (Supabase, PlanetScale, or even JSON files for MVP)
- AI synthesis layer: Claude API processes raw data through the igniise editorial voice to generate draft intelligence reads
- Human editorial review: Ayush reviews and refines AI-generated drafts before publication
- Automated data refresh with manual publish trigger

**Phase 1 MVP Data Set (minimum viable nowcast):**
- GDPNow (growth trajectory)
- CPI / PCE (inflation)
- Fed Funds Rate + 10Y/2Y yields (rates + curve shape)
- S&P 500 + VIX (equity market + volatility)
- Unemployment rate (labor market)
- Bank of Canada policy rate + Canada CPI (Canadian context)
- Gold + DXY (safe haven / currency)

### 4.5 — About Page

**Purpose:** Brand story. Not a bio — a thesis.

**Content Direction:**
- Why igniise exists (the gap in financial intelligence for sophisticated capital owners)
- The philosophy: wealth as architecture, not portfolio management
- Minimal personal biography — embedded credential, never listed
- Link to Substack for long-form editorial
- No headshot unless editorially justified

### 4.6 — Subscribe / Email Capture

**Purpose:** Bridge to Substack. Convert website visitors into newsletter subscribers.

**Implementation:**
- Email capture embedded in the site (not a separate page)
- Integrates with Substack subscriber list (API or webhook)
- Minimal friction: email field + single CTA button
- Copy should be Codex-aligned: "Intelligence, not noise. Subscribe." or similar
- No pop-ups. No exit-intent traps. Sophisticated audiences find these repulsive.

### 4.7 — Phase 2 Teaser (Wealth Architecture Engine)

**Purpose:** Build anticipation for the interactive tool. Capture early interest.

**Implementation:**
- Single section or page that teases the forthcoming Wealth Architecture Engine
- Brief description of what it will do (structural wealth intelligence, personalized to your architecture)
- Waitlist signup (separate from Substack — this is product interest, not newsletter subscription)
- Design: minimal, confident, no mockups of features that don't exist yet

---

## 5. Technical Specification

### 5.1 — Recommended Stack

| Layer | Recommendation | Rationale |
|---|---|---|
| **Framework** | Next.js 14+ (App Router) | SSR for SEO, React ecosystem, excellent DX, Vercel deployment |
| **Styling** | Tailwind CSS + custom animations (Framer Motion or GSAP) | Utility-first CSS for rapid development + animation library for joshuas.io-style interactions |
| **CMS / Content** | MDX files or Sanity.io (headless CMS) | MDX for developer simplicity; Sanity if non-technical content updates needed later |
| **Database** | Supabase (free tier) or JSON/file-based for MVP | Stores economic data snapshots, subscriber emails, waitlist signups |
| **APIs** | FRED API, Alpha Vantage API, Claude API | Powers the nowcast data layer and AI synthesis |
| **Hosting** | Vercel (free tier to start) | Zero-config Next.js deployment, edge functions, analytics |
| **Domain** | igniise.com | Already owned (confirm DNS configuration) |
| **Email** | Substack API or Buttondown (as bridge) | Subscriber management + Substack integration |
| **Analytics** | Vercel Analytics or Plausible (privacy-first) | No Google Analytics — HNW audiences value privacy |

### 5.2 — Budget Allocation ($500 CAD)

| Item | Estimated Cost | Notes |
|---|---|---|
| Domain renewal (igniise.com) | $15-20/year | If not already renewed |
| Vercel hosting | $0 (free tier) | Covers MVP traffic easily |
| Supabase | $0 (free tier) | 500MB storage, 50K API requests/month |
| FRED API | $0 | Free with registration |
| Alpha Vantage API | $0 (free tier) | 25 requests/day — sufficient for daily data refresh |
| Claude API (for AI synthesis) | $50-100/month | Estimated based on weekly content generation |
| Typography license | $0-100 | Google Fonts (free) or licensed typeface |
| Misc (icons, small assets) | $50 | |
| **Total estimated (annual)** | **$300-450 CAD** | Within budget |

### 5.3 — Performance Requirements

- **Lighthouse score:** 90+ on all metrics (Performance, Accessibility, Best Practices, SEO)
- **First Contentful Paint:** <1.5 seconds
- **Time to Interactive:** <3 seconds
- **Core Web Vitals:** All green
- **Mobile responsive:** Breakpoints at 375px (mobile), 768px (tablet), 1024px (desktop), 1440px+ (wide)

### 5.4 — SEO Requirements

- Semantic HTML5 structure
- Open Graph + Twitter Card meta tags for social sharing
- Structured data (JSON-LD) for articles
- Sitemap.xml and robots.txt
- Clean URL structure: igniise.com/intelligence/[slug]
- Page titles and meta descriptions for all routes

---

## 6. Brand Assets

### Logo
- Primary logo: igniise wordmark (white on black)
- Logo files provided (3 variants — see brand assets folder)
- Minimum clear space: 1x height of the wordmark on all sides
- Never stretch, rotate, or recolor

### Color Palette

| Role | Color | Hex | Usage |
|---|---|---|---|
| Primary Background | Black | #000000 | Default background |
| Primary Text | Off-White/Cream | #F5F0EB | Body text, headlines |
| Accent | Warm Gold | #C4A265 | Subtle highlights, links, data callouts |
| Secondary Text | Medium Gray | #8A8A8A | Captions, metadata, secondary info |
| Alert/Signal | Muted Red | #B85450 | Structural alerts, downside signals |
| Positive Signal | Muted Green | #6B8E6B | Upside signals (used sparingly) |

*Note: Colors are suggestions based on the Codex aesthetic — "quiet, elite luxury paired with modern minimalism." Refine during design phase.*

### Typography (Suggestions)

| Role | Font | Fallback |
|---|---|---|
| Headlines | Editorial New or Playfair Display | Georgia, serif |
| Body | Inter or Söhne | -apple-system, sans-serif |
| Data/Mono | JetBrains Mono or IBM Plex Mono | monospace |

### Voice Reference

All copy on the site must follow the igniise Brand Voice Codex:
- **Sovereign** — speak from authority, not permission
- **Precise** — every word earns its place
- **Visceral** — ideas land like a punch, not a memo
- **Architectural** — construct arguments, build systems, engineer clarity

Full Codex available in: `brand-voice-codex.md`

---

## 7. Content Pipeline (Ongoing Operations)

### How Intelligence Reads Get Published

```
1. Data Refresh (automated)
   └── FRED, GDPNow, Alpha Vantage APIs pull latest indicators daily

2. AI Draft Generation (semi-automated)
   └── Claude API processes data through igniise editorial voice
   └── Generates draft reads based on template formats

3. Editorial Review (manual — Ayush)
   └── Review AI draft for voice calibration, insight quality, North Star Test
   └── Refine, sharpen, or rewrite as needed
   └── Approve for publication

4. Publish (one-click)
   └── Push to igniise.com/intelligence
   └── Update archive
   └── (Optional) Generate Substack-format derivative for newsletter

5. Social Derivatives (manual — Ayush)
   └── Extract LinkedIn post from Architecture Read
   └── Extract Threads/X post (aphoristic distillation)
```

### Publication Cadence

| Format | Frequency | Day/Trigger |
|---|---|---|
| The Wealth Architecture Read | Weekly | Friday |
| The Signal Brief | 2-3x/week | Tuesday, Thursday (+ event-driven) |
| Structural Alert | Event-driven | Within hours of material data release |

---

## 8. Phase 2 Roadmap (Post-Traction)

These features are NOT in Phase 1 scope. They are documented here for strategic context.

### The Wealth Architecture Engine (Phase 2)
- Personalized wealth intelligence: user inputs structural parameters about their wealth
- AI-driven architectural assessment that updates with economic conditions
- Not investment advice — structural analysis
- Requires: user accounts, data persistence, more complex backend, higher API costs

### Enhanced Nowcasting (Phase 2)
- Sector-specific nowcasts (not just macro)
- Canadian market specific nowcast (Alberta energy economy, housing, BoC policy)
- Alternative data integration (sentiment, real estate, employment signals)
- Tax-timing intelligence layer

### Community Layer (Phase 3)
- Curated access for verified HNW individuals
- Discussion on structural wealth topics
- Private intelligence reads not available publicly

---

## 9. Success Metrics

### Phase 1 (First 6 months post-launch)

| Metric | Target | Why It Matters |
|---|---|---|
| **Site visitors** | 500 unique/month by month 6 | Brand awareness indicator |
| **Email subscribers** | 100 via igniise.com | Conversion from site to Substack |
| **Waitlist signups** | 50 for Phase 2 engine | Validates product-market interest |
| **Qualitative signal** | 1+ senior finance professional engages | The "Bonnie test" — does the work attract the right people? |
| **Content cadence** | Consistent weekly Architecture Read for 6 months | Proves operational sustainability |
| **Lighthouse score** | 90+ all metrics | Technical quality standard |

### The Real Success Metric

> When someone Googles "Ayush Rishi" or receives a link to igniise.com, the body of work makes them take the person seriously. The value creation is visible.

---

## 10. Development Timeline

| Phase | Timeline | Deliverable |
|---|---|---|
| **Design** | April 1–15 | Wireframes + visual design for all pages |
| **Core Build** | April 15 – June 15 | Home, Intelligence section, About, Subscribe — functional site with static content |
| **Data Integration** | June 15 – July 15 | API connections, automated data refresh, AI synthesis pipeline |
| **Content Pipeline** | July 15 – August 15 | Operational content workflow, first batch of intelligence reads |
| **Polish + Launch Prep** | August 15 – September | Performance optimization, SEO, analytics, final QA |
| **Public Launch** | Post-CFA L1 (September 2026) | igniise.com goes live |

*Note: Timeline assumes developer working part-time (10-15 hours/week). Adjust if capacity changes.*

---

## 11. Reference Documents

| Document | Location | Purpose |
|---|---|---|
| Brand Voice Codex | `brand-voice-codex.md` | Voice, vocabulary, tone, argument architecture |
| Nowcast Prototypes | `igniise-nowcast-prototypes.md` | Sample intelligence reads — the content standard |
| Career Context | `career-context.md` | Ayush's full positioning context |
| Logo Assets | Project knowledge folder | igniise wordmark variants |
| joshuas.io | https://joshuas.io | Aesthetic reference (design, not content) |

---

*igniise — Not managed. Engineered.*
