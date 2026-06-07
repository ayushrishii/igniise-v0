"""Backend tests — Personalised Reading (conversion engine):
   - GET /api/reading/instruments (public list of selectable instruments)
   - POST /api/reading (email + symbol validation, tape filter, matched pieces, AI editorial)
   - Profile persisted to subscribers (source: 'reading')
   - Honeypot + cache behaviour
"""
from __future__ import annotations

import os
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
def auth_headers(client):
    r = client.post(f"{BASE_URL}/api/auth/login",
                    json={"email": ADMIN_EMAIL, "password": ADMIN_PASSWORD}, timeout=20)
    assert r.status_code == 200, r.text
    return {"Authorization": f"Bearer {r.json()['token']}"}


class TestReadingInstruments:
    def test_public_no_auth(self, client):
        r = client.get(f"{BASE_URL}/api/reading/instruments", timeout=20)
        assert r.status_code == 200
        items = r.json()
        assert isinstance(items, list) and len(items) >= 1
        for k in ("symbol", "label", "group", "fmt"):
            assert k in items[0]


class TestComposeReading:
    def test_bad_email(self, client):
        r = client.post(f"{BASE_URL}/api/reading",
                        json={"email": "not-an-email", "symbols": ["BZ=F"]}, timeout=20)
        assert r.status_code == 200
        assert r.json().get("ok") is False

    def test_no_symbols(self, client):
        r = client.post(f"{BASE_URL}/api/reading",
                        json={"email": "x@y.co", "symbols": []}, timeout=20)
        assert r.json().get("ok") is False

    def test_honeypot_silent(self, client):
        r = client.post(f"{BASE_URL}/api/reading",
                        json={"email": "x@y.co", "symbols": ["BZ=F"], "website": "spam"}, timeout=20)
        assert r.status_code == 200
        assert r.json().get("ok") is True

    def test_compose_full(self, client):
        email = f"reading_{uuid.uuid4().hex[:8]}@example.com"
        r = client.post(f"{BASE_URL}/api/reading",
                        json={"email": email, "symbols": ["BZ=F", "GC=F", "^TNX"]}, timeout=60)
        assert r.status_code == 200, r.text
        d = r.json()
        assert d.get("ok") is True
        # profile echoes back the chosen symbols
        assert d["profile"]["email"] == email
        assert d["profile"]["symbols"] == ["BZ=F", "GC=F", "^TNX"]
        # tape filtered to exactly the chosen instruments
        tape_symbols = {r_["symbol"] for r_ in d["tape"]}
        assert tape_symbols == {"BZ=F", "GC=F", "^TNX"}
        assert all("price" in r_ and "changePct" in r_ for r_ in d["tape"])
        # editorial present
        ed = d["editorial"]
        assert ed.get("headline") and ed.get("body")
        # curated pieces
        assert isinstance(d["pieces"], list) and len(d["pieces"]) >= 1
        for p in d["pieces"]:
            for k in ("slug", "title", "type", "readTime"):
                assert k in p

    def test_invalid_symbols_filtered(self, client):
        email = f"reading_{uuid.uuid4().hex[:8]}@example.com"
        r = client.post(f"{BASE_URL}/api/reading",
                        json={"email": email, "symbols": ["BZ=F", "FAKE_SYM", "NOPE"]}, timeout=60)
        d = r.json()
        assert d.get("ok") is True
        assert d["profile"]["symbols"] == ["BZ=F"]

    def test_profile_persisted_to_subscribers(self, client, auth_headers):
        email = f"reading_{uuid.uuid4().hex[:8]}@example.com"
        r = client.post(f"{BASE_URL}/api/reading",
                        json={"email": email, "symbols": ["GC=F"]}, timeout=60)
        assert r.json().get("ok") is True
        r = client.get(f"{BASE_URL}/api/admin/subscribers", headers=auth_headers, timeout=20)
        assert r.status_code == 200
        it = next((x for x in r.json() if x.get("email") == email), None)
        assert it is not None, "reading email not added to subscribers"
        assert it.get("source") == "reading"

    def test_editorial_cached_same_day(self, client):
        email1 = f"reading_{uuid.uuid4().hex[:8]}@example.com"
        email2 = f"reading_{uuid.uuid4().hex[:8]}@example.com"
        syms = ["EURUSD=X", "USDCHF=X"]
        r1 = client.post(f"{BASE_URL}/api/reading",
                         json={"email": email1, "symbols": syms}, timeout=60).json()
        r2 = client.post(f"{BASE_URL}/api/reading",
                         json={"email": email2, "symbols": syms}, timeout=60).json()
        # same instrument-set + same day -> identical cached editorial
        assert r1["editorial"]["headline"] == r2["editorial"]["headline"]
        assert r1["editorial"]["body"] == r2["editorial"]["body"]
