import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ApiError, planJourney, type JourneyResult } from '../lib/api';
import { speak } from '../lib/speech';
import { ALL_JOURNEY_STATIONS, JOURNEY_LINES } from '../data/stations';
import { t, type Language } from '../lib/i18n';

export default function Journey({ lang }: { lang: Language }) {
  const [from, setFrom] = useState('Civil Court');
  const [to, setTo] = useState('Swargate');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState<JourneyResult | null>(null);

  const onFind = async () => {
    setLoading(true);
    setError('');
    setResult(null);
    try {
      const res = await planJourney(from, to, lang);
      setResult(res);
      speak(res.summary, lang);
    } catch (e) {
      if (e instanceof ApiError) setError(e.message);
      else setError(t('noService', lang));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page">
      <Link to="/" className="back-link">← {t('back', lang)}</Link>
      <p className="eyebrow">Plan Journey</p>
      <h1>{t('journey', lang)}</h1>
      <p className="lead">{t('journeySub', lang)}</p>

      <div className="row">
        <div className="field">
          <label htmlFor="from">{t('from', lang)}</label>
          <select id="from" value={from} onChange={(e) => setFrom(e.target.value)}>
            {ALL_JOURNEY_STATIONS.map((s) => (<option key={s} value={s}>{s}</option>))}
          </select>
        </div>
        <div className="field">
          <label htmlFor="to">{t('to', lang)}</label>
          <select id="to" value={to} onChange={(e) => setTo(e.target.value)}>
            {ALL_JOURNEY_STATIONS.map((s) => (<option key={s} value={s}>{s}</option>))}
          </select>
        </div>
      </div>

      <button type="button" className="primary-btn" onClick={onFind} disabled={loading}>
        {t('findRoute', lang)}
      </button>

      {error && <div className="notice error" role="alert">{error}</div>}

      {result && (
        <div className="result-card">
          <h2>{result.from} → {result.to}</h2>
          <p>{result.summary}</p>
          <p>
            {result.line} · {result.stops} {t('stops', lang)} · {result.minutes} {t('minutes', lang)} · {t('fareEstimate', lang)}: ₹{result.fareRs}
          </p>
          {result.changeAt ? (
            <p>{t('changeAt', lang)}: {result.changeAt} → {result.secondLine}</p>
          ) : (
            <p>{t('direct', lang)}</p>
          )}
          <button type="button" className="secondary-btn" onClick={() => speak(result.summary, lang)}>
            🔊 {t('speakAgain', lang)}
          </button>
        </div>
      )}

      <h2>Lines</h2>
      {JOURNEY_LINES.map((l) => (
        <p key={l.name}><strong>{l.name}</strong> ({l.city}): {l.stations.join(' · ')}</p>
      ))}
    </div>
  );
}
