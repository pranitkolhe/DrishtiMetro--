import { Router } from 'express';
import { getStation, listStations } from '../lib/stations';

const router = Router();

router.get('/', async (_req, res, next) => {
  try {
    const stations = await listStations();
    res.json(stations.map((s) => ({ id: s.id, name: s.name, city: s.city, lines: s.lines, hasIndoorMap: s.hasIndoorMap })));
  } catch (e) { next(e); }
});

router.get('/:id', async (req, res, next) => {
  try {
    const station = await getStation(req.params.id);
    if (!station) return res.status(404).json({ error: 'station_not_found', message: 'Station not found' });
    res.json({ id: station.id, name: station.name, city: station.city, lines: station.lines, hasIndoorMap: station.hasIndoorMap });
  } catch (e) { next(e); }
});

router.get('/:id/map', async (req, res, next) => {
  try {
    const station = await getStation(req.params.id);
    if (!station) return res.status(404).json({ error: 'station_not_found', message: 'Station not found' });
    if (!station.hasIndoorMap) return res.status(404).json({ error: 'map_not_available', message: 'Indoor map is not available for this station yet' });
    res.json({ id: station.id, name: station.name, nodes: station.nodes, edges: station.edges });
  } catch (e) { next(e); }
});

export default router;
