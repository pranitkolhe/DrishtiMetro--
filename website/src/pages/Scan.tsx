import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ApiError, scanSignboard, type ScanResult } from '../lib/api';
import { speak } from '../lib/speech';
import { STATIONS } from '../data/stations';
import { t, type Language } from '../lib/i18n';

export default function Scan({ lang }: { lang: Language }) {
  const [stationId, setStationId] = useState('civil-court');
  const [destination, setDestination] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState<ScanResult | null>(null);
  const cameraRef = useRef<HTMLInputElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const station = STATIONS.find((s) => s.id === stationId) ?? STATIONS[0];

  const onFile = (f: File | undefined) => {
    if (!f) return;
    setFile(f);
    setResult(null);
    setError('');
    setPreview(URL.createObjectURL(f));
  };

  const onScan = async () => {
    if (!file) { setError(t('choosePhoto', lang)); return; }
    setLoading(true);
    setError('');
    setResult(null);
    try {
      const res = await scanSignboard(file, stationId, lang, destination || undefined);
      setResult(res);
      speak(res.explanation, lang);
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
      <p className="eyebrow">Scan signboard</p>
      <h1>{t('scan', lang)}</h1>
      <p className="lead">{t('scanSub', lang)}</p>

      <div className="field">
        <label htmlFor="station">{t('station', lang)}</label>
        <select id="station" value={stationId} onChange={(e) => setStationId(e.target.value)}>
          {STATIONS.map((s) => (
            <option key={s.id} value={s.id}>{s.name} — {s.city} ({s.lines.join(', ')})</option>
          ))}
        </select>
      </div>

      <div className="field">
        <label htmlFor="dest">{t('whereTo', lang)}</label>
        <select id="dest" value={destination} onChange={(e) => setDestination(e.target.value)}>
          <option value="">—</option>
          {station.nodes.map((n) => (
            <option key={n.id} value={n.id}>{n.name}</option>
          ))}
        </select>
      </div>

      {/* capture=environment opens the rear camera on phones */}
      <input ref={cameraRef} type="file" accept="image/*" capture="environment" hidden onChange={(e) => onFile(e.target.files?.[0])} />
      <input ref={fileRef} type="file" accept="image/*" hidden onChange={(e) => onFile(e.target.files?.[0])} />

      <div className="row">
        <button type="button" className="primary-btn" onClick={() => cameraRef.current?.click()}>
          📷 {t('takePhoto', lang)}
        </button>
        <button type="button" className="secondary-btn" onClick={() => fileRef.current?.click()}>
          🖼 {t('choosePhoto', lang)}
        </button>
      </div>

      {preview && <img className="preview-img" src={preview} alt="Signboard photo" />}

      <button type="button" className="primary-btn" style={{ marginTop: 12 }} onClick={onScan} disabled={loading || !file}>
        {loading ? t('analysing', lang) : t('scan', lang)}
      </button>

      {error && <div className="notice error" role="alert">{error}</div>}

      {result && (
        <div>
          <div className="result-card">
            <h2>{result.location ? `${t('youAreHere', lang)}: ${result.location.nodeName}` : t('scan', lang)}</h2>
            <p>{result.explanation}</p>
            {result.signboard?.text ? <p><strong>Board text:</strong> {String(result.signboard.text)}</p> : null}
            {result.signboard?.summary ? <p>{String(result.signboard.summary)}</p> : null}
          </div>
          {result.route && (
            <div>
              <h2>{result.route.destinationName}</h2>
              <div className="meta">
                <span className="meta-pill">{t('totalSteps', lang)}: {result.route.totalSteps}</span>
                {result.route.accessible ? <span className="meta-pill">{t('accessibleRoute', lang)}</span> : null}
              </div>
              <ol className="steps">
                {result.route.steps.map((s, i) => (
                  <li key={i}><span className="num">{i + 1}</span><span>{s}</span></li>
                ))}
              </ol>
              <button type="button" className="secondary-btn" onClick={() => speak(result.route!.steps.join(' '), lang)}>
                🔊 {t('speakAgain', lang)}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
