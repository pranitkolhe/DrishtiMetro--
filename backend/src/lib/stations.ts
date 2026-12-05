import { readFileSync } from 'fs';
import path from 'path';
import { Pool } from 'pg';

// Station data: Postgres when DATABASE_URL is set and reachable, otherwise the
// bundled JSON file (same data). The JSON fallback keeps the demo working
// without a database; /api/health reports which source is live.

export interface StationNode { id: string; floor: string; type: string; name: string; x: number; y: number }
export interface StationEdge { from: string; to: string; steps: number; accessible: boolean }
export interface Station {
  id: string; name: string; city: string; lines: string[]; hasIndoorMap: boolean;
  nodes: StationNode[]; edges: StationEdge[];
  signboards?: { nodeId: string; text: string; hint: string }[];
}
export interface JourneyLine { name: string; city: string; stations: string[] }
interface StationData { stations: Station[]; journeyLines: JourneyLine[] }

let pool: Pool | null = null;
let dbLive = false;
export const dbConfigured = () => dbLive;

function loadJson(): StationData {
  const file = path.join(__dirname, '..', 'data', 'stations.json');
  return JSON.parse(readFileSync(file, 'utf8')) as StationData;
}

export async function initDb(): Promise<void> {
  if (!process.env.DATABASE_URL) return;
  try {
    pool = new Pool({ connectionString: process.env.DATABASE_URL });
    await pool.query('SELECT 1');
    dbLive = true;
  } catch {
    pool = null; dbLive = false;
  }
}

export async function listStations(): Promise<Station[]> {
  if (dbLive && pool) {
    const { rows } = await pool.query('SELECT id, name_en AS name, city, lines, has_indoor_map AS "hasIndoorMap" FROM stations ORDER BY city, name_en');
    const data = loadJson();
    return rows.map((r: { id: string; name: string; city: string; lines: string[]; hasIndoorMap: boolean }) => {
      const full = data.stations.find((s) => s.id === r.id);
      return { ...r, nodes: full?.nodes ?? [], edges: full?.edges ?? [], signboards: full?.signboards ?? [] };
    });
  }
  return loadJson().stations;
}

export async function getStation(id: string): Promise<Station | undefined> {
  const all = await listStations();
  return all.find((s) => s.id === id);
}

export async function getStationByName(name: string): Promise<Station | undefined> {
  const all = await listStations();
  return all.find((s) => s.name.toLowerCase() === name.toLowerCase());
}

export async function listJourneyLines(): Promise<JourneyLine[]> {
  return loadJson().journeyLines;
}

/** Match scanned signboard text to the nearest node, by keyword overlap with known boards. */
export function matchSignboardToNode(station: Station, boardText: string): StationNode | null {
  const words = new Set(boardText.toLowerCase().replace(/[^a-z0-9 ]/g, ' ').split(/\s+/).filter((w) => w.length > 2));
  let best: StationNode | null = null; let bestScore = 0;
  for (const board of station.signboards ?? []) {
    const boardWords = board.text.toLowerCase().split(/\s+/);
    const score = boardWords.filter((w) => words.has(w)).length + (board.hint ? 0 : 0);
    if (score > bestScore) {
      const node = station.nodes.find((n) => n.id === board.nodeId);
      if (node) { best = node; bestScore = score; }
    }
  }
  // Fallback: gate / platform words in the board text.
  if (!best) {
    const lower = boardText.toLowerCase();
    const node = station.nodes.find((n) => lower.includes(n.name.toLowerCase().split(' - ')[0].toLowerCase()));
    if (node) best = node;
  }
  return best;
}
