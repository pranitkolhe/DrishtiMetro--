import * as Speech from 'expo-speech';
import { speechLocale, type Language } from './i18n';

/** Speak text aloud in the passenger's language. Stops any speech already playing. */
export async function speak(text: string, lang: Language): Promise<void> {
  try {
    await Speech.stop();
    await Speech.speak(text, { language: speechLocale(lang), pitch: 1.0, rate: 0.9 });
  } catch {
    // Speech is a best-effort enhancement; the text on screen is the fallback.
  }
}

export async function stopSpeaking(): Promise<void> {
  try { await Speech.stop(); } catch { /* ignore */ }
}
