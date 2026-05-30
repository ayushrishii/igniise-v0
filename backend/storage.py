"""Emergent object storage — init once, async put/get. Used for CMS image uploads."""
from __future__ import annotations

import httpx

from config import EMERGENT_LLM_KEY

STORAGE_URL = "https://integrations.emergentagent.com/objstore/api/v1/storage"
APP_NAME = "igniise"

_storage_key: str | None = None


async def _init() -> str:
    global _storage_key
    if _storage_key:
        return _storage_key
    async with httpx.AsyncClient(timeout=30) as client:
        resp = await client.post(f"{STORAGE_URL}/init", json={"emergent_key": EMERGENT_LLM_KEY})
        resp.raise_for_status()
        _storage_key = resp.json()["storage_key"]
    return _storage_key


async def init_storage() -> str | None:
    """Best-effort warm-up at startup. Never raises."""
    try:
        return await _init()
    except Exception:
        return None


async def put_object(path: str, data: bytes, content_type: str) -> dict:
    """Upload bytes. Re-inits the session key once on a 403."""
    global _storage_key
    key = await _init()
    async with httpx.AsyncClient(timeout=120) as client:
        resp = await client.put(
            f"{STORAGE_URL}/objects/{path}",
            headers={"X-Storage-Key": key, "Content-Type": content_type},
            content=data,
        )
        if resp.status_code == 403:
            _storage_key = None
            key = await _init()
            resp = await client.put(
                f"{STORAGE_URL}/objects/{path}",
                headers={"X-Storage-Key": key, "Content-Type": content_type},
                content=data,
            )
        resp.raise_for_status()
        return resp.json()


async def get_object(path: str) -> tuple[bytes, str]:
    """Download bytes + content-type. Re-inits the session key once on a 403."""
    global _storage_key
    key = await _init()
    async with httpx.AsyncClient(timeout=60) as client:
        resp = await client.get(f"{STORAGE_URL}/objects/{path}", headers={"X-Storage-Key": key})
        if resp.status_code == 403:
            _storage_key = None
            key = await _init()
            resp = await client.get(f"{STORAGE_URL}/objects/{path}", headers={"X-Storage-Key": key})
        resp.raise_for_status()
        return resp.content, resp.headers.get("Content-Type", "application/octet-stream")
