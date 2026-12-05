import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import IndoorMap from '../components/IndoorMap';
import { ApiError, getStationMap, navigateInStation, type NavigateResult, type StationMap } from '../lib/api';
import { speak } from '../lib/speech';
import { STATIONS } from '../data/stations';
import { t, type Language } from '../lib/i18n';

type Floor = 'street' | 'concourse' | 'platform';

const QUICK_DESTS = [
  { type: 'lift', key: 'lift' },
  { type: 'exit_gate', key: 'exitGate' },
  { type: 'platform', key: 'platform' },
  { type: 'toilet', key: 'toilet' },
  { type: 'help_desk', key: 'helpDesk' },
  { type: 'ticket_counter', key: 'ticketCounter' },
] as const;

export default function Navigate({ lang }: { lang: Language }) {
  const [stationId, setStationId] = useState('civil-court');
  const [floor, setFloor] = useState<Floor>('concourse');
  const [map, setMap] = useState<StationMap | null>(null);
  const [fromNodeId, setFromNodeId] = useState('entry-1');
  const [toNodeId, setToNodeId] = useState('lift-1');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState<NavigateResult | null>(null);

  const station = STATIONS.find((s) => s.id === stationId) ?? STATIONS[0];

  // Load the live map from the backend; fall back to the bundled station data
  // so the map still shows if the backend is down.
  useEffect(() => {
    let cancelled = false;
    setResult(null);
    setError('');
    getStationMap(stationId)
      .then((m) => { if (!cancelled) setMap(m); })
      .catch(() => {
        if (cancelled) return;
        setMap({ id: station.id, name: station.name, nodes: station.nodes, edges: station.edges });
      });
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stationId]);

  const onNavigate = async () => {
    setLoading(true);
    setError('');
    setResult(null);
    try {
      const res = await navigateInStation(stationId, fromNodeId, toNodeId, lang);
      setResult(res);
      speak(res.steps.join(' '), lang);
    } catch (e) {
      if (e instanceof ApiError) setError(e.message);
      else setError(t('noService', lang));
    } finally {
      setLoading(false);
    }
  };

  const quickDest = (type: string) => {
    const node = map?.nodes.find((n) => n.type === type);
    if (node) { setToNodeId(node.id); setFloor(node.floor); }
  };

  return (
    <div className="page">
      <Link to="/" className="back-link">← {t('back', lang)}</Link>
      <p className="eyebrow">Navigate</p>
      <h1>{t('navigate', lang)}</h1>
      <p className="lead">{t('navigateSub', lang)}</p>

      <div className="field">
        <label htmlFor="station">{t('station', lang)}</label>
        <select id="station" value={stationId} onChange={(e) => { setStationId(e.target.value); setFromNodeId('entry-1'); setToNodeId('lift-1'); }}>
          {STATIONS.map((s) => (
            <option key={s.id} value={s.id}>{s.name} — {s.city} ({s.lines.join(', ')})</option>
          ))}
        </select>
      </div>

      <div className="chip-row" role="group" aria-label="Floor">
        {(['street', 'concourse', 'platform'] as Floor[]).map((f) => (
          <button key={f} type="button" className={`chip${floor === f ? ' active' : ''}`} aria-pressed={floor === f} onClick={() => setFloor(f)}>
            {t(f, lang)}
          </button>
        ))}
      </div>

      {map && (
        <IndoorMap
          map={map}
          floor={floor}
          fromNodeId={fromNodeId}
          routePath={result?.path ?? []}
          onSelectNode={(n) => { setToNodeId(n.id); setFloor(n.floor); }}
        />
      )}

      <h2>{t('whereTo', lang)}</h2>
      <div className="chip-row">
        {QUICK_DESTS.map((d) => (
          <button key={d.type} type="button" className="chip" onClick={() => quickDest(d.type)}>
            {t(d.key, lang)}
          </button>
        ))}
      </div>

      <div className="row">
        <div className="field">
          <label htmlFor="from">{t('startPoint', lang)}</label>
          <select id="from" value={fromNodeId} onChange={(e) => setFromNodeId(e.target.value)}>
            {(map?.nodes ?? []).map((n) => (<option key={n.id} value={n.id}>{n.name}</option>))}
          </select>
        </div>
        <div className="field">
          <label htmlFor="to">{t('destination', lang)}</label>
          <select id="to" value={toNodeId} onChange={(e) => setToNodeId(e.target.value)}>
            {(map?.nodes ?? []).map((n) => (<option key={n.id} value={n.id}>{n.name}</option>))}
          </select>
        </div>
      </div>

      <button type="button" className="primary-btn" onClick={onNavigate} disabled={loading}>
        {loading ? t('analysing', lang) : t('findRoute', lang)}
      </button>

      {error && <div className="notice error" role="alert">{error}</div>}

      {result && (
        <div>
          <p>{result.fromName} → {result.toName} · {t('totalSteps', lang)}: {result.totalSteps}{result.accessible ? ` · ${t('accessibleRoute', lang)}` : ''}</p>
          <ol className="steps">
            {result.steps.map((s, i) => (
              <li key={i}><span className="num">{i + 1}</span><span>{s}</span></li>
            ))}
          </ol>
          <button type="button" className="secondary-btn" onClick={() => speak(result.steps.join(' '), lang)}>
            🔊 {t('speakAgain', lang)}
          </button>
        </div>
      )}
    </div>
  );
}
