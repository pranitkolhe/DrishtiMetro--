# DrishtiMetro — Setup guide (clone to running)

A checklist for a friend who just cloned this repo. Follow it top to bottom; each step ends with a check so you know it worked before moving on.

## 0. What you need first

| Requirement | Version | How to check |
|---|---|---|
| Node.js | **22.13+** (Expo SDK 58 needs it) | `node --version` |
| npm | ships with Node | `npm --version` |
| PostgreSQL | **18** | `psql --version` (optional for the demo, recommended) |
| Expo Go app | **SDK 58** | App store on your phone |
| Google Gemini API key | free | https://aistudio.google.com/app/apikey |
| Wi-Fi | phone + computer on the same network | — |

## 1. Clone the repo

```bash
git clone <repo-url>
cd DrishtiMetro
```

Check: you should see `README.md`, `backend/`, `mobile/`, `website/`, `docs/` and `setup-db.sh` / `setup-mobile.sh`.

## 2. Find your computer's LAN IP

On a Mac:

```bash
ipconfig getifaddr en0
```

On Windows:

```powershell
ipconfig
```

Look for the IPv4 address (usually `192.168.x.x`). Write it down — your phone needs it in steps 6 and 7. Your phone **cannot** reach `localhost` on your computer.

## 3. Backend — install and configure

```bash
cd backend
npm install
cp .env.example .env
```

Now edit `backend/.env` and set:

- `GEMINI_API_KEY` — your key from https://aistudio.google.com/app/apikey. Without it, Scan and Ask return 503 (they never fake an answer).
- `GEMINI_MODEL=gemini-2.5-flash` (already in the example).
- `DATABASE_URL` — only if you are using Postgres (step 4). On a Mac with Homebrew Postgres: `postgres://<your-mac-username>@localhost:5432/drishtimetro` (no password — local trust auth). On Windows: `postgres://postgres:<your-password>@localhost:5432/drishtimetro`.

Check: `npm install` finishes without errors and `backend/.env` exists.

## 4. Database — Postgres (recommended, optional for the demo)

The backend works without Postgres — it falls back to the bundled `backend/src/data/stations.json` — but the full DB mode is recommended.

### On a Mac (quick way)

```bash
cd ..   # back to the repo root
bash setup-db.sh
```

That starts Homebrew PostgreSQL 18, creates the `drishtimetro` database, and loads the schema + seed data.

### On a Mac (by hand)

```bash
brew services start postgresql@18
createdb drishtimetro
psql drishtimetro < backend/sql/schema.sql
psql drishtimetro < backend/sql/seed.sql
```

### On Windows

1. Install PostgreSQL 18 from https://www.postgresql.org/download/windows/ (remember the password you set for the `postgres` user).
2. In `backend/.env`, set `DATABASE_URL=postgres://postgres:<your-password>@localhost:5432/drishtimetro`.
3. Then run the same commands (from the repo root, in a terminal where `psql` is on PATH — the installer can add it):

```powershell
createdb -U postgres drishtimetro
psql -U postgres -d drishtimetro -f backend/sql/schema.sql
psql -U postgres -d drishtimetro -f backend/sql/seed.sql
```

Check: `psql drishtimetro -c "SELECT count(*) FROM stations;"` returns 5 or more rows.

## 5. Backend — start it and check health

```bash
cd backend
npm run dev
```

In another terminal, run:

```bash
curl http://localhost:4000/api/health
```

You should get something like:

```json
{ "ok": true, "geminiConfigured": true, "dbConfigured": true }
```

What the fields mean:

| Field | `true` means | `false` means |
|---|---|---|
| `ok` | Backend is up | Backend is not running — check the terminal for errors |
| `geminiConfigured` | `GEMINI_API_KEY` is set | Key missing/empty in `backend/.env` — Scan and Ask will return 503 `gemini_unavailable`. Get a key at https://aistudio.google.com/app/apikey, add it, restart the backend. |
| `dbConfigured` | Postgres is reachable and the DB is loaded | Postgres not running, DB not created, or `DATABASE_URL` wrong — run step 4 again. The app still works from bundled JSON data, but `dbConfigured: false` tells you the DB is not in use. |

Check: `ok: true`. `geminiConfigured` and `dbConfigured` should both be `true` for the full experience.

## 6. Mobile app — Expo

```bash
cd mobile
npm install
cp .env.example .env
```

Edit `mobile/.env` and set:

```bash
EXPO_PUBLIC_API_URL=http://<your-LAN-IP-from-step-2>:4000
```

**Not** `localhost` — your phone cannot reach your computer's `localhost`.

Then:

```bash
npx expo start
```

Scan the QR code with Expo Go (SDK 58) on your phone. First launch: pick a language by tapping the big button or by voice prompt; it is saved on the device.

Check: the home screen shows the 3 big buttons (Scan / Talk / Navigate) and the Backend Connection panel reports the backend as reachable.

> If `npm install` fails with `ERESOLVE`, do a clean install — do **not** use `--legacy-peer-deps`:
>
> ```bash
> rm -rf node_modules package-lock.json
> npx expo install
> npm install
> ```
>
> Or on a Mac, run `bash setup-mobile.sh` from the repo root.

## 7. Website

```bash
cd website
npm install
cp .env.example .env
```

Edit `website/.env`:

- On your computer (desktop dev): `VITE_API_URL=http://localhost:4000`
- To open the site from your phone: `VITE_API_URL=http://<your-LAN-IP-from-step-2>:4000`

Then:

```bash
npm run dev
```

The site runs on `http://localhost:5173`. On your phone, open `http://<your-LAN-IP>:5173` — start Vite with `npm run dev -- --host` so it listens on the LAN, not just `localhost`.

Check: the home page loads and the Backend Connection panel can reach the backend.

## 8. Try it end to end

1. Open the app (or website) and pick a station, e.g. Civil Court.
2. Tap **Navigate** and route to the Lift — you should get step-by-step directions.
3. Tap **Talk / Ask** and ask a question in Marathi, Hindi or English.
4. Tap **Scan Signboard** and photograph a signboard (needs a Gemini key).

If Scan/Ask say the service is unavailable, check `/api/health` first — `geminiConfigured` will tell you whether the key is the problem.

## Common errors

| Error / symptom | Likely cause | Fix |
|---|---|---|
| `ERESOLVE` on `npm install` in `mobile/` | Mixed Expo SDK 54/58 versions | Clean install: `rm -rf node_modules package-lock.json && npx expo install && npm install`. Never `--legacy-peer-deps`. |
| `dbConfigured: false` | Postgres not running / DB not created / wrong `DATABASE_URL` | Mac: `bash setup-db.sh`. Windows: start the PostgreSQL service, re-run the `createdb` + `psql` commands in step 4, check `DATABASE_URL`. |
| `geminiConfigured: false` | `GEMINI_API_KEY` empty in `backend/.env` | Add the key from https://aistudio.google.com/app/apikey and restart the backend. |
| Scan / Ask return 503 `gemini_unavailable` | No Gemini key | Same as above. This is honest behaviour — the API never fakes an answer. |
| Phone cannot reach the backend | App/website points at `localhost` | Use the LAN IP from step 2 in `EXPO_PUBLIC_API_URL` / `VITE_API_URL`. Phone and computer must be on the same Wi-Fi. |
| Website works on laptop, not on phone | Vite listens on `localhost` only | Start with `npm run dev -- --host` and open `http://<LAN-IP>:5173`. |
| Expo Go SDK mismatch | Expo Go version ≠ SDK 58 | Update Expo Go to SDK 58. |
| `port 4000 already in use` | Backend already running | Stop the other backend process, or change `PORT` in `backend/.env`. |
| `psql: command not found` (Mac) | Postgres not on PATH | Homebrew Postgres 18 lives at `/opt/homebrew/Cellar/postgresql@18/...` — use `brew services start postgresql@18` and the full `psql` path, or add Homebrew's `bin` to PATH. |
