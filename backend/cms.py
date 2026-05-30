"""CMS — public Intelligence read API + protected admin (tape + Intelligence + AI drafting)."""
from __future__ import annotations

import re
from datetime import datetime, timezone
from typing import Any

from bson import ObjectId
from bson.errors import InvalidId
from fastapi import APIRouter, Depends, HTTPException, Query
from pydantic import BaseModel

from auth import get_current_admin
from config import EMERGENT_LLM_KEY
from db import get_db
from market import SYSTEM_VOICE, bust_cache, parse_json

router = APIRouter()

INTEL_TYPES = {"architecture-read", "signal-brief", "structural-alert"}


# ── Serializers ──────────────────────────────────────────────────────────────
def _oid(value: str) -> ObjectId:
    try:
        return ObjectId(value)
    except (InvalidId, TypeError):
        raise HTTPException(status_code=400, detail="Bad id")


def _instrument_out(d: dict) -> dict:
    return {
        "id": str(d["_id"]), "symbol": d["symbol"], "label": d["label"], "group": d["group"],
        "desc": d.get("desc", ""), "fmt": d.get("fmt", "index"), "baseline": d.get("baseline", 100.0),
        "enabled": d.get("enabled", True), "order": d.get("order", 0),
    }


def _intel_meta(d: dict) -> dict:
    return {
        "id": str(d["_id"]), "slug": d["slug"], "type": d["type"], "title": d["title"],
        "excerpt": d.get("excerpt", ""), "readTime": d.get("readTime", 4),
        "image": d.get("image"), "status": d.get("status", "draft"),
        "publishedAt": d.get("publishedAt"), "updatedAt": d.get("updatedAt"),
    }


def _intel_full(d: dict) -> dict:
    return {**_intel_meta(d), "body": d.get("body", ""), "author": d.get("author", "igniise")}


def slugify(text: str) -> str:
    s = re.sub(r"[^a-z0-9]+", "-", text.lower()).strip("-")
    return s[:80] or "untitled"


# ── Public Intelligence ──────────────────────────────────────────────────────
@router.get("/api/intelligence")
async def list_intelligence(db=Depends(get_db)):
    docs = await db.intelligence.find({"status": "published"}).to_list(500)
    docs.sort(key=lambda d: d.get("publishedAt") or "", reverse=True)
    return [_intel_meta(d) for d in docs]


@router.get("/api/intelligence/{slug}")
async def get_intelligence(slug: str, db=Depends(get_db)):
    doc = await db.intelligence.find_one({"slug": slug, "status": "published"})
    if not doc:
        raise HTTPException(status_code=404, detail="Not found")
    return _intel_full(doc)


# ── Admin: instruments (the live tape) ───────────────────────────────────────
class InstrumentIn(BaseModel):
    symbol: str
    label: str
    group: str = "Indices"
    desc: str = ""
    fmt: str = "index"
    baseline: float = 100.0
    enabled: bool = True


@router.get("/api/admin/instruments")
async def admin_list_instruments(db=Depends(get_db), _=Depends(get_current_admin)):
    docs = await db.instruments.find().sort("order", 1).to_list(200)
    return [_instrument_out(d) for d in docs]


@router.post("/api/admin/instruments")
async def admin_create_instrument(payload: InstrumentIn, db=Depends(get_db), _=Depends(get_current_admin)):
    if await db.instruments.find_one({"symbol": payload.symbol}):
        raise HTTPException(status_code=409, detail="Symbol already exists")
    last = await db.instruments.find().sort("order", -1).limit(1).to_list(1)
    order = (last[0]["order"] + 1) if last else 0
    doc = {**payload.model_dump(), "order": order, "createdAt": datetime.now(timezone.utc).isoformat()}
    res = await db.instruments.insert_one(doc)
    bust_cache()
    doc["_id"] = res.inserted_id
    return _instrument_out(doc)


@router.put("/api/admin/instruments/{iid}")
async def admin_update_instrument(iid: str, payload: InstrumentIn, db=Depends(get_db), _=Depends(get_current_admin)):
    res = await db.instruments.find_one_and_update(
        {"_id": _oid(iid)}, {"$set": payload.model_dump()}, return_document=True)
    if not res:
        raise HTTPException(status_code=404, detail="Not found")
    bust_cache()
    return _instrument_out(res)


@router.delete("/api/admin/instruments/{iid}")
async def admin_delete_instrument(iid: str, db=Depends(get_db), _=Depends(get_current_admin)):
    res = await db.instruments.delete_one({"_id": _oid(iid)})
    if res.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Not found")
    bust_cache()
    return {"ok": True}


class ReorderIn(BaseModel):
    ids: list[str]


@router.post("/api/admin/instruments/reorder")
async def admin_reorder_instruments(payload: ReorderIn, db=Depends(get_db), _=Depends(get_current_admin)):
    for i, iid in enumerate(payload.ids):
        await db.instruments.update_one({"_id": _oid(iid)}, {"$set": {"order": i}})
    bust_cache()
    return {"ok": True}


# ── Admin: Intelligence ──────────────────────────────────────────────────────
class IntelIn(BaseModel):
    type: str = "architecture-read"
    title: str
    excerpt: str = ""
    body: str = ""
    readTime: int = 4
    image: dict | None = None
    status: str = "draft"
    slug: str | None = None


@router.get("/api/admin/intelligence")
async def admin_list_intel(db=Depends(get_db), _=Depends(get_current_admin)):
    docs = await db.intelligence.find().to_list(500)
    docs.sort(key=lambda d: d.get("updatedAt") or d.get("publishedAt") or "", reverse=True)
    return [_intel_meta(d) for d in docs]


@router.get("/api/admin/intelligence/{iid}")
async def admin_get_intel(iid: str, db=Depends(get_db), _=Depends(get_current_admin)):
    doc = await db.intelligence.find_one({"_id": _oid(iid)})
    if not doc:
        raise HTTPException(status_code=404, detail="Not found")
    return _intel_full(doc)


async def _unique_slug(db, base: str, exclude: ObjectId | None = None) -> str:
    slug, i = base, 2
    while True:
        q: dict[str, Any] = {"slug": slug}
        if exclude:
            q["_id"] = {"$ne": exclude}
        if not await db.intelligence.find_one(q):
            return slug
        slug = f"{base}-{i}"
        i += 1


@router.post("/api/admin/intelligence")
async def admin_create_intel(payload: IntelIn, db=Depends(get_db), _=Depends(get_current_admin)):
    if payload.type not in INTEL_TYPES:
        raise HTTPException(status_code=400, detail="Invalid type")
    now = datetime.now(timezone.utc).isoformat()
    slug = await _unique_slug(db, slugify(payload.slug or payload.title))
    doc = {
        "slug": slug, "type": payload.type, "title": payload.title, "excerpt": payload.excerpt,
        "body": payload.body, "readTime": payload.readTime, "image": payload.image,
        "status": payload.status, "author": "igniise",
        "publishedAt": now if payload.status == "published" else None,
        "updatedAt": now, "createdAt": now,
    }
    res = await db.intelligence.insert_one(doc)
    doc["_id"] = res.inserted_id
    return _intel_full(doc)


@router.put("/api/admin/intelligence/{iid}")
async def admin_update_intel(iid: str, payload: IntelIn, db=Depends(get_db), _=Depends(get_current_admin)):
    oid = _oid(iid)
    existing = await db.intelligence.find_one({"_id": oid})
    if not existing:
        raise HTTPException(status_code=404, detail="Not found")
    now = datetime.now(timezone.utc).isoformat()
    update = {
        "type": payload.type, "title": payload.title, "excerpt": payload.excerpt,
        "body": payload.body, "readTime": payload.readTime, "image": payload.image,
        "status": payload.status, "updatedAt": now,
    }
    if payload.slug and slugify(payload.slug) != existing["slug"]:
        update["slug"] = await _unique_slug(db, slugify(payload.slug), exclude=oid)
    if payload.status == "published" and not existing.get("publishedAt"):
        update["publishedAt"] = now
    res = await db.intelligence.find_one_and_update({"_id": oid}, {"$set": update}, return_document=True)
    return _intel_full(res)


@router.post("/api/admin/intelligence/{iid}/publish")
async def admin_publish_intel(iid: str, db=Depends(get_db), _=Depends(get_current_admin)):
    oid = _oid(iid)
    doc = await db.intelligence.find_one({"_id": oid})
    if not doc:
        raise HTTPException(status_code=404, detail="Not found")
    now = datetime.now(timezone.utc).isoformat()
    new_status = "draft" if doc.get("status") == "published" else "published"
    update: dict[str, Any] = {"status": new_status, "updatedAt": now}
    if new_status == "published" and not doc.get("publishedAt"):
        update["publishedAt"] = now
    res = await db.intelligence.find_one_and_update({"_id": oid}, {"$set": update}, return_document=True)
    return _intel_meta(res)


@router.delete("/api/admin/intelligence/{iid}")
async def admin_delete_intel(iid: str, db=Depends(get_db), _=Depends(get_current_admin)):
    res = await db.intelligence.delete_one({"_id": _oid(iid)})
    if res.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Not found")
    return {"ok": True}


# ── Admin: AI drafting ───────────────────────────────────────────────────────
class DraftIn(BaseModel):
    brief: str
    type: str = "architecture-read"
    title: str | None = None


TYPE_LABEL = {
    "architecture-read": "Architecture Read (a structural deep-read, ~5 min)",
    "signal-brief": "Signal Brief (a tight read on one signal, ~3 min)",
    "structural-alert": "Structural Alert (a warning on a failure mode, ~6 min)",
}


@router.post("/api/admin/intelligence/draft")
async def admin_draft_intel(payload: DraftIn, _=Depends(get_current_admin)):
    if payload.type not in INTEL_TYPES:
        raise HTTPException(status_code=400, detail="Invalid type")
    try:
        from emergentintegrations.llm.chat import LlmChat, UserMessage

        chat = LlmChat(api_key=EMERGENT_LLM_KEY,
                       session_id=f"draft-{datetime.now(timezone.utc).timestamp()}",
                       system_message=SYSTEM_VOICE).with_model("anthropic", "claude-sonnet-4-6")
        prompt = (
            f"Draft a new igniise Intelligence piece of type: {TYPE_LABEL[payload.type]}.\n"
            f"Editorial brief from the principal: {payload.brief}\n"
            + (f"Suggested title: {payload.title}\n" if payload.title else "")
            + "\nReturn STRICT JSON only, no markdown fences, with exactly these keys:\n"
            '{"title": "a sharp editorial title, no period",\n'
            ' "excerpt": "one arresting sentence used as the card excerpt, <= 28 words",\n'
            ' "readTime": <integer minutes 3-7>,\n'
            ' "body": "the article in Markdown. Use ## section headers and at least one > blockquote. '
            'Architectural, sovereign, precise. 350-550 words. No title heading inside the body."}'
        )
        raw = await chat.send_message(UserMessage(text=prompt))
        data = parse_json(raw)
        if not data:
            raise ValueError("unparseable model output")
        return {
            "title": str(data.get("title", payload.title or "")).strip(),
            "excerpt": str(data.get("excerpt", "")).strip(),
            "readTime": int(data.get("readTime", 5) or 5),
            "body": str(data.get("body", "")).strip(),
            "type": payload.type, "model": "claude-sonnet-4-6",
        }
    except HTTPException:
        raise
    except Exception as exc:
        raise HTTPException(status_code=502, detail=f"Draft failed: {str(exc)[:160]}")


# ── Seeds ────────────────────────────────────────────────────────────────────
DEFAULT_INSTRUMENTS = [
    {"symbol": "^GSPC", "label": "S&P 500", "group": "Indices", "desc": "US large-cap", "fmt": "index", "baseline": 7560.0},
    {"symbol": "^IXIC", "label": "Nasdaq Composite", "group": "Indices", "desc": "US growth", "fmt": "index", "baseline": 24500.0},
    {"symbol": "^SSMI", "label": "SMI", "group": "Indices", "desc": "Swiss blue-chip", "fmt": "index", "baseline": 12850.0},
    {"symbol": "^STOXX50E", "label": "Euro Stoxx 50", "group": "Indices", "desc": "Eurozone", "fmt": "index", "baseline": 5600.0},
    {"symbol": "EURUSD=X", "label": "EUR / USD", "group": "Currencies", "desc": "Single currency", "fmt": "fx", "baseline": 1.166},
    {"symbol": "USDCHF=X", "label": "USD / CHF", "group": "Currencies", "desc": "Swiss franc", "fmt": "fx", "baseline": 0.792},
    {"symbol": "GBPUSD=X", "label": "GBP / USD", "group": "Currencies", "desc": "Sterling", "fmt": "fx", "baseline": 1.342},
    {"symbol": "GC=F", "label": "Gold", "group": "Commodities", "desc": "Spot, USD/oz", "fmt": "commodity", "baseline": 4300.0},
    {"symbol": "BZ=F", "label": "Brent Crude", "group": "Commodities", "desc": "USD / bbl", "fmt": "commodity", "baseline": 71.4},
    {"symbol": "^TNX", "label": "US 10Y Yield", "group": "Rates", "desc": "Treasury benchmark", "fmt": "rate", "baseline": 4.05},
    {"symbol": "BTC-USD", "label": "Bitcoin", "group": "Digital", "desc": "BTC / USD", "fmt": "crypto", "baseline": 98000.0},
]


async def seed_instruments(db) -> None:
    if await db.instruments.count_documents({}) > 0:
        return
    now = datetime.now(timezone.utc).isoformat()
    await db.instruments.insert_many([
        {**inst, "enabled": True, "order": i, "createdAt": now}
        for i, inst in enumerate(DEFAULT_INSTRUMENTS)
    ])


SEED_INTELLIGENCE = [
    {
        "slug": "the-architecture-read-strait-spread-structure",
        "type": "architecture-read",
        "title": "The Strait, The Spread, and The Structure You Haven't Stress-Tested",
        "excerpt": "Most of that noise is diagnostic. It tells you the patient has a fever. It does not tell you which organ is failing.",
        "readTime": 5,
        "image": {"src": "/intelligence/strait-spread.jpg", "alt": "Abstract geometric lines suggesting cartographic structure"},
        "publishedAt": "2026-03-28T09:00:00-06:00",
        "body": """Oil at $99. The VIX above 31. The S&P grinding toward levels not seen since August.

Most of that noise is diagnostic. It tells you the patient has a fever. It does not tell you which organ is failing.

## What the spread is actually telling you

When the Strait tightens, the spread widens — not because traders panic, but because the architecture of the trade route is exposed. Every basis point in the spread is a vote on friction. And right now, friction is being priced in at scale.

The question isn't whether you have exposure. You do. The question is whether your structure has been stress-tested against a world where the Strait stays tight for ninety days, not nine.

> Most families built their capital in an era of frictionless logistics. That era ended. The architecture hasn't caught up.

## Three structural positions to examine

### 1. Your commodity-linked equity exposure

If more than 12% of your public equity book has direct commodity-route sensitivity, you are running a concentrated bet on geopolitical stability — whether you know it or not.

### 2. Your liquidity ladder

A 90-day Strait closure is no longer a tail scenario. It is a planning scenario. Your liquidity ladder should reflect that.

### 3. Your private credit positions

Supply-chain disruption hits private credit borrowers before it hits public markets. Check your covenant packages.""",
    },
    {
        "slug": "signal-brief-fed-pivot-architecture",
        "type": "signal-brief",
        "title": "The Fed Pivot Isn't the Signal. The Architecture Around It Is.",
        "excerpt": "Everyone is watching the rate. Nobody is watching what the rate does to the structure holding their wealth together.",
        "readTime": 3,
        "image": {"src": "/intelligence/fed-pivot.jpg", "alt": "Abstract macro data texture in muted blue"},
        "publishedAt": "2026-03-14T09:00:00-06:00",
        "body": """Everyone is watching the rate. Nobody is watching what the rate does to the structure holding their wealth together.

## The signal beneath the signal

A pivot is a directional change. But direction is not destination. The families that will be positioned correctly eighteen months from now are not the ones who called the pivot earliest — they are the ones who understood what a sustained lower-rate environment does to the *relative value* of their existing architecture.

Private equity valuations re-rate. Real asset yields compress. The discount rate on long-duration family liabilities shifts. None of this is catastrophic. All of it is consequential.

> The Fed pivot is a weather event. Your capital architecture is the building. The question is whether the building was designed for this climate.

## What to examine this quarter

Duration exposure in fixed income, illiquidity premiums in private markets, and the carry assumptions embedded in any structured product issued between 2020 and 2023.""",
    },
    {
        "slug": "structural-alert-family-governance-failure-modes",
        "type": "structural-alert",
        "title": "The Four Governance Failure Modes That Destroy Multigenerational Wealth",
        "excerpt": "Wealth doesn't dissipate because markets move against you. It dissipates because the governance structure was never designed to survive a transition.",
        "readTime": 6,
        "image": {"src": "/intelligence/governance.jpg", "alt": "Architectural facade in muted tones suggesting structural rigor"},
        "publishedAt": "2026-02-28T09:00:00-06:00",
        "body": """Wealth doesn't dissipate because markets move against you. It dissipates because the governance structure was never designed to survive a transition.

The research on multigenerational wealth destruction is unambiguous: the mechanism is almost always governance, not markets.

## Failure Mode 1 — The Founder Bottleneck

When decision authority concentrates in a single person, the organization has no redundancy. The founder's death, illness, or cognitive decline becomes an enterprise risk — not a personal one.

The fix is not a succession plan. It is a decision architecture that distributes authority in proportion to accountability, while the founder is still present to design it.

## Failure Mode 2 — The Consensus Trap

Families that require unanimity for major decisions are not practicing good governance. They are manufacturing gridlock and calling it fairness.

Effective family governance structures decisions by category: operational decisions require speed, strategic decisions require deliberation, constitutional decisions require consensus. Conflating all three destroys all three.

## Failure Mode 3 — The Professional Manager Misalignment

External managers are not stewards. They are service providers. Treating them as stewards — giving them governance authority commensurate with operational authority — creates a misalignment that compounds over time.

> The family office manager who controls the information also controls the narrative. Information architecture is governance architecture.

## Failure Mode 4 — The Generational Assumption

Every generation of a family inherits a different world. A governance structure designed for the founding generation's values, risk tolerance, and liquidity needs will fail the second generation — not because it was wrong, but because it was designed for a different operating environment.

Build governance structures with explicit review cycles. Embed the assumption of change into the document itself.""",
    },
]


async def seed_intelligence(db) -> None:
    if await db.intelligence.count_documents({}) > 0:
        return
    now = datetime.now(timezone.utc).isoformat()
    docs = []
    for piece in SEED_INTELLIGENCE:
        docs.append({**piece, "status": "published", "author": "igniise",
                     "updatedAt": piece["publishedAt"], "createdAt": now})
    await db.intelligence.insert_many(docs)
