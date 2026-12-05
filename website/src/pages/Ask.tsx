import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ApiError, askQuestion } from '../lib/api';
import { listenOnce, micSupported, speak } from '../lib/speech';
import { STATIONS } from '../data/stations';
import { t, type Language } from '../lib/i18n';

export default function Ask({ lang }: { lang: Language }) {
  const [stationId, setStationId] = useState('civil-court');
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState('');
  const [loading, setLoading] = useState(false);
  const [listening, setListening] = useState(false);
  const [error, setError] = useState('');

  const onAsk = async (q?: string) => {
    const text = (q ?? question).trim();
    if (!text) return;
    setLoading(true);
    setError('');
    setAnswer('');
    try {
      const a = await askQuestion(text, lang, stationId);
      setAnswer(a);
      speak(a, lang);
    } catch (e) {
      if (e instanceof ApiError) setError(e.message);
      else setError(t('noService', lang));
    } finally {
      setLoading(false);
    }
  };

  const onMic = async () => {
    if (!micSupported()) { setError(t('micNotSupported', lang)); return; }
    setListening(true);
    setError('');
    try {
      const transcript = await listenOnce(lang);
      setQuestion(transcript);
      if (transcript.trim()) await onAsk(transcript);
    } catch {
      setError(t('micNotSupported', lang));
    } finally {
      setListening(false);
    }
  };

  return (
    <div className="page">
      <Link to="/" className="back-link">← {t('back', lang)}</Link>
      <p className="eyebrow">Talk / Ask</p>
      <h1>{t('ask', lang)}</h1>
      <p className="lead">{t('askSub', lang)}</p>

      <div className="field">
        <label htmlFor="station">{t('station', lang)}</label>
        <select id="station" value={stationId} onChange={(e) => setStationId(e.target.value)}>
          {STATIONS.map((s) => (
            <option key={s.id} value={s.id}>{s.name} — {s.city}</option>
          ))}
        </select>
      </div>

      <div className="field">
        <label htmlFor="question">{t('ask', lang)}</label>
        <textarea id="question" value={question} onChange={(e) => setQuestion(e.target.value)} placeholder={t('typeQuestion', lang)} />
      </div>

      <div className="row">
        <button type="button" className="primary-btn" onClick={() => onAsk()} disabled={loading || !question.trim()}>
          {loading ? t('listening', lang) : t('askButton', lang)}
        </button>
        <button type="button" className="secondary-btn" onClick={onMic} disabled={listening}>
          🎙 {listening ? t('listening', lang) : t('useMicrophone', lang)}
        </button>
      </div>

      {error && <div className="notice error" role="alert">{error}</div>}

      {answer && (
        <div className="result-card">
          <h2>{t('ask', lang)}</h2>
          <p>{answer}</p>
          <button type="button" className="secondary-btn" onClick={() => speak(answer, lang)}>
            🔊 {t('speakAgain', lang)}
          </button>
        </div>
      )}

      <p className="section-title">Try: “Where is the lift?” · “Which platform goes to Swargate?” · “Where is the exit?”</p>
    </div>
  );
}
