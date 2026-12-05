# DrishtiMetro — AI-powered, multilingual indoor navigation for metro stations

![Prototype](https://img.shields.io/badge/status-prototype-amber) ![Expo SDK 58](https://img.shields.io/badge/Expo-SDK%2058-blue) ![Node 20+](https://img.shields.io/badge/Node-20%2B-green) ![PostgreSQL 18](https://img.shields.io/badge/PostgreSQL-18-blue) ![Gemini](https://img.shields.io/badge/Gemini-2.5%20Flash-orange)

> **Prototype · Expo SDK 58 · Node 20+ · PostgreSQL 18 · Gemini**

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
- **Website:** React 18 + Vite 5 + TypeScript, react-router-dom, axios. Same backend API as the mobile app.
- **Backend:** Node.js + Express + TypeScript, `pg` (PostgreSQL), `multer` (image upload), Google Gemini API.
- **Database:** PostgreSQL — stations, floors, nodes, edges, facilities, signboards. See `backend/sql/schema.sql` + `seed.sql`. The backend also works from the bundled `backend/src/data/stations.json` if Postgres is not running, so the demo never blocks on the database.

## Quick start for a friend

New here? You can go from clone to a working app in about 15 minutes. Full step-by-step checklist: **[docs/SETUP.md](docs/SETUP.md)**.

1. Clone the repo and install the backend: `cd backend && npm install`.
2. Copy `backend/.env.example` to `backend/.env` and add your Gemini API key.
3. Start Postgres and load the schema + seed (or run `bash setup-db.sh` on a Mac).
4. Start the backend: `npm run dev` — check `http://localhost:4000/api/health`.
5. Start the mobile app (`cd mobile && npx expo start`, scan the QR with Expo Go) or the website (`cd website && npm run dev`, open `http://localhost:5173`).

## Prerequisites

| Requirement | Version | Notes |
|---|---|---|
| Node.js | **22.13+** | Expo SDK 58 requirement. Check with `node --version`. |
| npm | ships with Node | |
| PostgreSQL | **18** | Optional for the demo (backend falls back to bundled JSON), recommended for the full DB mode. |
| Expo Go | **SDK 58** | On your phone, from the app store. |
| Google Gemini API key | — | Free key from [Google AI Studio](https://aistudio.google.com/app/apikey). Without it, Scan and Ask return 503 — they never fake an answer. |
| Wi-Fi | same network | Phone and Mac must be on the same Wi-Fi (LAN). The phone cannot reach the Mac's `localhost`. |

## How to run

### 0. Find your Mac LAN IP

```bash
ipconfig getifaddr en0
```

You will need this IP for the phone (mobile app and website-on-phone). It usually looks like `192.168.1.5`.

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

On a Mac, the quick way:

```bash
bash setup-db.sh
```

That starts Homebrew PostgreSQL 18, creates the `drishtimetro` database, and loads the schema + seed. Or do it by hand:

```bash
brew services start postgresql@18
createdb drishtimetro
psql drishtimetro < backend/sql/schema.sql
psql drishtimetro < backend/sql/seed.sql
# set DATABASE_URL=postgres://<your-mac-username>@localhost:5432/drishtimetro in backend/.env
```

On Windows: install PostgreSQL 18, then run the same `psql` commands and set `DATABASE_URL=postgres://postgres:<your-password>@localhost:5432/drishtimetro` in `backend/.env`.

### 3. Mobile app

```bash
cd mobile
npm install
cp .env.example .env
# edit .env: EXPO_PUBLIC_API_URL=http://<Mac-LAN-IP>:4000   (NOT localhost — the phone cannot reach the Mac's localhost)
npx expo start
```

Scan the QR code with Expo Go (SDK 58). First launch: pick a language by tapping the big button or by voice prompt; it is saved on the device.

> If `npm install` fails in `mobile/` with an `ERESOLVE` error, do a clean install — see Troubleshooting below. Do **not** use `--legacy-peer-deps`.

### 4. Website

```bash
cd website
npm install
cp .env.example .env
# on this laptop: VITE_API_URL=http://localhost:4000
# on your phone (same Wi-Fi): VITE_API_URL=http://<Mac-LAN-IP>:4000
npm run dev
```

The website runs on `http://localhost:5173`. On your phone, open `http://<Mac-LAN-IP>:5173` (start Vite with `npm run dev -- --host` so it listens on the LAN).

## Environment variables

| Variable | Where it lives | Example | Required? | What happens if missing |
|---|---|---|---|---|
| `PORT` | `backend/.env` | `4000` | No (defaults to 4000) | Backend still starts on port 4000. |
| `DATABASE_URL` | `backend/.env` | `postgres://<your-mac-username>@localhost:5432/drishtimetro` | No | Backend falls back to bundled `stations.json`; `/api/health` reports `dbConfigured: false`. Maps, routing and journey planning still work. |
| `GEMINI_API_KEY` | `backend/.env` | *(your key — never commit it)* | Yes, for Scan/Ask | `/api/scan` and `/api/ask` return HTTP 503 `gemini_unavailable`. No fake answers. |
| `GEMINI_MODEL` | `backend/.env` | `gemini-2.5-flash` | No (defaults to `gemini-2.5-flash`) | Backend uses `gemini-2.5-flash`. |
| `EXPO_PUBLIC_API_URL` | `mobile/.env` | `http://<Mac-LAN-IP>:4000` | Yes | The app cannot reach the backend. Use the Mac LAN IP (`ipconfig getifaddr en0`), **not** `localhost` — the phone cannot reach the Mac's localhost. |
| `VITE_API_URL` | `website/.env` | `http://localhost:4000` | Yes | The website cannot reach the backend. Use `http://localhost:4000` on the laptop, `http://<Mac-LAN-IP>:4000` when opening the site from your phone. |

Never put a real key in a `.env.example` file — those are committed to the repo. Real keys go only in `.env` files, which are git-ignored.

## How to get a Gemini API key

1. Go to [Google AI Studio — API keys](https://aistudio.google.com/app/apikey).
2. Sign in with a Google account and click **Create API key**.
3. Copy the key and paste it into `backend/.env` as `GEMINI_API_KEY=<your key>`.
4. Restart the backend. Check `GET /api/health` — `geminiConfigured` should now be `true`.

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

## Troubleshooting

| Problem | Cause | Fix |
|---|---|---|
| `npm install` in `mobile/` fails with `ERESOLVE` | Mixed Expo SDK 54/58 package versions | Clean install — do **not** use `--legacy-peer-deps`: `rm -rf node_modules package-lock.json && npx expo install && npm install` (or run `bash setup-mobile.sh`). |
| `/api/health` shows `dbConfigured: false` | Postgres not running, or the `drishtimetro` database / schema not created | Start Postgres and load the DB: on a Mac run `bash setup-db.sh`; by hand: `brew services start postgresql@18`, `createdb drishtimetro`, then `psql drishtimetro < backend/sql/schema.sql` and `psql drishtimetro < backend/sql/seed.sql`. Check `DATABASE_URL` in `backend/.env`. |
| `/api/health` shows `geminiConfigured: false` | `GEMINI_API_KEY` is empty in `backend/.env` | Get a key at https://aistudio.google.com/app/apikey, put it in `backend/.env`, restart the backend. |
| Scan / Ask return 503 `gemini_unavailable` | No Gemini key (see above) | Same fix — add the key and restart. This is honest behaviour, not a bug: the API never fakes a Gemini answer. |
| Phone cannot reach the backend | App/website is pointing at `localhost` | The phone cannot reach the Mac's `localhost`. Use the Mac LAN IP: run `ipconfig getifaddr en0` on the Mac, then set `EXPO_PUBLIC_API_URL=http://<that-IP>:4000` in `mobile/.env` (and `VITE_API_URL=http://<that-IP>:4000` for the website on the phone). Phone and Mac must be on the same Wi-Fi. |
| Expo Go says the SDK version does not match | Expo Go is older/newer than the project | Update Expo Go to SDK 58, matching the project. |
| Website works on the laptop but not on the phone | Vite only listens on `localhost` by default | Start it with `npm run dev -- --host` and open `http://<Mac-LAN-IP>:5173` on the phone. |

## Prototype vs not done

**Done in this prototype:** voice-first UI in 3 languages, Gemini signboard reading + multilingual answers, Dijkstra routing on a real station graph (steps + accessible flag), indoor maps for 5 stations, journey planning for Pune + Mumbai lines listed above, Postgres schema + seed, honest unavailable state when Gemini/DB is down.

**Not done (deliberately out of prototype scope):** live train tracking / real-time arrivals, real BLE-beacon indoor positioning (location is set by signboard scan, QR/landmark choice, or manual node pick), ticket booking/payment, live GPS inside a station, all-station indoor maps, offline Gemini (needs network).

## Project layout

```
DrishtiMetro/
  README.md  docs/ARCHITECTURE.md  docs/SETUP.md
  setup-db.sh  setup-mobile.sh
  mobile/    Expo app (app/, src/)
  backend/   Express + TypeScript (src/, sql/, Dockerfile)
  website/   React + Vite website (src/, same backend API)
  .gitignore
```

See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) for the system design, data model and API flows, and [docs/SETUP.md](docs/SETUP.md) for the full clone-to-running checklist.

## What is NOT in the repo

These are never committed — they are local to each machine, or generated:

- `.env` files (real API keys and database passwords live here — see `.env.example` for the shape)
- `node_modules/` (installed with `npm install`)
- `dist/` and `.expo/` (build output)
- API keys, passwords, certificates, uploaded photos

`package-lock.json` and `.env.example` files **are** committed on purpose — the lockfile pins exact versions, and the examples document every variable without any real secret.
