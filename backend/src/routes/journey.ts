import { Router } from 'express';
import { listJourneyLines } from '../lib/stations';

const router = Router();

function findLine(lines: { name: string; stations: string[] }[], station: string) {
  return lines.filter((l) => l.stations.some((s) => s.toLowerCase() === station.toLowerCase()));
}

// POST /api/journey — { fromStationId, toStationId, language }
// fromStationId / toStationId are station NAMES here (journey lines are name lists).
router.post('/', async (req, res, next) => {
  try {
    const from = String(req.body.fromStationId ?? '').trim();
    const to = String(req.body.toStationId ?? '').trim();
    if (!from || !to) return res.status(400).json({ error: 'stations_required', message: 'Please choose a From station and a To station.' });
    if (from.toLowerCase() === to.toLowerCase()) return res.status(400).json({ error: 'same_station', message: 'From and To stations are the same.' });
    const lines = await listJourneyLines();
    const fromLines = findLine(lines, from);
    const toLines = findLine(lines, to);
    if (!fromLines.length || !toLines.length) return res.status(404).json({ error: 'station_not_found', message: 'One of these stations is not on the Pune or Mumbai metro lines in this prototype.' });

    // Direct: a line containing both stations.
    const direct = fromLines.find((l) => toLines.some((t) => t.name === l.name));
    if (direct) {
      const a = direct.stations.findIndex((s) => s.toLowerCase() === from.toLowerCase());
      const b = direct.stations.findIndex((s) => s.toLowerCase() === to.toLowerCase());
      const stops = Math.abs(b - a);
      const minutes = stops * 3;
      const fareRs = Math.min(60, 10 + Math.ceil(stops / 3) * 5);
      return res.json({ from, to, line: direct.name, changeAt: null, secondLine: null, stops, minutes, fareRs, summary: `Take the ${direct.name} line from ${from} to ${to}. ${stops} stops, about ${minutes} minutes. Fare about Rs ${fareRs}.` });
    }
    // One interchange: a station present on one from-line and one to-line.
    for (const fl of fromLines) {
      for (const tl of toLines) {
        const change = fl.stations.find((s) => tl.stations.some((t) => t.toLowerCase() === s.toLowerCase()));
        if (change) {
          const a = fl.stations.findIndex((s) => s.toLowerCase() === from.toLowerCase());
          const c1 = fl.stations.findIndex((s) => s.toLowerCase() === change.toLowerCase());
          const c2 = tl.stations.findIndex((s) => s.toLowerCase() === change.toLowerCase());
          const b = tl.stations.findIndex((s) => s.toLowerCase() === to.toLowerCase());
          const stops = Math.abs(c1 - a) + Math.abs(b - c2);
          const minutes = stops * 3 + 5;
          const fareRs = Math.min(60, 10 + Math.ceil(stops / 3) * 5);
          return res.json({ from, to, line: fl.name, changeAt: change, secondLine: tl.name, stops, minutes, fareRs, summary: `Take the ${fl.name} line from ${from} to ${change}. Change there to the ${tl.name} line, then go to ${to}. ${stops} stops, about ${minutes} minutes. Fare about Rs ${fareRs}.` });
        }
      }
    }
    return res.status(404).json({ error: 'no_route', message: 'No direct or one-change route found between these stations in this prototype.' });
  } catch (e) { next(e); }
});

export default router;
