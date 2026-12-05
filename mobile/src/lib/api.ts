const API_BASE = (process.env.EXPO_PUBLIC_API_URL ?? 'http://192.168.1.5:4000').replace(/\/$/, '');

export const apiBase = API_BASE;

export type Language = 'mr' | 'hi' | 'en';

export interface ScanResult {
  location: { nodeId: string; nodeName: string; floor: string } | null;
  signboard: { text: string; arrows: string; gate: string | null; platform: string | null; summary: string };
  explanation: string;
  route: { steps: string[]; totalSteps: number; accessible: boolean; destinationName: string } | null;
}

export interface NavigateResult {
  fromName: string;
  toName: string;
  steps: string[];
  totalSteps: number;
  accessible: boolean;
  path: string[];
}

export interface JourneyResult {
  from: string;
  to: string;
  line: string;
  changeAt: string | null;
  secondLine: string | null;
  stops: number;
  minutes: number;
  fareRs: number;
  summary: string;
}

async function handle<T>(res: Response): Promise<T> {
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const msg = (data as { message?: string }).message ?? `Request failed (${res.status})`;
    throw new Error(msg);
  }
  return data as T;
}

export async function getStations() {
  const res = await fetch(`${API_BASE}/api/stations`);
  return handle<{ id: string; name: string; city: string; lines: string[]; hasIndoorMap: boolean }[]>(res);
}

export async function getStationMap(stationId: string) {
  const res = await fetch(`${API_BASE}/api/stations/${encodeURIComponent(stationId)}/map`);
  return handle(res);
}

export async function scanSignboard(args: { imageUri: string; stationId: string; language: Language; destination?: string }): Promise<ScanResult> {
  const form = new FormData();
  form.append('image', { uri: args.imageUri, name: 'signboard.jpg', type: 'image/jpeg' } as unknown as Blob);
  form.append('stationId', args.stationId);
  form.append('language', args.language);
  if (args.destination) form.append('destination', args.destination);
  const res = await fetch(`${API_BASE}/api/scan`, { method: 'POST', body: form });
  return handle<ScanResult>(res);
}

export async function askQuestion(args: { question: string; language: Language; stationId?: string }): Promise<{ answer: string }> {
  const res = await fetch(`${API_BASE}/api/ask`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(args),
  });
  return handle<{ answer: string }>(res);
}

export async function navigate(args: { stationId: string; fromNodeId: string; toNodeId: string; language: Language }): Promise<NavigateResult> {
  const res = await fetch(`${API_BASE}/api/navigate`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(args),
  });
  return handle<NavigateResult>(res);
}

export async function planJourney(args: { fromStationId: string; toStationId: string; language: Language }): Promise<JourneyResult> {
  const res = await fetch(`${API_BASE}/api/journey`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(args),
  });
  return handle<JourneyResult>(res);
}
