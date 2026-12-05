import { Router } from 'express';
import { answerQuestion, geminiConfigured } from '../lib/gemini';
import { getStation } from '../lib/stations';

const router = Router();

const UNAVAILABLE: Record<string, string> = {
  mr: 'सेवा सध्या उपलब्ध नाही. कृपया मदत केंद्राशी संपर्क साधा.',
  hi: 'सेवा अभी उपलब्ध नहीं है। कृपया सहायता केंद्र से संपर्क करें।',
  en: 'Service is not available right now. Please contact the Help Desk.',
};

// POST /api/ask — { question, language, stationId? }
router.post('/', async (req, res, next) => {
  try {
    const language = ['mr', 'hi', 'en'].includes(String(req.body.language)) ? String(req.body.language) : 'en';
    const question = String(req.body.question ?? '').trim();
    if (!question) return res.status(400).json({ error: 'question_required', message: 'Please ask a question.' });
    if (!geminiConfigured()) return res.status(503).json({ error: 'gemini_unavailable', message: UNAVAILABLE[language] });
    const station = req.body.stationId ? await getStation(String(req.body.stationId)) : undefined;
    const stationName = station?.name ?? 'this metro station';
    const facts = station
      ? `Lines: ${station.lines.join(', ')}. Places: ${station.nodes.map((n) => `${n.name} (${n.floor} floor)`).join('; ')}. Lift and accessible toilet are on the concourse floor.`
      : 'No station map is loaded for this question.';
    let answer: string;
    try { answer = await answerQuestion(question, language, stationName, facts); }
    catch { return res.status(503).json({ error: 'gemini_unavailable', message: UNAVAILABLE[language] }); }
    res.json({ answer });
  } catch (e) { next(e); }
});

export default router;
