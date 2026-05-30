"""igniise intelligence backend — entrypoint.

Mounts: auth (JWT admin), market (live tape + AI read + history),
cms (public Intelligence + admin tape/Intelligence/AI drafting), and subscribe.
All routes are under /api so the platform ingress routes them to :8001.
"""
from __future__ import annotations

import re
from contextlib import asynccontextmanager
from datetime import datetime, timezone

import httpx
from fastapi import Depends, FastAPI, HTTPException, Response
from fastapi.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
from pydantic import BaseModel

from config import BUTTONDOWN_API_KEY, DB_NAME, MONGO_URL
from db import get_db
from auth import router as auth_router, seed_admin
from market import router as market_router
from cms import router as cms_router, seed_instruments, seed_intelligence, enrich_showcase
from reading import router as reading_router
from storage import get_object, init_storage


@asynccontextmanager
async def lifespan(app: FastAPI):
    client = AsyncIOMotorClient(MONGO_URL)
    app.state.mongo = client
    app.state.db = client[DB_NAME]
    db = app.state.db

    await db.users.create_index("email", unique=True)
    await db.instruments.create_index("symbol", unique=True)
    await db.intelligence.create_index("slug", unique=True)
    await seed_admin(db)
    await seed_instruments(db)
    await seed_intelligence(db)
    await enrich_showcase(db)
    await init_storage()
    yield
    client.close()


app = FastAPI(title="igniise intelligence", version="2.0", lifespan=lifespan)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_router)
app.include_router(market_router)
app.include_router(cms_router)
app.include_router(reading_router)


@app.get("/api/")
async def root():
    return {"status": "ok", "service": "igniise-intelligence"}


EMAIL_RE = re.compile(r"^[^\s@]+@[^\s@]+\.[^\s@]+$")


class SubscribeIn(BaseModel):
    email: str | None = None
    source: str | None = "site"
    website: str | None = None  # honeypot


@app.post("/api/subscribe")
async def subscribe(payload: SubscribeIn, db=Depends(get_db)):
    if payload.website:
        return {"ok": True}

    email = (payload.email or "").strip().lower()
    if not EMAIL_RE.match(email):
        return {"ok": False, "error": "That address doesn't resolve."}

    await db.subscribers.update_one(
        {"email": email},
        {"$set": {"email": email, "source": payload.source or "site",
                  "updatedAt": datetime.now(timezone.utc).isoformat()},
         "$setOnInsert": {"createdAt": datetime.now(timezone.utc).isoformat()}},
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
            pass

    return {"ok": True}


class ContactIn(BaseModel):
    name: str | None = None
    email: str | None = None
    organisation: str | None = None
    message: str | None = None
    website: str | None = None  # honeypot


@app.post("/api/contact")
async def contact(payload: ContactIn, db=Depends(get_db)):
    if payload.website:
        return {"ok": True}

    name = (payload.name or "").strip()
    email = (payload.email or "").strip().lower()
    message = (payload.message or "").strip()
    if not name or not EMAIL_RE.match(email) or len(message) < 10:
        return {"ok": False, "error": "Add your name, a valid email, and a short message (10+ chars)."}

    await db.contacts.insert_one({
        "name": name[:160],
        "email": email,
        "organisation": (payload.organisation or "").strip()[:160],
        "message": message[:4000],
        "createdAt": datetime.now(timezone.utc).isoformat(),
    })
    return {"ok": True}


@app.get("/api/files/{path:path}")
async def serve_file(path: str, db=Depends(get_db)):
    """Serve a CMS-uploaded image. Public (published cover images); DB gates valid paths."""
    record = await db.files.find_one({"storage_path": path, "is_deleted": False})
    if not record:
        raise HTTPException(status_code=404, detail="Not found")
    try:
        data, content_type = await get_object(path)
    except Exception as exc:
        raise HTTPException(status_code=404, detail="Not found") from exc
    return Response(
        content=data,
        media_type=record.get("content_type") or content_type,
        headers={"Cache-Control": "public, max-age=31536000, immutable"},
    )
