import { speechLocale, type Language } from './i18n';

/** Speak text aloud with the browser SpeechSynthesis API, in the chosen language. */
export function speak(text: string, lang: Language): void {
  if (!('speechSynthesis' in window)) return;
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = speechLocale(lang);
  utterance.rate = 0.9;
  const voices = window.speechSynthesis.getVoices();
  const match = voices.find((v) => v.lang.toLowerCase().startsWith(speechLocale(lang).toLowerCase().slice(0, 2)));
  if (match) utterance.voice = match;
  window.speechSynthesis.speak(utterance);
}

export function stopSpeaking(): void {
  if ('speechSynthesis' in window) window.speechSynthesis.cancel();
}

export function speechSupported(): boolean {
  return 'speechSynthesis' in window;
}

// Minimal typing for the Web Speech API (not in TS DOM lib by default).
interface SpeechRecognitionLike {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  onresult: ((event: { results: { [index: number]: { transcript: string } }[] }) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

type SpeechRecognitionCtor = new () => SpeechRecognitionLike;

function recognitionCtor(): SpeechRecognitionCtor | null {
  const w = window as unknown as Record<string, unknown>;
  const Ctor = (w.SpeechRecognition ?? w.webkitSpeechRecognition) as SpeechRecognitionCtor | undefined;
  return Ctor ?? null;
}

export function micSupported(): boolean {
  return recognitionCtor() !== null;
}

/** Listen once and return the transcript, or reject if the browser has no speech recognition. */
export function listenOnce(lang: Language): Promise<string> {
  return new Promise((resolve, reject) => {
    const Ctor = recognitionCtor();
    if (!Ctor) {
      reject(new Error('mic_not_supported'));
      return;
    }
    const rec = new Ctor();
    rec.lang = speechLocale(lang);
    rec.interimResults = false;
    rec.continuous = false;
    rec.onresult = (event) => {
      const transcript = event.results[0]?.[0]?.transcript ?? '';
      resolve(transcript);
    };
    rec.onerror = () => reject(new Error('mic_error'));
    rec.onend = () => undefined;
    try {
      rec.start();
    } catch (e) {
      reject(e instanceof Error ? e : new Error('mic_error'));
    }
  });
}
