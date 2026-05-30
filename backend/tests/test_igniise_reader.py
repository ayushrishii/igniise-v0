"""Backend tests for igniise iteration 4 — reader integration:
   - showcase article body contains kpi/chart/callout/table fenced blocks
   - /api/intelligence/{slug}/takeaways endpoint
   - /api/market/history for BZ=F 6mo/1d (chart feed)
   - non-block articles still load
"""
from __future__ import annotations

import os
import pytest
import requests

BASE_URL = (os.environ.get("REACT_APP_BACKEND_URL") or "").rstrip("/")
assert BASE_URL, "REACT_APP_BACKEND_URL must be set"

SHOWCASE_SLUG = "the-architecture-read-strait-spread-structure"
PLAIN_SLUGS = [
    "signal-brief-fed-pivot-architecture",
    "structural-alert-family-governance-failure-modes",
]


@pytest.fixture(scope="module")
def client() -> requests.Session:
    s = requests.Session()
    s.headers.update({"Content-Type": "application/json"})
    return s


class TestShowcaseBlocks:
    def test_showcase_contains_all_four_blocks(self, client):
        r = client.get(f"{BASE_URL}/api/intelligence/{SHOWCASE_SLUG}", timeout=20)
        assert r.status_code == 200, r.text
        data = r.json()
        body = data.get("body", "")
        assert body, "body missing"
        # All four embeddable blocks present
        for fence in ("```kpi", "```chart", "```callout", "```table"):
            assert fence in body, f"missing fenced block {fence}"
        assert "_id" not in data

    def test_plain_articles_load(self, client):
        for slug in PLAIN_SLUGS:
            r = client.get(f"{BASE_URL}/api/intelligence/{slug}", timeout=15)
            assert r.status_code == 200, f"{slug} -> {r.status_code}"
            full = r.json()
            assert full.get("body"), f"{slug} missing body"
            assert "_id" not in full


class TestTakeaways:
    def test_takeaways_for_showcase(self, client):
        r = client.get(f"{BASE_URL}/api/intelligence/{SHOWCASE_SLUG}/takeaways",
                       timeout=60)
        assert r.status_code == 200, r.text
        data = r.json()
        assert "takeaways" in data
        items = data["takeaways"]
        assert isinstance(items, list)
        assert 3 <= len(items) <= 5, f"expected 3-5, got {len(items)}: {items}"
        for t in items:
            assert isinstance(t, str) and t.strip(), "takeaway must be non-empty string"
        assert "source" in data and data["source"] in ("ai", "fallback", "cache")

    def test_takeaways_for_plain_article(self, client):
        # Plain articles should still produce takeaways (or fallback gracefully)
        r = client.get(
            f"{BASE_URL}/api/intelligence/{PLAIN_SLUGS[0]}/takeaways", timeout=60)
        assert r.status_code == 200, r.text
        data = r.json()
        assert isinstance(data.get("takeaways"), list)
        assert len(data["takeaways"]) >= 3

    def test_takeaways_404_on_unknown(self, client):
        r = client.get(
            f"{BASE_URL}/api/intelligence/no-such-slug-xyz-9999/takeaways",
            timeout=20)
        assert r.status_code == 404


class TestChartFeed:
    def test_brent_6mo_history(self, client):
        r = client.get(f"{BASE_URL}/api/market/history",
                       params={"symbol": "BZ=F", "range": "6mo", "interval": "1d"},
                       timeout=30)
        assert r.status_code == 200, r.text
        data = r.json()
        assert "points" in data and isinstance(data["points"], list)
        assert len(data["points"]) > 10, f"too few points: {len(data['points'])}"
        for p in data["points"][:3]:
            assert "t" in p and "c" in p
            assert isinstance(p["c"], (int, float))
