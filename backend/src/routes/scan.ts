import { Router } from 'express';
import multer from 'multer';
import { explainSignboard, geminiConfigured, readSignboard, stepsInLanguage } from '../lib/gemini';
import { bestRoute } from '../lib/graph';
import { getStation, matchSignboardToNode } from '../lib/stations';

const router = Router();
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 8 * 1024 * 1024 } });

const UNAVAILABLE: Record<string, string> = {
  mr: 'सेवा सध्या उपलब्ध नाही. कृपया मदत केंद्राशी संपर्क साधा.',
  hi: 'सेवा अभी उपलब्ध नहीं है। कृपया सहायता केंद्र से संपर्क करें।',
  en: 'Service is not available right now. Please contact the Help Desk.',
};

// POST /api/scan — multipart image + stationId + language + destination?
router.post('/', upload.single('image'), async (req, res, next) => {
  try {
    const language = ['mr', 'hi', 'en'].includes(String(req.body.language)) ? String(req.body.language) : 'en';
    if (!geminiConfigured()) {
      return res.status(503).json({ error: 'gemini_unavailable', message: UNAVAILABLE[language] });
    }
    if (!req.file) return res.status(400).json({ error: 'image_required', message: 'Please upload a photo of a signboard.' });
    const station = await getStation(String(req.body.stationId ?? ''));
    if (!station) return res.status(404).json({ error: 'station_not_found', message: 'Station not found' });

    let reading;
    try {
      reading = await readSignboard(req.file.buffer.toString('base64'), req.file.mimetype || 'image/jpeg', station.name);
    } catch (e) {
      return res.status(503).json({ error: 'gemini_unavailable', message: UNAVAILABLE[language] });
    }
    const locationNode = matchSignboardToNode(station, `${reading.text} ${reading.summary}`);
    let explanation: string;
    try { explanation = await explainSignboard(reading, language, station.name); }
    catch { explanation = reading.summary; }

    let route = null;
    const destination = String(req.body.destination ?? '');
    if (destination && locationNode) {
      const destNode = station.nodes.find((n) => n.id === destination);
      if (destNode) {
        const r = bestRoute(station.edges, locationNode.id, destNode.id);
        if (r) {
          const names = r.path.map((id) => station.nodes.find((n) => n.id === id)?.name ?? id);
          let steps: string[];
          try { steps = await stepsInLanguage(names, language, destNode.name); }
          catch { steps = names.slice(1).map((n, i) => `Step ${i + 1}: go to ${n}.`); }
          route = { steps, totalSteps: r.totalSteps, accessible: r.accessible, destinationName: destNode.name };
        }
      }
    }
    res.json({
      location: locationNode ? { nodeId: locationNode.id, nodeName: locationNode.name, floor: locationNode.floor } : null,
      signboard: reading,
      explanation,
      route,
    });
  } catch (e) { next(e); }
});

export default router;
