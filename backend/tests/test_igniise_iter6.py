"""Backend tests — iteration 6 P1 features:
   - POST /api/contact (validation + honeypot + persistence)
   - POST /api/admin/upload (admin auth + image type validation + storage)
   - GET /api/files/{path} (public serve + 404 unknown)
   - GET /api/admin/subscribers + /api/admin/contacts (admin-only)
   - Regressions: /api/subscribe, /api/market, /api/auth/me
"""
from __future__ import annotations

import io
import os
import uuid

import pytest
import requests

BASE_URL = (os.environ.get("REACT_APP_BACKEND_URL") or "").rstrip("/")
assert BASE_URL, "REACT_APP_BACKEND_URL must be set"

ADMIN_EMAIL = "ayush@igniise.com"
ADMIN_PASSWORD = os.environ.get("ADMIN_PASSWORD", "Sovereign-Engineered-2026")

# tiny valid PNG (1x1 transparent)
PNG_BYTES = bytes.fromhex(
    "89504e470d0a1a0a0000000d49484452000000010000000108060000001f15c4"
    "890000000d49444154789c63000100000005000100"
    "0d0a2db40000000049454e44ae426082"
)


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
    return r.json()["token"]


@pytest.fixture(scope="module")
def auth_headers(token):
    return {"Authorization": f"Bearer {token}"}


# ── /api/contact ─────────────────────────────────────────────────────────────
class TestContact:
    def test_contact_valid(self, client):
        unique = uuid.uuid4().hex[:6]
        payload = {
            "name": f"TEST Contact {unique}",
            "email": f"test_contact_{unique}@example.com",
            "organisation": "TestOrg",
            "message": "This is a sufficiently long test message for the contact form.",
        }
        r = client.post(f"{BASE_URL}/api/contact", json=payload, timeout=15)
        assert r.status_code == 200, r.text
        data = r.json()
        assert data.get("ok") is True

    def test_contact_missing_name(self, client):
        r = client.post(f"{BASE_URL}/api/contact",
                        json={"name": "", "email": "a@b.co",
                              "message": "long enough message here"}, timeout=15)
        assert r.status_code == 200
        data = r.json()
        assert data.get("ok") is False
        assert "error" in data

    def test_contact_bad_email(self, client):
        r = client.post(f"{BASE_URL}/api/contact",
                        json={"name": "X", "email": "not-an-email",
                              "message": "long enough message here"}, timeout=15)
        assert r.json().get("ok") is False

    def test_contact_short_message(self, client):
        r = client.post(f"{BASE_URL}/api/contact",
                        json={"name": "X", "email": "x@y.co", "message": "short"}, timeout=15)
        assert r.json().get("ok") is False

    def test_contact_honeypot_not_stored(self, client, auth_headers):
        unique = uuid.uuid4().hex[:8]
        honeypot_email = f"honey_{unique}@example.com"
        # Get current contact count
        r = client.get(f"{BASE_URL}/api/admin/contacts", headers=auth_headers, timeout=15)
        assert r.status_code == 200
        before_emails = {c["email"] for c in r.json()}
        # Submit with honeypot
        r = client.post(f"{BASE_URL}/api/contact",
                        json={"name": "Bot", "email": honeypot_email,
                              "message": "this is a long enough message",
                              "website": "http://spam.example.com"}, timeout=15)
        assert r.status_code == 200
        assert r.json().get("ok") is True  # silently OK
        # Verify NOT stored
        r = client.get(f"{BASE_URL}/api/admin/contacts", headers=auth_headers, timeout=15)
        after_emails = {c["email"] for c in r.json()}
        assert honeypot_email not in after_emails
        assert before_emails == after_emails or honeypot_email not in after_emails


# ── /api/admin/upload + /api/files/{path} ───────────────────────────────────
class TestImageUploadAndServe:
    def test_upload_requires_auth(self):
        files = {"file": ("t.png", PNG_BYTES, "image/png")}
        r = requests.post(f"{BASE_URL}/api/admin/upload", files=files, timeout=20)
        assert r.status_code == 401

    def test_upload_rejects_non_image(self, auth_headers):
        files = {"file": ("t.txt", b"hello world", "text/plain")}
        r = requests.post(f"{BASE_URL}/api/admin/upload",
                          headers=auth_headers, files=files, timeout=20)
        assert r.status_code == 400

    def test_upload_png_returns_files_url(self, auth_headers):
        files = {"file": ("test.png", PNG_BYTES, "image/png")}
        r = requests.post(f"{BASE_URL}/api/admin/upload",
                          headers=auth_headers, files=files, timeout=30)
        assert r.status_code == 200, r.text
        data = r.json()
        assert "url" in data
        url = data["url"]
        assert url.startswith("/api/files/igniise/intel/")
        assert url.endswith(".png")
        # store for next test
        pytest.uploaded_url = url

    def test_serve_uploaded_file_200(self):
        url = getattr(pytest, "uploaded_url", None)
        if not url:
            pytest.skip("no upload to serve")
        r = requests.get(f"{BASE_URL}{url}", timeout=20)
        assert r.status_code == 200, r.text
        ct = r.headers.get("content-type", "")
        assert ct.startswith("image/"), f"unexpected content-type: {ct}"
        assert len(r.content) > 0

    def test_serve_unknown_path_404(self):
        r = requests.get(f"{BASE_URL}/api/files/igniise/intel/{uuid.uuid4().hex}.png",
                         timeout=15)
        assert r.status_code == 404


# ── /api/admin/subscribers + /api/admin/contacts ─────────────────────────────
class TestAudienceAdmin:
    def test_subscribers_requires_auth(self):
        r = requests.get(f"{BASE_URL}/api/admin/subscribers", timeout=15)
        assert r.status_code == 401

    def test_contacts_requires_auth(self):
        r = requests.get(f"{BASE_URL}/api/admin/contacts", timeout=15)
        assert r.status_code == 401

    def test_subscribers_returns_array(self, client, auth_headers):
        # seed a subscribe first
        unique = uuid.uuid4().hex[:6]
        sub_email = f"test_sub_{unique}@example.com"
        r = client.post(f"{BASE_URL}/api/subscribe",
                        json={"email": sub_email, "source": "pytest"}, timeout=15)
        assert r.status_code == 200 and r.json().get("ok") is True
        # list
        r = client.get(f"{BASE_URL}/api/admin/subscribers", headers=auth_headers, timeout=20)
        assert r.status_code == 200
        items = r.json()
        assert isinstance(items, list)
        if items:
            it = next((x for x in items if x.get("email") == sub_email), None)
            assert it is not None, "newly subscribed email not in list"
            assert "email" in it and "source" in it and "createdAt" in it

    def test_contacts_returns_array(self, client, auth_headers):
        # seed a contact submission
        unique = uuid.uuid4().hex[:6]
        ce = f"test_ct_{unique}@example.com"
        r = client.post(f"{BASE_URL}/api/contact",
                        json={"name": "Pyt Test", "email": ce,
                              "organisation": "OrgX",
                              "message": "Long enough message to pass validation."},
                        timeout=15)
        assert r.json().get("ok") is True
        r = client.get(f"{BASE_URL}/api/admin/contacts", headers=auth_headers, timeout=20)
        assert r.status_code == 200
        items = r.json()
        assert isinstance(items, list)
        it = next((x for x in items if x.get("email") == ce), None)
        assert it is not None, "newly submitted contact not in list"
        for k in ("name", "email", "organisation", "message", "createdAt"):
            assert k in it


# ── Regressions ──────────────────────────────────────────────────────────────
class TestRegressions:
    def test_subscribe_still_works(self, client):
        r = client.post(f"{BASE_URL}/api/subscribe",
                        json={"email": f"reg_{uuid.uuid4().hex[:6]}@example.com",
                              "source": "regression"}, timeout=15)
        assert r.status_code == 200 and r.json().get("ok") is True

    def test_market_endpoint(self, client):
        r = client.get(f"{BASE_URL}/api/market", timeout=30)
        assert r.status_code == 200
        data = r.json()
        assert "readings" in data and isinstance(data["readings"], list)

    def test_market_history(self, client):
        r = client.get(f"{BASE_URL}/api/market/history",
                       params={"symbol": "^GSPC", "range": "1mo", "interval": "1d"},
                       timeout=30)
        assert r.status_code == 200
        assert isinstance(r.json().get("points"), list)

    def test_auth_me_with_token(self, client, auth_headers):
        r = client.get(f"{BASE_URL}/api/auth/me", headers=auth_headers, timeout=15)
        assert r.status_code == 200
        assert r.json()["email"] == ADMIN_EMAIL

    def test_intelligence_list_public(self, client):
        r = client.get(f"{BASE_URL}/api/intelligence", timeout=15)
        assert r.status_code == 200
        items = r.json()
        assert isinstance(items, list) and len(items) >= 1

    def test_intelligence_slug(self, client):
        r = client.get(
            f"{BASE_URL}/api/intelligence/the-architecture-read-strait-spread-structure",
            timeout=15)
        assert r.status_code == 200
        assert "body" in r.json()

    def test_admin_intelligence_list(self, client, auth_headers):
        r = client.get(f"{BASE_URL}/api/admin/intelligence",
                       headers=auth_headers, timeout=15)
        assert r.status_code == 200
        assert isinstance(r.json(), list)
