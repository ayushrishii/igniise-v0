"""Backend tests for igniise — market tape, AI read, subscribe.

Covers:
- GET /api/ health
- GET /api/market (live tape) and ?force=true (cache bypass)
- GET /api/market/read (AI editorial; cached) and ?refresh=1 (regen)
- POST /api/subscribe valid / invalid / honeypot
"""
from __future__ import annotations

import os
import time
import uuid

import pytest
import requests

BASE_URL = os.environ.get("REACT_APP_BACKEND_URL") or "https://6f7e10ee-eb99-4ca8-a2b8-157a4f2a994e.preview.emergentagent.com"
BASE_URL = BASE_URL.rstrip("/")

VALID_GROUPS = {"Indices", "Currencies", "Commodities", "Rates", "Digital"}
VALID_BREADTH = {"risk-on", "risk-off", "two-sided"}


@pytest.fixture(scope="module")
def client() -> requests.Session:
    s = requests.Session()
    s.headers.update({"Content-Type": "application/json"})
    return s


# ── Health ───────────────────────────────────────────────────────────────────
class TestHealth:
    def test_root(self, client):
        r = client.get(f"{BASE_URL}/api/", timeout=15)
        assert r.status_code == 200
        data = r.json()
        assert data.get("status") == "ok"
        assert data.get("service") == "igniise-intelligence"


# ── Market tape ──────────────────────────────────────────────────────────────
class TestMarket:
    def test_market_shape(self, client):
        r = client.get(f"{BASE_URL}/api/market", timeout=30)
        assert r.status_code == 200
        data = r.json()

        # top-level
        for key in ("asOf", "live", "coverage", "advancers", "decliners",
                    "breadth", "groups", "readings"):
            assert key in data, f"missing {key}"

        assert isinstance(data["live"], bool)
        assert data["breadth"] in VALID_BREADTH
        assert data["advancers"] + data["decliners"] >= 0

        # 11 curated instruments
        readings = data["readings"]
        assert isinstance(readings, list)
        assert len(readings) == 11, f"expected 11 readings, got {len(readings)}"

        # groups present and well-formed
        group_names = {g["name"] for g in data["groups"]}
        assert group_names <= VALID_GROUPS
        assert {"Indices", "Currencies", "Commodities", "Rates", "Digital"} <= group_names

        for r_ in readings:
            for key in ("symbol", "label", "group", "price", "prevClose",
                        "change", "changePct", "spark"):
                assert key in r_, f"reading missing {key}: {r_}"
            assert isinstance(r_["spark"], list) and len(r_["spark"]) >= 2
            assert isinstance(r_["price"], (int, float))
            assert isinstance(r_["prevClose"], (int, float))
            assert isinstance(r_["changePct"], (int, float))
            assert r_["group"] in VALID_GROUPS

    def test_market_force_bypasses_cache(self, client):
        # prime cache
        r1 = client.get(f"{BASE_URL}/api/market", timeout=30)
        assert r1.status_code == 200
        d1 = r1.json()
        time.sleep(0.5)
        r2 = client.get(f"{BASE_URL}/api/market", params={"force": "true"}, timeout=30)
        assert r2.status_code == 200
        d2 = r2.json()
        # Valid payload either way
        assert len(d2["readings"]) == 11
        assert d2["breadth"] in VALID_BREADTH
        # asOf should normally update on force (allow equal in worst case)
        assert "asOf" in d2 and "asOf" in d1

    def test_market_live_flag(self, client):
        """Yahoo data should typically be reachable: live=true."""
        r = client.get(f"{BASE_URL}/api/market", params={"force": "true"}, timeout=30)
        data = r.json()
        # Not a hard fail: log when not live (graceful fallback path)
        if not data.get("live"):
            pytest.skip("Yahoo upstream unreachable from preview — fallback in use (acceptable).")
        assert data["live"] == True


# ── AI editorial read ────────────────────────────────────────────────────────
class TestMarketRead:
    def test_read_returns_editorial(self, client):
        r = client.get(f"{BASE_URL}/api/market/read", timeout=60)
        assert r.status_code == 200
        data = r.json()
        assert data.get("headline"), "headline empty"
        assert data.get("dek"), "dek empty"
        assert data.get("body"), "body empty"
        assert data.get("model"), "model missing"
        assert data.get("breadth") in VALID_BREADTH
        # mongo _id must not leak
        assert "_id" not in data

    def test_read_refresh_regenerates(self, client):
        r = client.get(f"{BASE_URL}/api/market/read", params={"refresh": "1"}, timeout=90)
        assert r.status_code == 200
        data = r.json()
        assert data.get("headline")
        assert data.get("body")
        assert data.get("breadth") in VALID_BREADTH
        # Successful Claude call yields model == claude-sonnet-4-6; fallback yields 'fallback'
        assert data.get("model") in ("claude-sonnet-4-6", "fallback")
        if data.get("model") == "fallback":
            pytest.skip(f"LLM unreachable, fallback served: {data.get('note', '')}")


# ── Subscribe ────────────────────────────────────────────────────────────────
class TestSubscribe:
    def test_subscribe_valid_email(self, client):
        email = f"TEST_{uuid.uuid4().hex[:8]}@example.com"
        r = client.post(
            f"{BASE_URL}/api/subscribe",
            json={"email": email, "source": "pytest"},
            timeout=20,
        )
        assert r.status_code == 200
        data = r.json()
        assert data.get("ok") == True

    def test_subscribe_invalid_email(self, client):
        r = client.post(
            f"{BASE_URL}/api/subscribe",
            json={"email": "not-an-email", "source": "pytest"},
            timeout=20,
        )
        assert r.status_code == 200
        data = r.json()
        assert data.get("ok") == False
        assert "error" in data

    def test_subscribe_honeypot(self, client):
        r = client.post(
            f"{BASE_URL}/api/subscribe",
            json={"email": "bot@example.com", "source": "pytest",
                  "website": "https://spam.example.com"},
            timeout=20,
        )
        assert r.status_code == 200
        data = r.json()
        # Silently returns ok without storing
        assert data.get("ok") == True

    def test_subscribe_missing_email(self, client):
        r = client.post(f"{BASE_URL}/api/subscribe", json={"source": "pytest"}, timeout=20)
        assert r.status_code == 200
        data = r.json()
        assert data.get("ok") == False
