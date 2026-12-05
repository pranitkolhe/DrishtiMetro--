import { Router } from 'express';
import { stepsInLanguage, geminiConfigured } from '../lib/gemini';
import { bestRoute } from '../lib/graph';
import { getStation } from '../lib/stations';

const router = Router();

// POST /api/navigate — { stationId, fromNodeId, toNodeId, language }
router.post('/', async (req, res, next) => {
  try {
    const { stationId, fromNodeId, toNodeId } = req.body as { stationId: string; fromNodeId: string; toNodeId: string };
    const language = ['mr', 'hi', 'en'].includes(String(req.body.language)) ? String(req.body.language) : 'en';
    const station = await getStation(String(stationId ?? ''));
    if (!station) return res.status(404).json({ error: 'station_not_found', message: 'Station not found' });
    const from = station.nodes.find((n) => n.id === fromNodeId);
    const to = station.nodes.find((n) => n.id === toNodeId);
    if (!from || !to) return res.status(404).json({ error: 'node_not_found', message: 'Start or destination place not found in this station' });
    const r = bestRoute(station.edges, from.id, to.id);
    if (!r) return res.status(404).json({ error: 'no_route', message: 'No route found between these two places' });
    const names = r.path.map((id) => station.nodes.find((n) => n.id === id)?.name ?? id);
    let steps: string[];
    if (geminiConfigured()) {
      try { steps = await stepsInLanguage(names, language, to.name); }
      catch { steps = names.slice(1).map((n, i) => `Step ${i + 1}: go to ${n}.`); }
    } else {
      steps = names.slice(1).map((n, i) => `Step ${i + 1}: go to ${n}.`);
    }
    res.json({ fromName: from.name, toName: to.name, steps, totalSteps: r.totalSteps, accessible: r.accessible, path: r.path });
  } catch (e) { next(e); }
});

export default router;
