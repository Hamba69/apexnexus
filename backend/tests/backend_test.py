"""APEX NEXUS backend API tests."""
import os
import pytest
import requests

BASE_URL = os.environ.get("REACT_APP_BACKEND_URL", "").rstrip("/") or \
    "https://presidential-tracker.preview.emergentagent.com"
API = f"{BASE_URL}/api"


@pytest.fixture(scope="session")
def client():
    s = requests.Session()
    s.headers.update({"Content-Type": "application/json"})
    return s


# ── Directives ─────────────────────────────────────────────────────────────
class TestDirectives:
    def test_list_all_23(self, client):
        r = client.get(f"{API}/directives")
        assert r.status_code == 200
        data = r.json()
        assert isinstance(data, list)
        assert len(data) == 23
        required = {"id", "title", "ministry", "status", "completion",
                    "region", "lat", "lng", "last_update", "officer",
                    "narrative", "sector"}
        assert required.issubset(set(data[0].keys()))

    def test_filter_by_status_delayed(self, client):
        r = client.get(f"{API}/directives", params={"status": "Delayed"})
        assert r.status_code == 200
        data = r.json()
        assert len(data) >= 1
        for d in data:
            assert d["status"] == "Delayed"

    def test_filter_by_ministry(self, client):
        r = client.get(f"{API}/directives",
                       params={"ministry": "Ministry of Health"})
        assert r.status_code == 200
        data = r.json()
        assert len(data) == 1
        assert data[0]["id"] == "PD-005"
        assert data[0]["ministry"] == "Ministry of Health"

    def test_filter_by_region(self, client):
        r = client.get(f"{API}/directives",
                       params={"region": "Kampala / Central"})
        assert r.status_code == 200
        data = r.json()
        for d in data:
            assert d["region"] == "Kampala / Central"

    def test_free_text_q_filter(self, client):
        r = client.get(f"{API}/directives", params={"q": "Namanve"})
        assert r.status_code == 200
        data = r.json()
        assert len(data) >= 1
        assert any("Namanve" in d["narrative"] for d in data)

    def test_get_directive_by_id(self, client):
        r = client.get(f"{API}/directives/PD-005")
        assert r.status_code == 200
        data = r.json()
        assert data["id"] == "PD-005"
        assert data["ministry"] == "Ministry of Health"

    def test_get_unknown_directive_404(self, client):
        r = client.get(f"{API}/directives/PD-999")
        assert r.status_code == 404


# ── Regions & Ministries ──────────────────────────────────────────────────
class TestRegionsMinistries:
    def test_regions(self, client):
        r = client.get(f"{API}/regions")
        assert r.status_code == 200
        data = r.json()
        assert len(data) >= 5
        for reg in data:
            assert "name" in reg and "lat" in reg and "lng" in reg
            assert "directive_count" in reg
            assert isinstance(reg["directive_count"], int)

    def test_ministries(self, client):
        r = client.get(f"{API}/ministries")
        assert r.status_code == 200
        data = r.json()
        assert len(data) >= 15
        total = sum(m["directive_count"] for m in data)
        assert total == 23


# ── Analytics ─────────────────────────────────────────────────────────────
class TestAnalytics:
    def test_by_ministry_sorted_desc(self, client):
        r = client.get(f"{API}/analytics/by-ministry")
        assert r.status_code == 200
        data = r.json()
        assert len(data) >= 15
        for row in data:
            assert {"ministry", "avg_completion", "directive_count"}.issubset(row.keys())
        avgs = [row["avg_completion"] for row in data]
        assert avgs == sorted(avgs, reverse=True)

    def test_by_status_returns_4_rows_sum_23(self, client):
        r = client.get(f"{API}/analytics/by-status")
        assert r.status_code == 200
        data = r.json()
        assert len(data) == 4
        statuses = {row["status"] for row in data}
        assert statuses == {"Completed", "On Track", "At Risk", "Delayed"}
        total = sum(row["count"] for row in data)
        assert total == 23


# ── Briefing generator ────────────────────────────────────────────────────
class TestBriefing:
    def test_presidential_briefing(self, client):
        r = client.post(f"{API}/briefing", json={"role": "presidential"})
        assert r.status_code == 200
        data = r.json()
        assert "memo" in data
        memo = data["memo"]
        assert "MEMORANDUM" in memo
        assert "Executive Summary" in memo
        assert "stats" in data
        stats = data["stats"]
        assert stats["total"] == 23
        # stats block present in memo
        assert "%" in memo

    def test_ministry_briefing(self, client):
        r = client.post(f"{API}/briefing",
                        json={"role": "ministry",
                              "ministry": "Ministry of Health"})
        assert r.status_code == 200
        data = r.json()
        assert data["stats"]["total"] == 1
        assert "Ministry of Health" in data["memo"]
