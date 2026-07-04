# APEX NEXUS — Product Requirements Document

## Original Problem Statement
Build a scoped-down interactive demo of "APEX NEXUS," a government oversight
platform for tracking Presidential Directives under Uganda's NDP III. Portfolio
demo for institutional evaluators — no real auth, no production backend needed,
just realistic interactivity with seeded mock data.

## User Choices (Confirmed 4 Jul 2026)
- Build fresh per problem statement (not port existing Next.js codebase)
- Reuse the 23 seeded directives (adapted to new statuses)
- Templated (deterministic) AI briefing, no LLM
- Light FastAPI layer (React + FastAPI + local seed, no MongoDB persistence)

## Architecture
- **Frontend:** React 19 + React Router 7 + Tailwind + shadcn/ui + recharts
  - `src/pages/Dashboard.jsx` — SVG map, KPIs, briefing button
  - `src/pages/Directives.jsx` — filterable/sortable table + slide-in panel
  - `src/pages/Analytics.jsx` — recharts bar + donut
  - `src/components/UgandaMap.jsx` — hand-projected SVG outline of Uganda + markers
  - `src/components/DirectiveSidePanel.jsx` — right-hand detail panel
  - `src/components/BriefingModal.jsx` — memo-format AI briefing modal
  - `src/components/Header.jsx` — brand, nav, role toggle, ministry selector
  - `src/lib/roleContext.jsx` — Presidential / Ministry Officer state
  - `src/lib/api.js` — axios wrapper
- **Backend:** FastAPI (`server.py`) + in-memory seed (`seed_data.py`)
  - Endpoints: `/api/directives`, `/api/directives/{id}`, `/api/regions`,
    `/api/ministries`, `/api/analytics/by-ministry`, `/api/analytics/by-status`,
    `POST /api/briefing`
- **Data:** 23 directives across 18 ministries and 11 Ugandan regional hubs
- **No auth, no MongoDB persistence** (per user request — portfolio demo)

## Design Tokens
- Primary: `#08786E` deep teal-green · Accent: `#08FFAA` vibrant teal
- Text: `#1C1F22` · Background: `#FAFAF9` · Border: `#E6E4E0`
- Fonts: Sora (UI), IBM Plex Mono (numerics, eyebrows)
- Radius: 8px · Minimal shadows · Sharp corners

## Implementation Status (v1 — 4 Jul 2026)
✅ Dashboard with interactive Uganda SVG map + 23 clickable markers
✅ Directive side panel (title, ministry, region, officer, last update, narrative)
✅ Directives page — search + ministry/status/region filters + column sort
✅ Analytics — completion-by-ministry bar chart + status-distribution donut
✅ Role toggle (Presidential ↔ Ministry Officer with ministry selector)
✅ Templated AI briefing modal (MEMORANDUM format with stats)
✅ Testing: 13/13 backend + 100% frontend passed

## Prioritised Backlog (deferred)
### P1
- Tooltip on map markers (title + status on hover)
- Skeleton loading states for slow networks
- Ministry-mode indicator inside briefing modal

### P2
- Optional real LLM wiring for briefing (Claude Sonnet 4.5 via Emergent key)
- Export briefing as PDF
- Historical trend sparklines on side panel
- Deep-link URLs (e.g. `/directives?status=Delayed`)

### P3
- Persist filters/selection in localStorage
- Dark theme (currently light-only per spec)
