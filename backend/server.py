"""igniise — intelligence backend.

Serves the live market tape, the AI-authored market "read", and access requests.
All routes are mounted under /api so the platform ingress routes them to :8001.
"""
from __future__ import annotations

import asyncio
import os
import re
import time
from contextlib import asynccontextmanager
from datetime import datetime, timezone
from typing import Any

import httpx
from dotenv import load_dotenv
from fastapi import FastAPI, Query
from fastapi.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
from pydantic import BaseModel

ROOT = os.path.dirname(__file__)
load_dotenv(os.path.join(ROOT, ".env"))

MONGO_URL = os.environ["MONGO_URL"]
DB_NAME = os.environ["DB_NAME"]
EMERGENT_LLM_KEY = os.environ.get("EMERGENT_LLM_KEY", "")
BUTTONDOWN_API_KEY = os.environ.get("BUTTONDOWN_API_KEY", "")

# ── Instrument universe ──────────────────────────────────────────────────────
# A curated sovereign mix: indices, currencies, commodities, rates, digital.
INSTRUMENTS: list[dict[str, Any]] = [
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
SYMBOL_META = {i["symbol"]: i for i in INSTRUMENTS}
GROUP_ORDER = ["Indices", "Currencies", "Commodities", "Rates", "Digital"]

YF_URL = "https://query1.finance.yahoo.com/v8/finance/chart/{symbol}?range=1d&interval=5m"
YF_HEADERS = {"User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36"}

# In-process cache so we never hammer the upstream and stay snappy.
_market_cache: dict[str, Any] = {"ts": 0.0, "payload": None}
_CACHE_TTL = 25  # seconds


# ── Lifespan / Mongo ─────────────────────────────────────────────────────────
@asynccontextmanager
async def lifespan(app: FastAPI):
    app.state.mongo = AsyncIOMotorClient(MONGO_URL)
    app.state.db = app.state.mongo[DB_NAME]
    yield
    app.state.mongo.close()


app = FastAPI(title="igniise intelligence", version="1.0", lifespan=lifespan)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)


# ── Market tape ──────────────────────────────────────────────────────────────
def _downsample(series: list[float], target: int = 32) -> list[float]:
    pts = [round(v, 4) for v in series if isinstance(v, (int, float))]
    if len(pts) <= target:
        return pts
    step = len(pts) / target
    return [pts[min(int(i * step), len(pts) - 1)] for i in range(target)]


def _fallback_reading(meta: dict[str, Any]) -> dict[str, Any]:
    base = float(meta["baseline"])
    # deterministic small drift so the board is never empty
    drift = ((hash(meta["symbol"]) % 200) - 100) / 10000.0
    price = round(base * (1 + drift), 4)
    prev = base
    change = round(price - prev, 4)
    spark = [round(base * (1 + drift * (k / 24)), 4) for k in range(24)]
    return _reading(meta, price, prev, change, spark, None, None, None, None, "USD", "CLOSED", stale=True)


def _reading(meta, price, prev, change, spark, day_high, day_low, w52_high, w52_low, currency, state, stale=False):
    pct = round((change / prev) * 100, 2) if prev else 0.0
    return {
        "symbol": meta["symbol"],
        "label": meta["label"],
        "group": meta["group"],
        "desc": meta["desc"],
        "fmt": meta["fmt"],
        "price": price,
        "prevClose": prev,
        "change": round(change, 4),
        "changePct": pct,
        "dayHigh": day_high,
        "dayLow": day_low,
        "w52High": w52_high,
        "w52Low": w52_low,
        "currency": currency,
        "marketState": state,
        "spark": spark,
        "stale": stale,
    }


async def _fetch_symbol(client: httpx.AsyncClient, meta: dict[str, Any]) -> dict[str, Any]:
    symbol = meta["symbol"]
    try:
        r = await client.get(YF_URL.format(symbol=symbol), headers=YF_HEADERS, timeout=8.0)
        r.raise_for_status()
        result = r.json()["chart"]["result"][0]
        m = result["meta"]
        price = float(m.get("regularMarketPrice"))
        prev = float(m.get("chartPreviousClose") or m.get("previousClose") or price)
        closes = []
        try:
            closes = result["indicators"]["quote"][0]["close"]
        except (KeyError, IndexError, TypeError):
            closes = []
        spark = _downsample([c for c in closes if c is not None]) or [prev, price]
        return _reading(
            meta, round(price, 4), round(prev, 4), price - prev, spark,
            m.get("regularMarketDayHigh"), m.get("regularMarketDayLow"),
            m.get("fiftyTwoWeekHigh"), m.get("fiftyTwoWeekLow"),
            m.get("currency", "USD"), m.get("marketState", "REGULAR"),
        )
    except Exception:
        return _fallback_reading(meta)


async def _build_market() -> dict[str, Any]:
    async with httpx.AsyncClient() as client:
        readings = await asyncio.gather(*[_fetch_symbol(client, m) for m in INSTRUMENTS])

    live_count = sum(0 if r["stale"] else 1 for r in readings)
    advancers = sum(1 for r in readings if r["changePct"] > 0)
    decliners = sum(1 for r in readings if r["changePct"] < 0)

    groups = []
    for g in GROUP_ORDER:
        rows = [r for r in readings if r["group"] == g]
        if rows:
            groups.append({"name": g, "rows": rows})

    if advancers > decliners + 1:
        breadth = "risk-on"
    elif decliners > advancers + 1:
        breadth = "risk-off"
    else:
        breadth = "two-sided"

    return {
        "asOf": datetime.now(timezone.utc).isoformat(),
        "live": live_count > len(INSTRUMENTS) // 2,
        "coverage": len(INSTRUMENTS),
        "advancers": advancers,
        "decliners": decliners,
        "breadth": breadth,
        "groups": groups,
        "readings": readings,
    }


async def get_market(force: bool = False) -> dict[str, Any]:
    now = time.time()
    if not force and _market_cache["payload"] and now - _market_cache["ts"] < _CACHE_TTL:
        return _market_cache["payload"]
    payload = await _build_market()
    _market_cache.update(ts=now, payload=payload)
    return payload


# ── AI market read ───────────────────────────────────────────────────────────
SYSTEM_VOICE = (
    "You are the lead editorial intelligence of igniise — a private intelligence house "
    "that publishes at the standard of a Swiss sovereign fund. The house creed is "
    "'Not managed. Engineered.' Your readers are family-office principals and sovereign "
    "allocators. You write with architectural precision: structural, unhurried, never "
    "hyped, never giving investment advice. You read the tape for what it reveals about "
    "structure and regime, not for tips. British/Canadian spelling. No emojis, no exclamation marks."
)


def _tape_summary(market: dict[str, Any]) -> str:
    lines = []
    for r in market["readings"]:
        arrow = "+" if r["changePct"] >= 0 else ""
        lines.append(f"{r['label']} ({r['group']}): {r['price']} ({arrow}{r['changePct']}%)")
    return (
        f"Breadth: {market['advancers']} advancing / {market['decliners']} declining ({market['breadth']}).\n"
        + "\n".join(lines)
    )


async def _generate_read(db, market: dict[str, Any], day: str) -> dict[str, Any]:
    summary = _tape_summary(market)
    try:
        from emergentintegrations.llm.chat import LlmChat, UserMessage

        chat = LlmChat(
            api_key=EMERGENT_LLM_KEY,
            session_id=f"market-read-{day}",
            system_message=SYSTEM_VOICE,
        ).with_model("anthropic", "claude-sonnet-4-6")

        prompt = (
            "Below is today's cross-asset tape. Write a short editorial 'Reading' for the "
            "igniise home page.\n\n"
            "Return STRICT JSON only, no markdown fences, with exactly these keys:\n"
            '{"headline": "<= 9 words, title case, no period",\n'
            ' "dek": "one sentence standfirst, <= 22 words",\n'
            ' "body": "two short paragraphs separated by \\n\\n; <= 110 words total; '
            "interpret the regime/structure, name 1-2 specific readings"
            '"}\n\n'
            f"TAPE:\n{summary}"
        )
        raw = await chat.send_message(UserMessage(text=prompt))
        data = _parse_json(raw)
        if not data:
            raise ValueError("unparseable model output")
        doc = {
            "date": day,
            "headline": str(data.get("headline", "")).strip(),
            "dek": str(data.get("dek", "")).strip(),
            "body": str(data.get("body", "")).strip(),
            "model": "claude-sonnet-4-6",
            "source": "ai",
            "breadth": market["breadth"],
            "generatedAt": datetime.now(timezone.utc).isoformat(),
        }
        await db.market_reads.update_one({"date": day}, {"$set": doc}, upsert=True)
        doc.pop("_id", None)
        return doc
    except Exception as exc:  # graceful, uncached fallback
        return {
            "date": day,
            "headline": "Structure Over Signal",
            "dek": "The tape is noise; the architecture beneath it is the position.",
            "body": (
                f"Breadth reads {market['breadth']} — {market['advancers']} advancing against "
                f"{market['decliners']} declining. The number that matters is rarely the print on "
                "the screen but the regime it confirms.\n\n"
                "We read the cross-asset tape for what it reveals about the structures holding "
                "capital together, not for the next trade."
            ),
            "model": "fallback",
            "source": "fallback",
            "breadth": market["breadth"],
            "generatedAt": datetime.now(timezone.utc).isoformat(),
            "note": str(exc)[:200],
        }


def _parse_json(raw: str) -> dict[str, Any] | None:
    import json

    if not raw:
        return None
    text = raw.strip()
    if text.startswith("```"):
        text = re.sub(r"^```[a-zA-Z]*\n?", "", text)
        text = re.sub(r"\n?```$", "", text).strip()
    try:
        return json.loads(text)
    except Exception:
        m = re.search(r"\{.*\}", text, re.DOTALL)
        if m:
            try:
                return json.loads(m.group(0))
            except Exception:
                return None
    return None


# ── Schemas ──────────────────────────────────────────────────────────────────
class SubscribeIn(BaseModel):
    email: str | None = None
    source: str | None = "site"
    website: str | None = None  # honeypot


EMAIL_RE = re.compile(r"^[^\s@]+@[^\s@]+\.[^\s@]+$")


# ── Routes ───────────────────────────────────────────────────────────────────
@app.get("/api/")
async def root():
    return {"status": "ok", "service": "igniise-intelligence"}


@app.get("/api/market")
async def market(force: bool = Query(False)):
    return await get_market(force=force)


@app.get("/api/market/read")
async def market_read(refresh: bool = Query(False)):
    db = app.state.db
    day = datetime.now(timezone.utc).strftime("%Y-%m-%d")
    if not refresh:
        cached = await db.market_reads.find_one({"date": day})
        if cached:
            cached.pop("_id", None)
            return cached
    market_data = await get_market()
    return await _generate_read(db, market_data, day)


@app.post("/api/subscribe")
async def subscribe(payload: SubscribeIn):
    # Honeypot — bots fill "website"; humans leave it blank.
    if payload.website:
        return {"ok": True}

    email = (payload.email or "").strip().lower()
    if not EMAIL_RE.match(email):
        return {"ok": False, "error": "That address doesn't resolve."}

    db = app.state.db
    await db.subscribers.update_one(
        {"email": email},
        {
            "$set": {"email": email, "source": payload.source or "site",
                     "updatedAt": datetime.now(timezone.utc).isoformat()},
            "$setOnInsert": {"createdAt": datetime.now(timezone.utc).isoformat()},
        },
        upsert=True,
    )

    if BUTTONDOWN_API_KEY:
        try:
            async with httpx.AsyncClient() as client:
                await client.post(
                    "https://api.buttondown.email/v1/subscribers",
                    headers={"Authorization": f"Token {BUTTONDOWN_API_KEY}",
                             "Content-Type": "application/json"},
                    json={"email": email, "tags": [payload.source or "site"]},
                    timeout=8.0,
                )
        except Exception:
            pass  # local capture already succeeded

    return {"ok": True}
