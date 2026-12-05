// Minimal Gemini REST client (no SDK dependency).
// Uses GEMINI_API_KEY and GEMINI_MODEL (default gemini-2.5-flash).
// Every failure is surfaced as an error — callers turn it into HTTP 503
// gemini_unavailable. Nothing here fabricates a Gemini answer.

export const GEMINI_MODEL = process.env.GEMINI_MODEL || 'gemini-2.5-flash';
export const geminiConfigured = () => Boolean(process.env.GEMINI_API_KEY);

interface GeminiPart { text?: string; inline_data?: { mime_type: string; data: string } }

async function callGemini(parts: GeminiPart[]): Promise<string> {
  const key = process.env.GEMINI_API_KEY;
  if (!key) throw new Error('GEMINI_API_KEY is not set');
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(GEMINI_MODEL)}:generateContent?key=${encodeURIComponent(key)}`;
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ contents: [{ parts }] }),
  });
  if (!res.ok) {
    const body = await res.text().catch(() => '');
    throw new Error(`Gemini request failed (${res.status}): ${body.slice(0, 300)}`);
  }
  const data = await res.json() as { candidates?: { content?: { parts?: { text?: string }[] } }[] };
  const text = data.candidates?.[0]?.content?.parts?.map((p) => p.text ?? '').join('') ?? '';
  if (!text.trim()) throw new Error('Gemini returned an empty response');
  return text;
}

function extractJson(text: string): unknown {
  const start = text.indexOf('{'); const end = text.lastIndexOf('}');
  if (start === -1 || end === -1 || end <= start) throw new Error('Gemini did not return JSON');
  return JSON.parse(text.slice(start, end + 1));
}

export interface SignboardReading { text: string; arrows: string; gate: string | null; platform: string | null; summary: string }

/** Read a signboard photo with Gemini Vision. Returns structured JSON only. */
export async function readSignboard(imageBase64: string, mimeType: string, stationName: string): Promise<SignboardReading> {
  const prompt = `You are reading a metro station signboard in India, station: ${stationName}.
Read the signboard in this photo. Return ONLY valid JSON, no other text:
{"text": "all visible text, exactly as printed", "arrows": "which way arrows point, e.g. left towards Exit Gate 2", "gate": "gate number if shown, else null", "platform": "platform number if shown, else null", "summary": "one short sentence in simple English saying what this board tells a passenger"}
If no signboard is visible, set text to "" and summary to "No signboard is visible in this photo."`;
  const raw = await callGemini([{ text: prompt }, { inline_data: { mime_type: mimeType, data: imageBase64 } }]);
  const parsed = extractJson(raw) as Partial<SignboardReading>;
  return {
    text: String(parsed.text ?? ''),
    arrows: String(parsed.arrows ?? ''),
    gate: parsed.gate ? String(parsed.gate) : null,
    platform: parsed.platform ? String(parsed.platform) : null,
    summary: String(parsed.summary ?? ''),
  };
}

const LANG_NAME: Record<string, string> = { mr: 'Marathi', hi: 'Hindi', en: 'English' };

/** Turn a route (list of node names) into short spoken steps in the passenger's language. */
export async function stepsInLanguage(routeNames: string[], language: string, destinationName: string): Promise<string[]> {
  const langName = LANG_NAME[language] ?? 'English';
  const prompt = `A passenger is inside a metro station. They must walk this route in order: ${routeNames.join(' -> ')}. Destination: ${destinationName}.
Write the route as short spoken steps in ${langName}. Rules: one sentence per step, max 15 words per step, use steps and landmarks ("walk 20 steps straight", "lift is on your right"), never compass directions, simple words a first-time passenger understands.
Return ONLY a JSON array of strings, e.g. ["Walk 20 steps straight.", "The lift is on your right."]`;
  const raw = await callGemini([{ text: prompt }]);
  const start = raw.indexOf('['); const end = raw.lastIndexOf(']');
  if (start === -1 || end === -1) throw new Error('Gemini did not return a step list');
  const steps = JSON.parse(raw.slice(start, end + 1)) as unknown;
  if (!Array.isArray(steps) || !steps.every((s) => typeof s === 'string')) throw new Error('Gemini step list is invalid');
  return steps as string[];
}

/** Answer a free question about a station in the passenger's language, simply. */
export async function answerQuestion(question: string, language: string, stationName: string, stationFacts: string): Promise<string> {
  const langName = LANG_NAME[language] ?? 'English';
  const prompt = `You help a visually impaired passenger inside ${stationName} metro station.
Known facts about this station: ${stationFacts}
Passenger's question: ${question}
Answer in ${langName}. Rules: use only the known facts above for gates, platforms, lifts and exits — do not invent a gate, platform or distance. If you do not know, say so simply and tell them to go to the Help Desk. Use short sentences, max 15 words each. Maximum 4 sentences.`;
  return (await callGemini([{ text: prompt }])).trim();
}

/** Explain a signboard reading in the passenger's language, simply. */
export async function explainSignboard(reading: SignboardReading, language: string, stationName: string): Promise<string> {
  const langName = LANG_NAME[language] ?? 'English';
  const prompt = `A passenger photographed a signboard at ${stationName} metro station.
Board text: "${reading.text}". Arrows: ${reading.arrows}. Gate: ${reading.gate ?? 'none'}. Platform: ${reading.platform ?? 'none'}.
Explain in ${langName} what this board means for the passenger. Short sentences, max 15 words each, maximum 3 sentences. Do not invent gates, platforms or directions that are not on the board.`;
  return (await callGemini([{ text: prompt }])).trim();
}
