"""Live cross-asset tape, AI 'Reading', and instrument history (drill-down)."""
from __future__ import annotations

import asyncio
import json
import re
import time
from datetime import datetime, timezone
from typing import Any

import httpx
from fastapi import APIRouter, Depends, HTTPException, Query

from config import EMERGENT_LLM_KEY
from db import get_db

router = APIRouter()

YF_CHART = "https://query1.finance.yahoo.com/v8/finance/chart/{symbol}"
YF_HEADERS = {"User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36"}
GROUP_ORDER = ["Indices", "Currencies", "Commodities", "Rates", "Digital"]

_cache: dict[str, Any] = {"ts": 0.0, "payload": None}
_CACHE_TTL = 25

SYSTEM_VOICE = (
    "You are the lead editorial intelligence of igniise — a private intelligence house "
    "that publishes at the standard of a Swiss sovereign fund. The house creed is "
    "'Not managed. Engineered.' Your readers are family-office principals and sovereign "
    "allocators. You write with architectural precision: structural, unhurried, never "
    "hyped, never giving investment advice. You read for structure and regime, not for tips. "
    "British/Canadian spelling. No emojis, no exclamation marks."
)


# ── Helpers ──────────────────────────────────────────────────────────────────
def _downsample(series: list[float], target: int = 32) -> list[float]:
    pts = [round(float(v), 4) for v in series if isinstance(v, (int, float))]
    if len(pts) <= target:
        return pts
    step = len(pts) / target
    return [pts[min(int(i * step), len(pts) - 1)] for i in range(target)]


def _reading(meta, price, prev, change, spark, day_high, day_low, w52_high, w52_low, currency, state, stale=False):
    pct = round((change / prev) * 100, 2) if prev else 0.0
    return {
        "symbol": meta["symbol"], "label": meta["label"], "group": meta["group"],
        "desc": meta.get("desc", ""), "fmt": meta.get("fmt", "index"),
        "price": price, "prevClose": prev, "change": round(change, 4), "changePct": pct,
        "dayHigh": day_high, "dayLow": day_low, "w52High": w52_high, "w52Low": w52_low,
        "currency": currency, "marketState": state, "spark": spark, "stale": stale,
    }


def _fallback_reading(meta) -> dict[str, Any]:
    base = float(meta.get("baseline") or 100.0)
    drift = ((hash(meta["symbol"]) % 200) - 100) / 10000.0
    price = round(base * (1 + drift), 4)
    spark = [round(base * (1 + drift * (k / 24)), 4) for k in range(24)]
    return _reading(meta, price, base, round(price - base, 4), spark,
                    None, None, None, None, "USD", "CLOSED", stale=True)


async def _fetch_symbol(client: httpx.AsyncClient, meta: dict[str, Any]) -> dict[str, Any]:
    try:
        r = await client.get(YF_CHART.format(symbol=meta["symbol"]),
                             params={"range": "1d", "interval": "5m"},
                             headers=YF_HEADERS, timeout=8.0)
        r.raise_for_status()
        result = r.json()["chart"]["result"][0]
        m = result["meta"]
        price = float(m.get("regularMarketPrice"))
        prev = float(m.get("chartPreviousClose") or m.get("previousClose") or price)
        try:
            closes = result["indicators"]["quote"][0]["close"]
        except (KeyError, IndexError, TypeError):
            closes = []
        spark = _downsample([c for c in closes if c is not None]) or [prev, price]
        return _reading(meta, round(price, 4), round(prev, 4), price - prev, spark,
                        m.get("regularMarketDayHigh"), m.get("regularMarketDayLow"),
                        m.get("fiftyTwoWeekHigh"), m.get("fiftyTwoWeekLow"),
                        m.get("currency", "USD"), m.get("marketState", "REGULAR"))
    except Exception:
        return _fallback_reading(meta)


async def _build_market(instruments: list[dict[str, Any]]) -> dict[str, Any]:
    async with httpx.AsyncClient() as client:
        readings = await asyncio.gather(*[_fetch_symbol(client, m) for m in instruments])

    live_count = sum(0 if r["stale"] else 1 for r in readings)
    advancers = sum(1 for r in readings if r["changePct"] > 0)
    decliners = sum(1 for r in readings if r["changePct"] < 0)

    groups = []
    for g in GROUP_ORDER:
        rows = [r for r in readings if r["group"] == g]
        if rows:
            groups.append({"name": g, "rows": rows})
    # any custom groups not in the canonical order
    for g in sorted({r["group"] for r in readings} - set(GROUP_ORDER)):
        groups.append({"name": g, "rows": [r for r in readings if r["group"] == g]})

    if advancers > decliners + 1:
        breadth = "risk-on"
    elif decliners > advancers + 1:
        breadth = "risk-off"
    else:
        breadth = "two-sided"
    assert breadth in {"risk-on", "risk-off", "two-sided"}

    return {
        "asOf": datetime.now(timezone.utc).isoformat(),
        "live": live_count > len(instruments) // 2 if instruments else False,
        "coverage": len(instruments), "advancers": advancers, "decliners": decliners,
        "breadth": breadth, "groups": groups, "readings": readings,
    }


async def get_market(db, force: bool = False) -> dict[str, Any]:
    now = time.time()
    if not force and _cache["payload"] and now - _cache["ts"] < _CACHE_TTL:
        return _cache["payload"]
    docs = await db.instruments.find({"enabled": True}).sort("order", 1).to_list(200)
    instruments = [{
        "symbol": d["symbol"], "label": d["label"], "group": d["group"],
        "desc": d.get("desc", ""), "fmt": d.get("fmt", "index"), "baseline": d.get("baseline", 100.0),
    } for d in docs]
    payload = await _build_market(instruments)
    _cache.update(ts=now, payload=payload)
    return payload


def bust_cache() -> None:
    _cache.update(ts=0.0, payload=None)


# ── AI Reading ───────────────────────────────────────────────────────────────
def _tape_summary(market: dict[str, Any]) -> str:
    lines = [f"{r['label']} ({r['group']}): {r['price']} ({'+' if r['changePct'] >= 0 else ''}{r['changePct']}%)"
             for r in market["readings"]]
    return (f"Breadth: {market['advancers']} advancing / {market['decliners']} declining "
            f"({market['breadth']}).\n" + "\n".join(lines))


def parse_json(raw: str) -> dict[str, Any] | None:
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


async def _generate_read(db, market: dict[str, Any], day: str) -> dict[str, Any]:
    try:
        from emergentintegrations.llm.chat import LlmChat, UserMessage

        chat = LlmChat(api_key=EMERGENT_LLM_KEY, session_id=f"market-read-{day}",
                       system_message=SYSTEM_VOICE).with_model("anthropic", "claude-sonnet-4-6")
        prompt = (
            "Below is today's cross-asset tape. Write a short editorial 'Reading' for the igniise home page.\n\n"
            "Return STRICT JSON only, no markdown fences, with exactly these keys:\n"
            '{"headline": "<= 9 words, title case, no period",\n'
            ' "dek": "one sentence standfirst, <= 22 words",\n'
            ' "body": "two short paragraphs separated by \\n\\n; <= 110 words total; '
            'interpret the regime/structure, name 1-2 specific readings"}\n\n'
            f"TAPE:\n{_tape_summary(market)}"
        )
        raw = await chat.send_message(UserMessage(text=prompt))
        data = parse_json(raw)
        if not data:
            raise ValueError("unparseable model output")
        doc = {
            "date": day, "headline": str(data.get("headline", "")).strip(),
            "dek": str(data.get("dek", "")).strip(), "body": str(data.get("body", "")).strip(),
            "model": "claude-sonnet-4-6", "source": "ai", "breadth": market["breadth"],
            "generatedAt": datetime.now(timezone.utc).isoformat(),
        }
        await db.market_reads.update_one({"date": day}, {"$set": doc}, upsert=True)
        doc.pop("_id", None)
        return doc
    except Exception as exc:
        return {
            "date": day, "headline": "Structure Over Signal",
            "dek": "The tape is noise; the architecture beneath it is the position.",
            "body": (f"Breadth reads {market['breadth']} — {market['advancers']} advancing against "
                     f"{market['decliners']} declining. The number that matters is rarely the print "
                     "but the regime it confirms.\n\nWe read the cross-asset tape for what it reveals "
                     "about the structures holding capital together, not for the next trade."),
            "model": "fallback", "source": "fallback", "breadth": market["breadth"],
            "generatedAt": datetime.now(timezone.utc).isoformat(), "note": str(exc)[:200],
        }


# ── Routes ───────────────────────────────────────────────────────────────────
@router.get("/api/market")
async def market(force: bool = Query(False), db=Depends(get_db)):
    return await get_market(db, force=force)


@router.get("/api/market/read")
async def market_read(refresh: bool = Query(False), db=Depends(get_db)):
    day = datetime.now(timezone.utc).strftime("%Y-%m-%d")
    if not refresh:
        cached = await db.market_reads.find_one({"date": day})
        if cached:
            cached.pop("_id", None)
            return cached
    return await _generate_read(db, await get_market(db), day)


@router.get("/api/market/history")
async def market_history(symbol: str, range: str = "1mo", interval: str = "1d"):
    allowed_range = {"1d", "5d", "1mo", "3mo", "6mo", "1y", "ytd"}
    allowed_interval = {"5m", "15m", "30m", "60m", "1d", "1wk"}
    if range not in allowed_range or interval not in allowed_interval:
        raise HTTPException(status_code=400, detail="Invalid range or interval")
    try:
        async with httpx.AsyncClient() as client:
            r = await client.get(YF_CHART.format(symbol=symbol),
                                 params={"range": range, "interval": interval},
                                 headers=YF_HEADERS, timeout=10.0)
            r.raise_for_status()
            result = r.json()["chart"]["result"][0]
        ts = result.get("timestamp", []) or []
        closes = result["indicators"]["quote"][0]["close"]
        points = [{"t": int(t), "c": round(float(c), 4)}
                  for t, c in zip(ts, closes) if c is not None]
        m = result["meta"]
        return {
            "symbol": symbol, "range": range, "interval": interval,
            "currency": m.get("currency", "USD"),
            "w52High": m.get("fiftyTwoWeekHigh"), "w52Low": m.get("fiftyTwoWeekLow"),
            "price": m.get("regularMarketPrice"), "prevClose": m.get("chartPreviousClose"),
            "points": points,
        }
    except HTTPException:
        raise
    except Exception:
        raise HTTPException(status_code=502, detail="History unavailable")
