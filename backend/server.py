"""APEX NEXUS demo backend — serves seeded Uganda directive data."""
from fastapi import FastAPI, APIRouter, HTTPException
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
import os
import logging
from pathlib import Path
from datetime import datetime, timezone
from collections import defaultdict
from typing import Optional

from seed_data import DIRECTIVES, REGIONS

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / ".env")

app = FastAPI(title="APEX NEXUS API", version="1.0.0")
api_router = APIRouter(prefix="/api")

logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(message)s")
logger = logging.getLogger("apex-nexus")


# ── Helpers ────────────────────────────────────────────────────────────────
def _filter_directives(ministry: Optional[str], status: Optional[str],
                       region: Optional[str], q: Optional[str]):
    items = DIRECTIVES
    if ministry and ministry != "all":
        items = [d for d in items if d["ministry"] == ministry]
    if status and status != "all":
        items = [d for d in items if d["status"] == status]
    if region and region != "all":
        items = [d for d in items if d["region"] == region]
    if q:
        needle = q.lower().strip()
        items = [
            d for d in items
            if needle in d["title"].lower()
            or needle in d["ministry"].lower()
            or needle in d["narrative"].lower()
            or needle in d["id"].lower()
        ]
    return items


# ── Routes ─────────────────────────────────────────────────────────────────
@api_router.get("/")
async def root():
    return {"service": "APEX NEXUS", "status": "operational",
            "directives": len(DIRECTIVES), "regions": len(REGIONS)}


@api_router.get("/directives")
async def list_directives(ministry: Optional[str] = None,
                          status: Optional[str] = None,
                          region: Optional[str] = None,
                          q: Optional[str] = None):
    return _filter_directives(ministry, status, region, q)


@api_router.get("/directives/{directive_id}")
async def get_directive(directive_id: str):
    for d in DIRECTIVES:
        if d["id"] == directive_id:
            return d
    raise HTTPException(status_code=404, detail="Directive not found")


@api_router.get("/regions")
async def list_regions():
    counts = defaultdict(int)
    for d in DIRECTIVES:
        counts[d["region"]] += 1
    return [{**r, "directive_count": counts.get(r["name"], 0)} for r in REGIONS]


@api_router.get("/ministries")
async def list_ministries():
    """Distinct ministries with directive counts."""
    counts = defaultdict(int)
    for d in DIRECTIVES:
        counts[d["ministry"]] += 1
    return [{"name": m, "directive_count": c}
            for m, c in sorted(counts.items(), key=lambda x: -x[1])]


@api_router.get("/analytics/by-ministry")
async def analytics_by_ministry():
    """Average completion% and directive count grouped by ministry."""
    buckets = defaultdict(list)
    for d in DIRECTIVES:
        buckets[d["ministry"]].append(d["completion"])
    result = []
    for ministry, comps in buckets.items():
        result.append({
            "ministry": ministry,
            "avg_completion": round(sum(comps) / len(comps), 1),
            "directive_count": len(comps),
        })
    return sorted(result, key=lambda x: -x["avg_completion"])


@api_router.get("/analytics/by-status")
async def analytics_by_status():
    counts = defaultdict(int)
    for d in DIRECTIVES:
        counts[d["status"]] += 1
    order = ["Completed", "On Track", "At Risk", "Delayed"]
    return [{"status": s, "count": counts.get(s, 0)} for s in order]


@api_router.post("/briefing")
async def generate_briefing(payload: dict):
    """Generate a templated presidential briefing memo based on current state."""
    role = payload.get("role", "presidential")
    ministry = payload.get("ministry")

    if role == "ministry" and ministry:
        items = [d for d in DIRECTIVES if d["ministry"] == ministry]
        scope_label = ministry
    else:
        items = list(DIRECTIVES)
        scope_label = "All Presidential Directives (NDP III)"

    if not items:
        return {"memo": "No directives in scope.", "generated_at":
                datetime.now(timezone.utc).isoformat()}

    total = len(items)
    completed = [d for d in items if d["status"] == "Completed"]
    on_track = [d for d in items if d["status"] == "On Track"]
    at_risk = [d for d in items if d["status"] == "At Risk"]
    delayed = [d for d in items if d["status"] == "Delayed"]
    avg_completion = round(sum(d["completion"] for d in items) / total, 1)
    top_performer = max(items, key=lambda d: d["completion"])
    laggard = min(items, key=lambda d: d["completion"])
    critical = sorted(delayed, key=lambda d: d["completion"])[:3]

    today = datetime.now(timezone.utc).strftime("%d %B %Y")

    lines = []
    lines.append(f"**MEMORANDUM**")
    lines.append(f"")
    lines.append(f"**To:**        H.E. The President of the Republic of Uganda")
    lines.append(f"**From:**      APEX NEXUS Oversight Secretariat")
    lines.append(f"**Date:**      {today}")
    lines.append(f"**Subject:**   Executive Briefing — {scope_label}")
    lines.append(f"**Classification:**  CONFIDENTIAL")
    lines.append(f"")
    lines.append(f"---")
    lines.append(f"")
    lines.append(f"**1. Executive Summary**")
    lines.append(
        f"Of the {total} directive{'s' if total > 1 else ''} within scope, "
        f"{len(completed)} are marked *Completed*, {len(on_track)} are *On Track*, "
        f"{len(at_risk)} are flagged *At Risk*, and {len(delayed)} remain *Delayed*. "
        f"The weighted average completion rate stands at **{avg_completion}%**."
    )
    lines.append("")
    lines.append(f"**2. Highest-Performing Directive**")
    lines.append(
        f"*{top_performer['id']} — {top_performer['title']}* "
        f"({top_performer['ministry']}) leads with {top_performer['completion']}% "
        f"completion. {top_performer['narrative']}"
    )
    lines.append("")
    lines.append(f"**3. Areas Requiring Presidential Attention**")
    if critical:
        for d in critical:
            lines.append(
                f"• **{d['id']} — {d['title']}** ({d['ministry']}) — "
                f"{d['completion']}% complete, status *{d['status']}*. "
                f"Lead: {d['officer']}. Last reported {d['last_update']}."
            )
    else:
        lines.append(f"No directives are currently classified as *Delayed*. "
                     f"Continue routine monitoring cadence.")
    lines.append("")
    lines.append(f"**4. Recommendation**")
    if len(delayed) >= 3:
        lines.append(
            "Convene an extraordinary session with responsible Permanent "
            "Secretaries within 14 days. Direct the Office of the Prime "
            "Minister to publish a corrective-action plan for each *Delayed* "
            "directive, with quarterly milestones and named accountable officers."
        )
    elif len(at_risk) >= 3:
        lines.append(
            "Instruct the responsible ministries to submit revised delivery "
            "timelines within 30 days. Reallocate budget headroom from "
            "over-performing directives where warranted, subject to MoFPED review."
        )
    else:
        lines.append(
            "Maintain the current oversight cadence. Recognise high-performing "
            "ministries at the next Cabinet meeting to reinforce delivery culture."
        )
    lines.append("")
    lines.append(f"*Lowest-performing directive:* {laggard['id']} — "
                 f"{laggard['title']} ({laggard['completion']}%).")
    lines.append("")
    lines.append(f"*— End of memorandum. Generated by APEX NEXUS on {today}.*")

    return {
        "memo": "\n".join(lines),
        "scope": scope_label,
        "stats": {
            "total": total,
            "completed": len(completed),
            "on_track": len(on_track),
            "at_risk": len(at_risk),
            "delayed": len(delayed),
            "avg_completion": avg_completion,
        },
        "generated_at": datetime.now(timezone.utc).isoformat(),
    }


app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get("CORS_ORIGINS", "*").split(","),
    allow_methods=["*"],
    allow_headers=["*"],
)
