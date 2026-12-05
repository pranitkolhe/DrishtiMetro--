# DrishtiMetro — Website

Voice-first indoor navigation for Pune and Mumbai Metro stations.
Scan a signboard, ask in Marathi / Hindi / English, and hear simple
step-by-step guidance. This is the **website** — a separate codebase from
the Expo mobile app (`../mobile/`), but it talks to the **same backend**
(`../backend/`, port 4000) and uses the same stations, routes and design.

## Run it

First start the backend (once, in another terminal):

```bash
cd ~/Desktop/DrishtiMetro/backend
npm install
cp .env.example .env   # set GEMINI_API_KEY in .env
npm run build
npm start              # listens on http://localhost:4000
```

Then the website:

```bash
cd ~/Desktop/DrishtiMetro/website
npm install
cp .env.example .env
npm run dev            # http://localhost:5173
```

### Testing on your phone

1. Make sure the phone and the Mac are on the same Wi-Fi.
2. Find the Mac LAN IP: `ipconfig getifaddr en0`
3. In `website/.env` set `VITE_API_URL=http://<Mac-LAN-IP>:4000`
4. Restart the dev server with host mode and open it on the phone:
   ```bash
   npm run dev -- --host
   # open http://<Mac-LAN-IP>:5173 on the phone
   ```
   Do **not** use `localhost` in `VITE_API_URL` for phone testing —
   `localhost` on the phone means the phone itself, not the Mac.

## Features (same as the app)

- Home: language picker (Marathi / Hindi / English, saved in localStorage),
  3 huge buttons — Scan Signboard, Talk / Ask, Navigate — plus Journey and Help.
- Scan: take a photo / upload a signboard photo, `POST /api/scan`.
  Gemini reads it, explains it in your language, and routes you onward
  if you pick a destination.
- Ask: type or speak a question, `POST /api/ask`, answer spoken aloud
  with browser SpeechSynthesis (mr-IN / hi-IN / en-IN).
- Navigate: pick a station and a destination (Lift, Exit Gate, Platform,
  Toilet, Help Desk), floor switcher Street / Concourse / Platform,
  indoor SVG map with you-are-here and a blue route line,
  `POST /api/navigate`.
- Journey: From / To station, `POST /api/journey` — line, change, stops,
  minutes, estimated fare.
- No login. Directions are short steps with landmarks, about 15 words max
  per spoken step.

## Honest failures

If the backend has no Gemini key, `/api/scan` and `/api/ask` return
HTTP 503 `gemini_unavailable` and the site shows that message in your
language. It never invents a fake signboard reading. Routing and journey
planning work without Gemini.

## Not verified yet

No `npm install` / `npm run build` / `npm run dev` was run while building
this — the Mac has no shell runner for Muse. Run `npm install` then
`npm run typecheck` in `website/` first and fix any version mismatch it
reports before trusting a clean build.
