-- DrishtiMetro — PostgreSQL schema
-- Run: psql drishtimetro < backend/sql/schema.sql

CREATE TABLE IF NOT EXISTS stations (
  id TEXT PRIMARY KEY,
  code TEXT NOT NULL UNIQUE,
  name_en TEXT NOT NULL,
  name_mr TEXT,
  name_hi TEXT,
  city TEXT NOT NULL CHECK (city IN ('Pune', 'Mumbai')),
  lines TEXT[] NOT NULL DEFAULT '{}',
  has_indoor_map BOOLEAN NOT NULL DEFAULT FALSE
);

CREATE TABLE IF NOT EXISTS floors (
  id TEXT PRIMARY KEY,
  station_id TEXT NOT NULL REFERENCES stations(id) ON DELETE CASCADE,
  code TEXT NOT NULL CHECK (code IN ('street', 'concourse', 'platform')),
  name_en TEXT NOT NULL,
  level INTEGER NOT NULL,
  UNIQUE (station_id, code)
);

CREATE TABLE IF NOT EXISTS nodes (
  id TEXT PRIMARY KEY,
  station_id TEXT NOT NULL REFERENCES stations(id) ON DELETE CASCADE,
  floor_id TEXT NOT NULL REFERENCES floors(id) ON DELETE CASCADE,
  code TEXT NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('entry_gate','exit_gate','ticket_counter','lift','escalator','stairs','platform','toilet','help_desk','concourse')),
  name_en TEXT NOT NULL,
  name_mr TEXT,
  name_hi TEXT,
  x INTEGER NOT NULL CHECK (x BETWEEN 0 AND 100),
  y INTEGER NOT NULL CHECK (y BETWEEN 0 AND 100),
  UNIQUE (station_id, code)
);

CREATE TABLE IF NOT EXISTS edges (
  id SERIAL PRIMARY KEY,
  station_id TEXT NOT NULL REFERENCES stations(id) ON DELETE CASCADE,
  from_node_id TEXT NOT NULL REFERENCES nodes(id) ON DELETE CASCADE,
  to_node_id TEXT NOT NULL REFERENCES nodes(id) ON DELETE CASCADE,
  steps INTEGER NOT NULL CHECK (steps > 0),
  accessible BOOLEAN NOT NULL DEFAULT TRUE,
  CHECK (from_node_id <> to_node_id),
  UNIQUE (station_id, from_node_id, to_node_id)
);

CREATE TABLE IF NOT EXISTS facilities (
  id SERIAL PRIMARY KEY,
  station_id TEXT NOT NULL REFERENCES stations(id) ON DELETE CASCADE,
  node_id TEXT NOT NULL REFERENCES nodes(id) ON DELETE CASCADE,
  kind TEXT NOT NULL CHECK (kind IN ('lift','escalator','accessible_toilet','help_desk','ticket_counter')),
  name_en TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS signboards (
  id SERIAL PRIMARY KEY,
  station_id TEXT NOT NULL REFERENCES stations(id) ON DELETE CASCADE,
  node_id TEXT NOT NULL REFERENCES nodes(id) ON DELETE CASCADE,
  text_en TEXT NOT NULL,
  text_mr TEXT,
  text_hi TEXT,
  hint_en TEXT
);

CREATE INDEX IF NOT EXISTS idx_nodes_station ON nodes(station_id);
CREATE INDEX IF NOT EXISTS idx_edges_station ON edges(station_id);
CREATE INDEX IF NOT EXISTS idx_signboards_station ON signboards(station_id);
