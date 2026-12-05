# DrishtiMetro — AI-powered, multilingual indoor navigation for metro stations

A voice-first assistant for visually impaired passengers, senior citizens, and passengers facing language barriers in Pune Metro and Mumbai Metro.

Passengers photograph a signboard, ask a question in Marathi, Hindi or English, and get simple spoken step-by-step guidance — like Google Maps, but for *inside* the station.

## What this prototype does

- **Scan Signboard:** photo -> Google Gemini Vision reads the text, arrows, gate and platform numbers -> matches the board to a location in that station -> explains it in the passenger's language -> gives a spoken route to the chosen destination.
- **Talk / Ask:** ask in Marathi, Hindi or English (text or voice). Gemini answers in simple sentences, max ~15 words per spoken step.
- **Navigate (indoor map):** floor switcher Street / Concourse / Platform, you-are-here dot, blue route line. Tap Lift, Exit Gate, Platform, Toilet or Help Desk to route to it. Directions are in steps + landmarks, never compass directions.
- **Journey planner:** From station -> To station, line, interchange, stops, time, fare.
- **Help:** one-tap Help Desk route + spoken emergency guidance.
- No login. Huge buttons, high contrast, large text. All UI strings in Marathi / Hindi / English.

## Fully mapped stations (prototype)

- Pune: **Civil Court** (Purple + Aqua interchange), **Shivaji Nagar**, **Swargate**
- Mumbai: **Andheri** (Line 1 + Line 7), **Ghatkopar**

Other stations on the Pune Purple/Aqua lines and Mumbai Lines 1, 2A, 3, 7 are present for journey planning with basic data only (no indoor map yet).

## Tech stack

- **Mobile:** Expo SDK 58, expo-router, React 19.3.1, React Native 0.88.1, TypeScript. `expo-camera`, `expo-image-picker`, `expo-speech`.
- **Backend:** Node.js + Express + TypeScript, `pg` (PostgreSQL), `multer` (image upload), Google Gemini API.
- **Database:** PostgreSQL — stations, floors, nodes, edges, facilities, signboards. See `backend/sql/schema.sql` + `seed.sql`. The backend also works from the bundled `backend/src/data/stations.json` if Postgres is not running, so the demo never blocks on the database.

## How to run

### 0. Prerequisites

- Node.js 22.13+ (Expo SDK 58 requirement), npm, PostgreSQL 15+ (optional for the demo, required for the full DB mode), Expo Go SDK 58 on your phone, a Google Gemini API key.
- The phone and the Mac must be on the same Wi-Fi (LAN). Find the Mac LAN IP, e.g. `ipconfig getifaddr en0`.

### 1. Backend

```bash
cd backend
npm install
cp .env.example .env
# edit .env: set GEMINI_API_KEY, GEMINI_MODEL=gemini-2.5-flash, DATABASE_URL if using Postgres
npm run build
npm start
# or: npm run dev
```

Backend runs on `http://localhost:4000` (PORT in `.env`). Health check: `GET /api/health`.

If `GEMINI_API_KEY` is missing, `/api/scan` and `/api/ask` return HTTP 503 with `{"error":"gemini_unavailable", ...}` and a clear message in the requested language. They never return a fake Gemini answer.

### 2. Database (optional for demo, recommended)

```bash
createdb drishtimetro
psql drishtimetro < backend/sql/schema.sql
psql drishtimetro < backend/sql/seed.sql
# set DATABASE_URL=postgres://<user>@localhost:5432/drishtimetro in backend/.env
```

### 3. Mobile app

```bash
cd mobile
npm install
cp .env.example .env
# edit .env: EXPO_PUBLIC_API_URL=http://<Mac-LAN-IP>:4000   (NOT localhost — the phone cannot reach the Mac's localhost)
npx expo start
```

Scan the QR code with Expo Go (SDK 58). First launch: pick a language by tapping the big button or by voice prompt; it is saved on the device.

## API (backend, port 4000)

| Method | Path | Body | Returns |
|---|---|---|---|
| GET | /api/health | — | `{ ok, geminiConfigured, dbConfigured }` |
| GET | /api/stations | — | station list |
| GET | /api/stations/:id | — | one station |
| GET | /api/stations/:id/map | — | floors, nodes, edges, facilities |
| POST | /api/scan | multipart `image`, `stationId`, `language`, `destination?` | location, signboard text, explanation, route steps |
| POST | /api/ask | `{ question, language, stationId? }` | answer in that language |
| POST | /api/navigate | `{ stationId, fromNodeId, toNodeId, language }` | step-by-step route |
| POST | /api/journey | `{ fromStationId, toStationId, language }` | line(s), interchange, stops, minutes, fare |

## Prototype vs not done

**Done in this prototype:** voice-first UI in 3 languages, Gemini signboard reading + multilingual answers, Dijkstra routing on a real station graph (steps + accessible flag), indoor maps for 5 stations, journey planning for Pune + Mumbai lines listed above, Postgres schema + seed, honest unavailable state when Gemini/DB is down.

**Not done (deliberately out of prototype scope):** live train tracking / real-time arrivals, real BLE-beacon indoor positioning (location is set by signboard scan, QR/landmark choice, or manual node pick), ticket booking/payment, live GPS inside a station, all-station indoor maps, offline Gemini (needs network).

## Project layout

```
DrishtiMetro/
  README.md  docs/ARCHITECTURE.md
  mobile/    Expo app (app/, src/)
  backend/   Express + TypeScript (src/, sql/, Dockerfile)
  .gitignore
```
