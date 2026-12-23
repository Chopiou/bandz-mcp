---
name: bandz-on-tour
description: "Tour & production management for music bands via the Bandz On Tour MCP server. Use when managing shows, day sheets, riders, stage plots, setlists, advancing, team, travel or tour finance."
---

# Bandz On Tour

Bandz On Tour is a tour & production manager for music bands: shows, day sheets, technical riders, show formats, 3D stage plots, setlists, advancing, team & crew, travel, rooming and finance.

## Start here

Call the **`bandz_getting_started`** tool FIRST. It explains what Bandz does, walks through the key concepts, and tells you which tools to use next for the active band.

## Connection

- Remote MCP endpoint (recommended): `https://app.bandzontour.com/mcp` — Streamable HTTP with OAuth 2.1 (PKCE + Dynamic Client Registration). No API key to copy: the client opens the sign-in flow automatically.
- Try it read-only without an account: choose **Try with Demo Band** on the OAuth consent screen.
- stdio alternative: `npx -y @bandzontour/mcp` with `BANDZ_API_KEY` (band-scoped `bz_…` key) or `BANDZ_OAUTH_TOKEN` (`bzo_…` token).
- Discovery: `https://app.bandzontour.com/llms.txt` · `https://app.bandzontour.com/.well-known/mcp.json` · `https://app.bandzontour.com/api/openapi.json`

## Key concepts

- **Shows** — tour dates with venue, city, status and event type (show, travel day, day off, promo…).
- **Day Sheets** — the operational sheet for a show day: schedule, contacts, travel, rooming, flights, luggage, weather.
- **Dual-Rider** — the band's **technical rider content** (sound, IEM, lights, backline, hospitality) lives once per band, separate from the **per-show rider selection** (transport + who plays on that date). Both are distinct sources of truth.
- **Show Formats** — reusable show/event formats that shape the day sheet and planning.
- **Stage Plot 3D** — vector 3D-ready stage plots built from the gear catalog.
- **Setlists** — setlists and the songbook, with chart links per instrument.
- **Advancing** — per-show promoter advance: share links, submissions, progress and history. Promoters can respond without a Bandz account.
- **Team** — one person record per member (musicians, crew, contacts) with multiple tags; identity is centralised, rider cards carry the band's technical side.
- **Travel & Finance** — flights, trains, rooming, distances, show fees, expenses and readiness.

## Working rules

1. Always call `bandz_getting_started` before exploring other tools.
2. Write tools are idempotent: retrying the exact same call never creates a duplicate.
3. Every tool is scoped to the authenticated user's bands — never attempt to access another band.
4. Ask before destructive actions (deleting shows, people or files).
