"""Personalised daily Reading — email-gated, per-principal instrument set (conversion engine).

A principal enters their email and curates an instrument set. We return:
  - the live tape for just those instruments (reuses the cached market poll),
  - a curated list of published Intelligence pieces that match the chosen mix,
  - an AI editorial 'Reading' (Claude) written for that exact instrument set.
The email + selection is persisted to `subscribers` (source: 'reading') so the
composer doubles as a conversion surface. AI editorials are cached per day +
instrument-set so reloads and shared sets do not re-bill the model.
"""
from __future__ import annotations

import hashlib
import re
from datetime import datetime, timezone
from typing import Any

from fastapi import APIRouter, Depends
from pydantic import BaseModel

from config import EMERGENT_LLM_KEY
from db import get_db
from market import SYSTEM_VOICE, get_market, parse_json

router = APIRouter()

EMAIL_RE = re.compile(r"^[^\s@]+@[^\s@]+\.[^\s@]+$")
MIN_SYMBOLS = 1
MAX_SYMBOLS = 8

# Group-level relevance keywords for matching Intelligence pieces.
GROUP_KEYWORDS: dict[str, list[str]] = {
    "Indices": ["equity", "equities", "index", "stock", "market"],
    "Currencies": ["currency", "fx", "dollar", "exchange", "franc", "euro", "sterling"],
    "Commodities": ["commodity", "commodities", "oil", "crude", "gold", "energy", "supply"],
    "Rates": ["rate", "rates", "yield", "fed", "duration", "fixed income", "treasury", "bond"],
    "Digital": ["crypto", "bitcoin", "digital asset", "blockchain"],
}

# Per-symbol synonyms layered on top of the instrument label tokens.
SYMBOL_KEYWORDS: dict[str, list[str]] = {
    "^GSPC": ["s&p", "s&p 500", "us equity", "large-cap"],
    "^IXIC": ["nasdaq", "growth", "tech"],
    "^SSMI": ["smi", "swiss", "switzerland"],
    "^STOXX50E": ["stoxx", "eurozone", "europe"],
    "EURUSD=X": ["eur", "euro", "single currency"],
    "USDCHF=X": ["chf", "swiss franc", "franc"],
    "GBPUSD=X": ["gbp", "sterling", "pound"],
    "GC=F": ["gold", "bullion"],
    "BZ=F": ["brent", "oil", "crude", "strait", "spread"],
    "^TNX": ["10y", "ten-year", "treasury", "yield", "fed", "rate", "duration"],
    "BTC-USD": ["bitcoin", "btc", "crypto"],
}


def _piece_meta(d: dict) -> dict[str, Any]:
    return {
        "slug": d["slug"],
        "type": d.get("type", "architecture-read"),
        "title": d.get("title", ""),
        "excerpt": d.get("excerpt", ""),
        "readTime": d.get("readTime", 4),
    }


def _keywords_for(instruments: list[dict]) -> set[str]:
    kw: set[str] = set()
    for inst in instruments:
        for tok in re.split(r"[^a-z0-9&]+", inst.get("label", "").lower()):
            if len(tok) > 2:
                kw.add(tok)
        kw.update(GROUP_KEYWORDS.get(inst.get("group", ""), []))
        kw.update(SYMBOL_KEYWORDS.get(inst.get("symbol", ""), []))
    return {k for k in kw if len(k) > 2}


async def _match_pieces(db, instruments: list[dict], limit: int = 4) -> list[dict]:
    docs = await db.intelligence.find({"status": "published"}).to_list(500)
    if not docs:
        return []
    keywords = _keywords_for(instruments)
    scored: list[tuple[int, dict]] = []
    for d in docs:
        hay = f"{d.get('title', '')} {d.get('excerpt', '')} {d.get('body', '')}".lower()
        score = sum(hay.count(k) for k in keywords)
        scored.append((score, d))
    scored.sort(key=lambda x: (x[0], x[1].get("publishedAt") or ""), reverse=True)
    matched = [d for s, d in scored if s > 0][:limit]
    if not matched:  # fall back to the most recent published pieces
        docs.sort(key=lambda d: d.get("publishedAt") or "", reverse=True)
        matched = docs[: min(limit, 3)]
    return [_piece_meta(d) for d in matched]


def _tape_lines(tape: list[dict]) -> str:
    return "\n".join(
        f"{r['label']} ({r['group']}): {r['price']} "
        f"({'+' if r['changePct'] >= 0 else ''}{r['changePct']}%)"
        for r in tape
    )


def _fallback_editorial(instruments: list[dict], breadth: str) -> dict[str, Any]:
    labels = ", ".join(i["label"] for i in instruments[:3])
    more = " and the rest of your set" if len(instruments) > 3 else ""
    return {
        "headline": "Your Set, Read for Structure",
        "dek": "We read your instruments for the regime beneath the print, not the next trade.",
        "body": (
            f"Breadth across the tape reads {breadth or 'two-sided'}. Against that backdrop, "
            f"{labels}{more} are best read together — as one position on the same regime, "
            "not as separate lines.\n\nThe number that matters is rarely the print but the "
            "structure it confirms. We hold your selection to that standard."
        ),
        "source": "fallback",
    }


async def _reading_editorial(
    db, instruments: list[dict], tape: list[dict], breadth: str, pieces: list[dict]
) -> dict[str, Any]:
    day = datetime.now(timezone.utc).strftime("%Y-%m-%d")
    sig = day + "|" + ",".join(sorted(i["symbol"] for i in instruments))
    key = hashlib.sha1(sig.encode()).hexdigest()[:16]

    cached = await db.reading_reads.find_one({"key": key})
    if cached:
        return {
            "headline": cached.get("headline", ""),
            "dek": cached.get("dek", ""),
            "body": cached.get("body", ""),
            "source": cached.get("source", "ai"),
        }

    try:
        from emergentintegrations.llm.chat import LlmChat, UserMessage

        chat = LlmChat(
            api_key=EMERGENT_LLM_KEY,
            session_id=f"reading-{key}",
            system_message=SYSTEM_VOICE,
        ).with_model("anthropic", "claude-sonnet-4-6")
        titles = "; ".join(p["title"] for p in pieces[:3]) or "none on file"
        prompt = (
            "A principal has curated the instrument set below and asked for a personalised "
            "'Reading'. Synthesise the live tape into one editorial that reads THIS specific "
            "mix for structure and regime — name the instruments, draw the through-line "
            "between them. You MAY reference one of the related pieces by name if it earns it.\n\n"
            "Return STRICT JSON only, no markdown fences, with exactly these keys:\n"
            '{"headline": "<= 9 words, title case, no period",\n'
            ' "dek": "one sentence standfirst, <= 22 words",\n'
            ' "body": "two short paragraphs separated by \\n\\n; <= 130 words total; '
            'interpret the regime across the chosen instruments, name 1-2 specific readings"}\n\n'
            "Write plain prose only — no markdown, no asterisks, no underscores, no quotation "
            "marks wrapping titles.\n\n"
            f"BREADTH: {breadth}\n"
            f"CHOSEN INSTRUMENTS (live):\n{_tape_lines(tape)}\n\n"
            f"RELATED PIECES ON FILE: {titles}"
        )
        raw = await chat.send_message(UserMessage(text=prompt))
        data = parse_json(raw)
        if not data or not data.get("body"):
            raise ValueError("unparseable model output")
        doc = {
            "key": key,
            "date": day,
            "symbols": sorted(i["symbol"] for i in instruments),
            "headline": str(data.get("headline", "")).strip(),
            "dek": str(data.get("dek", "")).strip(),
            "body": str(data.get("body", "")).strip(),
            "source": "ai",
            "model": "claude-sonnet-4-6",
            "generatedAt": datetime.now(timezone.utc).isoformat(),
        }
        await db.reading_reads.update_one({"key": key}, {"$set": doc}, upsert=True)
        return {"headline": doc["headline"], "dek": doc["dek"], "body": doc["body"], "source": "ai"}
    except Exception:
        return _fallback_editorial(instruments, breadth)


# ── Routes ───────────────────────────────────────────────────────────────────
@router.get("/api/reading/instruments")
async def reading_instruments(db=Depends(get_db)):
    """Public — the selectable instrument universe for the composer."""
    docs = await db.instruments.find({"enabled": True}).sort("order", 1).to_list(200)
    return [
        {
            "symbol": d["symbol"],
            "label": d["label"],
            "group": d.get("group", "Indices"),
            "desc": d.get("desc", ""),
            "fmt": d.get("fmt", "index"),
        }
        for d in docs
    ]


class ReadingIn(BaseModel):
    email: str | None = None
    symbols: list[str] = []
    website: str | None = None  # honeypot


@router.post("/api/reading")
async def compose_reading(payload: ReadingIn, db=Depends(get_db)):
    if payload.website:
        return {"ok": True}

    email = (payload.email or "").strip().lower()
    if not EMAIL_RE.match(email):
        return {"ok": False, "error": "That address doesn't resolve."}

    docs = await db.instruments.find({"enabled": True}).sort("order", 1).to_list(200)
    by_symbol = {d["symbol"]: d for d in docs}
    chosen = [s for s in payload.symbols if s in by_symbol][:MAX_SYMBOLS]
    if len(chosen) < MIN_SYMBOLS:
        return {"ok": False, "error": "Choose at least one instrument to read."}

    instruments = [
        {
            "symbol": by_symbol[s]["symbol"],
            "label": by_symbol[s]["label"],
            "group": by_symbol[s].get("group", "Indices"),
            "desc": by_symbol[s].get("desc", ""),
        }
        for s in chosen
    ]

    # Persist the profile to subscribers (conversion) — idempotent per email.
    now = datetime.now(timezone.utc).isoformat()
    await db.subscribers.update_one(
        {"email": email},
        {
            "$set": {"email": email, "source": "reading", "instruments": chosen, "updatedAt": now},
            "$setOnInsert": {"createdAt": now},
        },
        upsert=True,
    )

    market = await get_market(db)
    by_reading = {r["symbol"]: r for r in market.get("readings", [])}
    tape = [by_reading[s] for s in chosen if s in by_reading]
    breadth = market.get("breadth", "")

    pieces = await _match_pieces(db, instruments)
    editorial = await _reading_editorial(db, instruments, tape, breadth, pieces)

    return {
        "ok": True,
        "profile": {"email": email, "symbols": chosen},
        "breadth": breadth,
        "tape": tape,
        "pieces": pieces,
        "editorial": editorial,
    }
