# DrishtiMetro backend

Node.js + Express + TypeScript. Gemini Vision reads signboards; a station graph (Dijkstra) routes the passenger; Postgres stores the same station data (optional for the demo).

## Run

```bash
npm install
cp .env.example .env   # set GEMINI_API_KEY (required for /api/scan and /api/ask)
npm run build
npm start              # or: npm run dev
```

Runs on `http://localhost:4000`. `GET /api/health` returns `{ ok, geminiConfigured, dbConfigured }`.

## Behaviour when Gemini is missing

If `GEMINI_API_KEY` is not set, `POST /api/scan` and `POST /api/ask` return HTTP 503:

```json
{ "error": "gemini_unavailable", "message": "..." }
```

They never return a fake Gemini answer. Routing (`/api/navigate`, `/api/journey`, `/api/stations`) works without Gemini because it uses the station graph only.

## Database

```bash
createdb drishtimetro
psql drishtimetro < sql/schema.sql
psql drishtimetro < sql/seed.sql
```

Set `DATABASE_URL` in `.env`. Without it, the backend uses `src/data/stations.json`.
