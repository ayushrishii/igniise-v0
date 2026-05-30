"""Backend tests for igniise iteration 2 — JWT auth, Tape CMS, Intel CMS, AI draft,
public Intelligence DB migration, market history, housekeeping routes."""
from __future__ import annotations

import os
import time
import uuid

import pytest
import requests

BASE_URL = (os.environ.get("REACT_APP_BACKEND_URL") or "").rstrip("/")
assert BASE_URL, "REACT_APP_BACKEND_URL must be set"

ADMIN_EMAIL = "ayush@igniise.com"
ADMIN_PASSWORD = os.environ.get("ADMIN_PASSWORD", "Sovereign-Engineered-2026")


@pytest.fixture(scope="module")
def client() -> requests.Session:
    s = requests.Session()
    s.headers.update({"Content-Type": "application/json"})
    return s


@pytest.fixture(scope="module")
def token(client) -> str:
    r = client.post(f"{BASE_URL}/api/auth/login",
                    json={"email": ADMIN_EMAIL, "password": ADMIN_PASSWORD}, timeout=20)
    assert r.status_code == 200, f"login failed: {r.status_code} {r.text}"
    data = r.json()
    assert "token" in data and isinstance(data["token"], str)
    assert data["user"]["email"] == ADMIN_EMAIL
    assert data["user"]["role"] == "admin"
    return data["token"]


@pytest.fixture(scope="module")
def auth(token):
    return {"Authorization": f"Bearer {token}", "Content-Type": "application/json"}


# ── AUTH ─────────────────────────────────────────────────────────────────────
class TestAuth:
    def test_login_wrong_password(self, client):
        # use unique IP/ident-isolated email variant to avoid lockout (server keys by ip:email)
        r = client.post(f"{BASE_URL}/api/auth/login",
                        json={"email": ADMIN_EMAIL, "password": "wrong-pass-zzz"}, timeout=20)
        # Could be 401 or 429 if previous tries triggered lockout — both indicate auth gate works
        assert r.status_code in (401, 429), f"expected 401/429, got {r.status_code}"

    def test_me_requires_token(self):
        # cookieless request — must be rejected
        r = requests.get(f"{BASE_URL}/api/auth/me", timeout=15)
        assert r.status_code == 401

    def test_me_with_token(self, client, auth):
        r = client.get(f"{BASE_URL}/api/auth/me", headers=auth, timeout=15)
        assert r.status_code == 200
        data = r.json()
        assert data["email"] == ADMIN_EMAIL
        assert data["role"] == "admin"
        assert "id" in data

    def test_admin_route_without_token(self):
        # cookieless + bearerless request — the admin gate must return 401
        r = requests.get(f"{BASE_URL}/api/admin/instruments", timeout=15)
        assert r.status_code == 401


# ── TAPE CMS ─────────────────────────────────────────────────────────────────
class TestTapeCMS:
    def test_list_instruments_seeded(self, client, auth):
        r = client.get(f"{BASE_URL}/api/admin/instruments", headers=auth, timeout=20)
        assert r.status_code == 200
        items = r.json()
        assert isinstance(items, list)
        assert len(items) >= 11
        symbols = {i["symbol"] for i in items}
        for s in ("^GSPC", "GC=F", "BTC-USD", "EURUSD=X", "^TNX"):
            assert s in symbols
        for it in items:
            assert "id" in it and "symbol" in it and "label" in it
            assert "_id" not in it

    def test_instrument_create_update_toggle_delete(self, client, auth):
        sym = f"TEST_{uuid.uuid4().hex[:6].upper()}"
        # CREATE
        payload = {"symbol": sym, "label": "Test Instrument", "group": "Indices",
                   "desc": "pytest", "fmt": "index", "baseline": 100.0, "enabled": True}
        r = client.post(f"{BASE_URL}/api/admin/instruments", headers=auth,
                        json=payload, timeout=20)
        assert r.status_code == 200, r.text
        created = r.json()
        iid = created["id"]
        assert created["symbol"] == sym
        assert created["enabled"] == True

        # GET list contains it
        r = client.get(f"{BASE_URL}/api/admin/instruments", headers=auth, timeout=20)
        assert any(i["id"] == iid for i in r.json())

        # UPDATE label + toggle enabled false
        upd = {**payload, "label": "Test Updated", "enabled": False}
        r = client.put(f"{BASE_URL}/api/admin/instruments/{iid}", headers=auth,
                       json=upd, timeout=20)
        assert r.status_code == 200
        assert r.json()["label"] == "Test Updated"
        assert r.json()["enabled"] == False

        # disabled instrument should NOT appear in public /api/market
        time.sleep(0.5)
        r = client.get(f"{BASE_URL}/api/market", params={"force": "true"}, timeout=30)
        assert r.status_code == 200
        pub_symbols = {x["symbol"] for x in r.json()["readings"]}
        assert sym not in pub_symbols

        # DELETE
        r = client.delete(f"{BASE_URL}/api/admin/instruments/{iid}", headers=auth, timeout=20)
        assert r.status_code == 200
        # gone
        r = client.delete(f"{BASE_URL}/api/admin/instruments/{iid}", headers=auth, timeout=20)
        assert r.status_code == 404

    def test_instruments_reorder(self, client, auth):
        r = client.get(f"{BASE_URL}/api/admin/instruments", headers=auth, timeout=20)
        items = r.json()
        ids = [i["id"] for i in items]
        if len(ids) < 2:
            pytest.skip("need >= 2 instruments")
        # reverse first two
        reversed_ids = [ids[1], ids[0]] + ids[2:]
        r = client.post(f"{BASE_URL}/api/admin/instruments/reorder", headers=auth,
                        json={"ids": reversed_ids}, timeout=20)
        assert r.status_code == 200 and r.json().get("ok") == True

        r = client.get(f"{BASE_URL}/api/admin/instruments", headers=auth, timeout=20)
        new_items = r.json()
        # first two should now be swapped
        assert new_items[0]["id"] == reversed_ids[0]
        assert new_items[1]["id"] == reversed_ids[1]

        # restore original order
        client.post(f"{BASE_URL}/api/admin/instruments/reorder", headers=auth,
                    json={"ids": ids}, timeout=20)


# ── INTEL CMS ────────────────────────────────────────────────────────────────
class TestIntelCMS:
    def test_admin_list_seeded(self, client, auth):
        r = client.get(f"{BASE_URL}/api/admin/intelligence", headers=auth, timeout=20)
        assert r.status_code == 200
        items = r.json()
        assert isinstance(items, list)
        assert len(items) >= 3
        for it in items:
            assert "_id" not in it
            assert "id" in it and "slug" in it and "title" in it and "status" in it

    def test_intel_create_publish_unpublish_delete(self, client, auth):
        title = f"TEST_{uuid.uuid4().hex[:6]} Architecture"
        body = "## Heading\n\n> blockquote\n\nBody copy for pytest."
        payload = {"type": "architecture-read", "title": title,
                   "excerpt": "pytest excerpt", "body": body, "readTime": 4,
                   "image": None, "status": "draft"}
        r = client.post(f"{BASE_URL}/api/admin/intelligence", headers=auth,
                        json=payload, timeout=20)
        assert r.status_code == 200, r.text
        created = r.json()
        iid = created["id"]
        slug = created["slug"]
        assert created["status"] == "draft"
        assert created["body"] == body

        # DRAFT not visible in public list
        r = client.get(f"{BASE_URL}/api/intelligence", timeout=15)
        assert r.status_code == 200
        assert not any(x["slug"] == slug for x in r.json())

        # DRAFT not fetchable by slug publicly
        r = client.get(f"{BASE_URL}/api/intelligence/{slug}", timeout=15)
        assert r.status_code == 404

        # PUBLISH
        r = client.post(f"{BASE_URL}/api/admin/intelligence/{iid}/publish",
                        headers=auth, timeout=20)
        assert r.status_code == 200
        assert r.json()["status"] == "published"

        # PUBLISHED visible in public list + fetchable
        r = client.get(f"{BASE_URL}/api/intelligence", timeout=15)
        assert any(x["slug"] == slug for x in r.json())

        r = client.get(f"{BASE_URL}/api/intelligence/{slug}", timeout=15)
        assert r.status_code == 200
        full = r.json()
        assert full["title"] == title
        assert "body" in full and full["body"] == body
        assert "_id" not in full

        # UPDATE title via PUT
        upd = {**payload, "title": title + " UPDATED", "status": "published",
               "body": body + "\n\nMore."}
        r = client.put(f"{BASE_URL}/api/admin/intelligence/{iid}",
                       headers=auth, json=upd, timeout=20)
        assert r.status_code == 200
        assert r.json()["title"].endswith("UPDATED")

        # Toggle publish -> draft
        r = client.post(f"{BASE_URL}/api/admin/intelligence/{iid}/publish",
                        headers=auth, timeout=20)
        assert r.json()["status"] == "draft"
        r = client.get(f"{BASE_URL}/api/intelligence/{slug}", timeout=15)
        assert r.status_code == 404

        # DELETE
        r = client.delete(f"{BASE_URL}/api/admin/intelligence/{iid}",
                          headers=auth, timeout=20)
        assert r.status_code == 200
        r = client.delete(f"{BASE_URL}/api/admin/intelligence/{iid}",
                          headers=auth, timeout=20)
        assert r.status_code == 404

    def test_public_seeded_intelligence(self, client):
        r = client.get(f"{BASE_URL}/api/intelligence", timeout=15)
        assert r.status_code == 200
        items = r.json()
        slugs = {x["slug"] for x in items}
        assert "the-architecture-read-strait-spread-structure" in slugs
        # fetch full body of one seeded piece
        r = client.get(
            f"{BASE_URL}/api/intelligence/the-architecture-read-strait-spread-structure",
            timeout=15)
        assert r.status_code == 200
        full = r.json()
        assert full.get("body") and "## " in full["body"]
        assert "_id" not in full


# ── AI DRAFT ─────────────────────────────────────────────────────────────────
class TestAIDraft:
    def test_draft_returns_structured(self, client, auth):
        r = client.post(f"{BASE_URL}/api/admin/intelligence/draft", headers=auth,
                        json={"brief": "Liquidity ladders in a regime where the Fed pivots slowly.",
                              "type": "signal-brief"}, timeout=90)
        if r.status_code == 502:
            pytest.skip(f"LLM unreachable: {r.text[:200]}")
        assert r.status_code == 200, r.text
        data = r.json()
        for k in ("title", "excerpt", "readTime", "body"):
            assert k in data, f"missing {k}"
        assert data["title"]
        assert data["body"]
        assert isinstance(data["readTime"], int)
        assert data.get("model") == "claude-sonnet-4-6"


# ── MARKET history ───────────────────────────────────────────────────────────
class TestMarketHistory:
    def test_history_default(self, client):
        r = client.get(f"{BASE_URL}/api/market/history",
                       params={"symbol": "^GSPC", "range": "1mo", "interval": "1d"},
                       timeout=30)
        assert r.status_code == 200, r.text
        data = r.json()
        assert "points" in data and isinstance(data["points"], list)
        assert len(data["points"]) > 0
        p0 = data["points"][0]
        assert "t" in p0 and "c" in p0
        # 52-week range present
        assert "w52High" in data and "w52Low" in data
        assert data["w52High"] >= data["w52Low"]

    def test_history_other_ranges(self, client):
        for rng, ivl in (("1d", "5m"), ("1y", "1wk")):
            r = client.get(f"{BASE_URL}/api/market/history",
                           params={"symbol": "GC=F", "range": rng, "interval": ivl},
                           timeout=30)
            assert r.status_code == 200, f"{rng}/{ivl}: {r.text[:120]}"
            assert isinstance(r.json().get("points"), list)


# ── HOUSEKEEPING (frontend-served) ───────────────────────────────────────────
class TestHousekeeping:
    def test_robots(self, client):
        r = client.get(f"{BASE_URL}/robots.txt", timeout=15)
        assert r.status_code == 200
        assert "/admin" in r.text.lower()
        assert "disallow" in r.text.lower()

    def test_sitemap(self, client):
        r = client.get(f"{BASE_URL}/sitemap.xml", timeout=15)
        assert r.status_code == 200
        body = r.text
        assert "<urlset" in body or "<sitemapindex" in body
        # at least one intelligence slug from seeds
        assert "the-architecture-read-strait-spread-structure" in body

    def test_opengraph_image(self, client):
        r = client.get(f"{BASE_URL}/opengraph-image", timeout=20, allow_redirects=True)
        assert r.status_code == 200
        assert r.headers.get("content-type", "").startswith("image/")

    def test_static_pages(self, client):
        for path in ("/about", "/privacy", "/terms"):
            r = client.get(f"{BASE_URL}{path}", timeout=20)
            assert r.status_code == 200, f"{path} -> {r.status_code}"
            # has html content
            assert "<html" in r.text.lower()
