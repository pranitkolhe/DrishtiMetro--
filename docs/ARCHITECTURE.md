# DrishtiMetro Architecture

## Problem

A visually impaired passenger, a senior citizen, or a Marathi-only speaker inside a metro station cannot easily read English signboards, find the correct exit gate or lift, or ask for help. DrishtiMetro is a voice-first, multilingual indoor-navigation assistant: camera + voice in, simple spoken guidance out.

## System overview

```
Phone (Expo app)                Mac / server (Node + Express)
-------------------             ---------------------------------
Home: 3 huge buttons            POST /api/scan   (multipart image)
  Scan Signboard  ──────────►   Gemini Vision: read board text,
  Talk / Ask      ──────────►   arrows, gate/platform numbers
  Navigate        ──────────►   match board -> station graph node
IndoorMap (SVG-like Views)      Dijkstra route on station graph
  floor switcher,               simple steps in mr/hi/en
  you-are-here, route line      POST /api/ask    (Gemini text)
  tap a facility to route       POST /api/navigate (graph route)
Journey planner                 POST /api/journey  (line graph)
  From/To, line, stops          GET  /api/stations[/:id][/map]
Speech: expo-speech             Postgres (optional): stations,
  mr-IN / hi-IN / en-IN         floors, nodes, edges, facilities,
                                signboards. Falls back to bundled
                                stations.json when DATABASE_URL is unset.
```

## Key design decisions

1. **Voice-first, not map-first.** The home screen has 3 buttons only. Every result is spoken with `expo-speech` in the chosen language. Text is a backup, not the primary channel.
2. **Station graph, not GPS.** GPS does not work reliably indoors. Each station is a graph: nodes (gates, lifts, platforms, toilets, help desk) and edges (walkable paths with distance in steps + `accessible` flag). Routing is Dijkstra; the accessible route prefers `accessible=true` edges (lift over stairs). Directions are generated as steps + landmarks, e.g. "Walk 20 steps straight. Lift is on your right." Never compass directions.
3. **Gemini is the reader/translator, the graph is the navigator.** Gemini Vision extracts what a signboard says and where the passenger probably is. The graph decides the route. Gemini never invents a route, a gate number, or a fare — those come from station data. If Gemini is unavailable, the API returns 503 `gemini_unavailable`, never a fake answer.
4. **Simple language contract.** Every spoken step is one sentence, max ~15 words, in the passenger's language. The Gemini prompts enforce this.
5. **No login, no tracking.** Language choice is stored locally on the phone (AsyncStorage). No account, no personal data leaves the phone except the photo/question sent to the backend for that one request.
6. **Postgres is optional for the demo.** `stations.json` is the bundled source of truth for the prototype; `sql/schema.sql` + `seed.sql` hold the same data in Postgres for the full deployment. The backend prefers Postgres when `DATABASE_URL` is set and reachable, otherwise uses the JSON file and reports `dbConfigured: false` on `/api/health`.

## Data model (Postgres)

- `stations(id, code, name_en, name_mr, name_hi, city, lines text[], has_indoor_map)`
- `floors(id, station_id, code, name_en, level)` — `street`, `concourse`, `platform`
- `nodes(id, station_id, floor_id, code, type, name_en, name_mr, name_hi, x, y)` — type: `entry_gate`, `exit_gate`, `ticket_counter`, `lift`, `escalator`, `stairs`, `platform`, `toilet`, `help_desk`, `concourse`
- `edges(id, station_id, from_node_id, to_node_id, steps, accessible)` — undirected walkable path, distance in steps
- `facilities(id, station_id, node_id, kind, name_en)` — lift / escalator / accessible_toilet / help_desk / ticket_counter
- `signboards(id, station_id, node_id, text_en, text_mr, text_hi, hint_en)` — known boards, used to match a scanned board to a node by text similarity

Node coordinates (`x`, `y` 0–100) are for the indoor-map rendering only; routing uses `edges.steps`, never the coordinates.

## API flow: scan

1. App POSTs the photo (multipart `image`) + `stationId` + `language` + optional `destination` (node code, e.g. `lift-1`).
2. Backend calls Gemini Vision with a strict prompt: return JSON `{ text, arrows, gate, platform, summary }`. If the key is missing or Gemini fails -> 503, no fake result.
3. Backend matches the extracted text against `signboards` for that station (keyword overlap) to pick the nearest node — this is the passenger's location.
4. If `destination` is given, Dijkstra runs from that node to the destination node; steps are rendered in the requested language (via a second short Gemini call, or from the bundled step templates when Gemini is slow — the route itself always comes from the graph).
5. Response: `{ location, signboard, explanation, route: { steps[], totalSteps, accessible } }`. The app speaks `explanation` + each step.

## Journey planning

Lines are ordered station lists in `stations.json` / `journey` data. A journey is a line-graph search: same line -> direct; else find a shared interchange station (Civil Court: Purple/Aqua; Andheri: Line 1/Line 7; Ghatkopar: Line 1; Dadar: Line 3). Fare is a simple prototype estimate: base Rs 10 + Rs 5 per 3 stops, capped at Rs 60; minutes: 3 per stop + 5 for an interchange. These are estimates and are labelled as such in the UI.

## Accessibility rules (UI)

- Minimum touch target 72px tall on home buttons, 56px elsewhere; font size 20+ for body, 28+ for headings; black text on white / white on dark blue, high contrast only.
- Every screen has a large "Speak again" button and a large Back button.
- No screen requires reading to complete its main task.

## Design system

- **Colours:** navy `#0B1F4B` (primary / headers), blue `#2563EB` (routes, links, primary actions), amber `#F59E0B` (warnings, highlights), green `#16A34A` (success / pass), red `#DC2626` (errors / alerts). High contrast only — black text on white, white text on navy.
- **Cards:** 20px corner radius, generous padding, one clear action per card.
- **Touch targets:** minimum 64px tall everywhere (home-screen buttons are larger still — see Accessibility rules above).
- **Type:** body 20px+, headings 28px+. Every spoken step is one sentence, max ~15 words.

## What is intentionally not in the prototype

Live train arrivals, BLE beacons, ticketing/payment, all-station indoor maps, offline Gemini. See README.md.
