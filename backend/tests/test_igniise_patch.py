"""Backend tests — PATCH (partial) instrument update.

Validates that PATCH /api/admin/instruments/{id} updates only the supplied fields,
preserves the rest, guards symbol uniqueness, and is auth-gated. Uses a throwaway
instrument so seed data is untouched.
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
def auth(client):
    r = client.post(f"{BASE_URL}/api/auth/login",
                    json={"email": ADMIN_EMAIL, "password": ADMIN_PASSWORD}, timeout=20)
    assert r.status_code == 200, r.text
    return {"Authorization": f"Bearer {r.json()['token']}", "Content-Type": "application/json"}


@pytest.fixture(scope="module")
def temp_instrument(client, auth):
    sym = f"TEST{uuid.uuid4().hex[:6].upper()}=X"
    r = client.post(f"{BASE_URL}/api/admin/instruments", headers=auth,
                    json={"symbol": sym, "label": "Patch Test", "group": "Indices",
                          "desc": "scratch", "fmt": "index", "baseline": 100.0,
                          "enabled": True}, timeout=20)
    assert r.status_code == 200, r.text
    iid = r.json()["id"]
    yield {"id": iid, "symbol": sym}
    client.delete(f"{BASE_URL}/api/admin/instruments/{iid}", headers=auth, timeout=20)


class TestPatchInstrument:
    def test_requires_auth(self, temp_instrument):
        r = requests.patch(f"{BASE_URL}/api/admin/instruments/{temp_instrument['id']}",
                           json={"enabled": False}, timeout=15)
        assert r.status_code == 401

    def test_bad_id_404(self, client, auth):
        r = client.patch(f"{BASE_URL}/api/admin/instruments/000000000000000000000000",
                         headers=auth, json={"enabled": False}, timeout=15)
        assert r.status_code == 404

    def test_patch_only_enabled_preserves_rest(self, client, auth, temp_instrument):
        r = client.patch(f"{BASE_URL}/api/admin/instruments/{temp_instrument['id']}",
                         headers=auth, json={"enabled": False}, timeout=15)
        assert r.status_code == 200, r.text
        d = r.json()
        assert d["enabled"] is False
        # untouched fields preserved
        assert d["label"] == "Patch Test"
        assert d["symbol"] == temp_instrument["symbol"]
        assert d["baseline"] == 100.0
        assert d["desc"] == "scratch"

    def test_patch_empty_body_noop(self, client, auth, temp_instrument):
        r = client.patch(f"{BASE_URL}/api/admin/instruments/{temp_instrument['id']}",
                         headers=auth, json={}, timeout=15)
        assert r.status_code == 200
        d = r.json()
        assert d["label"] == "Patch Test"  # unchanged

    def test_patch_label_only(self, client, auth, temp_instrument):
        r = client.patch(f"{BASE_URL}/api/admin/instruments/{temp_instrument['id']}",
                         headers=auth, json={"label": "Renamed Tape"}, timeout=15)
        assert r.status_code == 200
        d = r.json()
        assert d["label"] == "Renamed Tape"
        assert d["symbol"] == temp_instrument["symbol"]  # symbol untouched

    def test_patch_symbol_conflict_409(self, client, auth, temp_instrument):
        # ^GSPC is a seeded symbol that exists on a different instrument
        r = client.patch(f"{BASE_URL}/api/admin/instruments/{temp_instrument['id']}",
                         headers=auth, json={"symbol": "^GSPC"}, timeout=15)
        assert r.status_code == 409
