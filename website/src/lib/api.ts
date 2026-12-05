import axios from 'axios';
import type { Language } from './i18n';

// Same backend as the mobile app (port 4000). Default is localhost for
// desktop dev; for phone testing set VITE_API_URL to http://<Mac-LAN-IP>:4000
// in website/.env — localhost on a phone means the phone itself.
export const API_URL =
  (import.meta.env.VITE_API_URL as string | undefined) || 'http://localhost:4000';

const client = axios.create({ baseURL: API_URL, timeout: 60000 });

export interface StationSummary {
  id: string;
  name: string;
  city: 'Pune' | 'Mumbai';
  lines: string[];
  hasIndoorMap: boolean;
}

export interface StationMapNode {
  id: string;
  floor: 'street' | 'concourse' | 'platform';
  type: string;
  name: string;
  x: number;
  y: number;
}

export interface StationMapEdge {
  from: string;
  to: string;
  steps: number;
  accessible: boolean;
}

export interface StationMap {
  id: string;
  name: string;
  nodes: StationMapNode[];
  edges: StationMapEdge[];
}

export interface ScanResult {
  location: { nodeId: string; nodeName: string; floor: string } | null;
  signboard: { text?: string; summary?: string; [k: string]: unknown };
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

export interface HealthResult {
  ok: boolean;
  geminiConfigured: boolean;
  dbConfigured: boolean;
}

/** Error thrown by the backend, kept so pages can show it honestly. */
export class ApiError extends Error {
  status: number;
  code: string;
  constructor(status: number, code: string, message: string) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

function toApiError(err: unknown): ApiError {
  if (axios.isAxiosError(err) && err.response) {
    const data = err.response.data as { error?: string; message?: string } | undefined;
    return new ApiError(
      err.response.status,
      data?.error ?? 'request_failed',
      data?.message ?? 'Request failed. Please try again.',
    );
  }
  if (axios.isAxiosError(err) && err.request) {
    return new ApiError(0, 'backend_unreachable', `Cannot reach the backend at ${API_URL}. Is it running?`);
  }
  return new ApiError(0, 'request_failed', err instanceof Error ? err.message : 'Request failed.');
}

export async function getHealth(): Promise<HealthResult> {
  try {
    const res = await client.get<HealthResult>('/api/health');
    return res.data;
  } catch (e) {
    throw toApiError(e);
  }
}

export async function listStations(): Promise<StationSummary[]> {
  try {
    const res = await client.get<StationSummary[]>('/api/stations');
    return res.data;
  } catch (e) {
    throw toApiError(e);
  }
}

export async function getStationMap(stationId: string): Promise<StationMap> {
  try {
    const res = await client.get<StationMap>(`/api/stations/${stationId}/map`);
    return res.data;
  } catch (e) {
    throw toApiError(e);
  }
}

export async function scanSignboard(
  file: File,
  stationId: string,
  language: Language,
  destination?: string,
): Promise<ScanResult> {
  const form = new FormData();
  form.append('image', file);
  form.append('stationId', stationId);
  form.append('language', language);
  if (destination) form.append('destination', destination);
  try {
    const res = await client.post<ScanResult>('/api/scan', form, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return res.data;
  } catch (e) {
    throw toApiError(e);
  }
}

export async function askQuestion(
  question: string,
  language: Language,
  stationId?: string,
): Promise<string> {
  try {
    const res = await client.post<{ answer: string }>('/api/ask', { question, language, stationId });
    return res.data.answer;
  } catch (e) {
    throw toApiError(e);
  }
}

export async function navigateInStation(
  stationId: string,
  fromNodeId: string,
  toNodeId: string,
  language: Language,
): Promise<NavigateResult> {
  try {
    const res = await client.post<NavigateResult>('/api/navigate', {
      stationId,
      fromNodeId,
      toNodeId,
      language,
    });
    return res.data;
  } catch (e) {
    throw toApiError(e);
  }
}

export async function planJourney(
  fromStationName: string,
  toStationName: string,
  language: Language,
): Promise<JourneyResult> {
  try {
    // Backend journey takes station NAMES (fromStationId / toStationId).
    const res = await client.post<JourneyResult>('/api/journey', {
      fromStationId: fromStationName,
      toStationId: toStationName,
      language,
    });
    return res.data;
  } catch (e) {
    throw toApiError(e);
  }
}
