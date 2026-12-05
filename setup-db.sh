#!/bin/bash
# DrishtiMetro - start Postgres 18 and create + seed the drishtimetro database.
# Run from Terminal on this Mac:  bash ~/Desktop/DrishtiMetro/setup-db.sh
# The backend .env already has the right URL:
#   DATABASE_URL=postgres://pranitkolhe@localhost:5432/drishtimetro
# That URL only works when (1) Postgres is running, (2) the database exists,
# (3) schema.sql + seed.sql have been loaded. This script does all three.
set -e
cd ~/Desktop/DrishtiMetro

export PATH="/opt/homebrew/opt/postgresql@18/bin:/opt/homebrew/bin:$PATH"

echo "== Starting Postgres 18 (Homebrew) =="
brew services start postgresql@18 || pg_ctl -D /opt/homebrew/var/postgresql@18 -l /tmp/postgres.log start || true

echo "== Waiting for Postgres to accept connections =="
for i in 1 2 3 4 5 6 7 8 9 10; do
  if pg_isready -h localhost -p 5432; then break; fi
  sleep 2
 done
pg_isready -h localhost -p 5432

echo "== Creating database drishtimetro (if it does not exist) =="
createdb drishtimetro 2>/dev/null || echo "database drishtimetro already exists, continuing"

echo "== Loading schema + seed data =="
psql drishtimetro < backend/sql/schema.sql
psql drishtimetro < backend/sql/seed.sql

echo "== Verifying =="
psql drishtimetro -c "SELECT count(*) AS stations FROM stations;"
psql drishtimetro -c "SELECT count(*) AS nodes FROM nodes;"

echo ""
echo "DB is ready. Now restart the backend so it picks it up:"
echo "  cd ~/Desktop/DrishtiMetro/backend && npm run build && npm start"
echo "Then check:  curl http://localhost:4000/api/health"
echo "You should see: {\"ok\":true,\"geminiConfigured\":false,\"dbConfigured\":true}"
echo "(geminiConfigured stays false until you put a Gemini key in backend/.env)"
