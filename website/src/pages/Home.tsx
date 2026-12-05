import { useEffect, useState } from 'react';
import BigButton from '../components/BigButton';
import LanguagePicker from '../components/LanguagePicker';
import { API_URL, getHealth, ApiError } from '../lib/api';
import { speak, speechSupported } from '../lib/speech';
import { t, type Language } from '../lib/i18n';

interface Props { lang: Language; onLang: (lang: Language) => void; }

export default function Home({ lang, onLang }: Props) {
  const [backendOk, setBackendOk] = useState<boolean | null>(null);
  const [geminiOk, setGeminiOk] = useState<boolean | null>(null);

  useEffect(() => {
    let cancelled = false;
    getHealth()
      .then((h) => { if (!cancelled) { setBackendOk(true); setGeminiOk(h.geminiConfigured); } })
      .catch(() => { if (!cancelled) setBackendOk(false); });
    return () => { cancelled = true; };
  }, []);

  const sayWelcome = () => {
    if (speechSupported()) speak(`${t('appName', lang)}. ${t('tagline', lang)}`, lang);
  };

  const backendDot =
    backendOk === true ? 'status-dot' : backendOk === false ? 'status-dot off' : 'status-dot unknown';
  const backendLabel =
    backendOk === true ? 'Backend online' : backendOk === false ? 'Backend offline' : 'Checking backend…';
  const geminiDot =
    geminiOk === true ? 'status-dot' : geminiOk === false ? 'status-dot off' : 'status-dot unknown';
  const geminiLabel =
    geminiOk === true ? 'Gemini on' : geminiOk === false ? 'Gemini off' : 'Gemini checking…';

  return (
    <>
      <section className="hero">
        <span className="hero-badge">Pune + Mumbai Metro</span>
        <h1>{t('appName', lang)}</h1>
        <p className="lead">{t('tagline', lang)}</p>
        <div className="status-row">
          <span className="status-pill">
            <span className={backendDot} aria-hidden="true" />
            {backendLabel}
          </span>
          <span className="status-pill">
            <span className={geminiDot} aria-hidden="true" />
            {geminiLabel}
          </span>
        </div>
      </section>

      <div className="page">
        <h2 className="section-title">{t('chooseLanguage', lang)}</h2>
        <LanguagePicker lang={lang} onLang={onLang} />

        {backendOk === false && (
          <div className="notice error" role="alert">
            {t('backendOffline', lang)} ({API_URL})
          </div>
        )}
        {backendOk === true && geminiOk === false && (
          <div className="notice info" role="status">
            {t('noService', lang)}
          </div>
        )}

        <div className="big-grid">
          <BigButton to="/scan" icon="📷" label={t('scan', lang)} sub={t('scanSub', lang)} tone="blue" />
          <BigButton to="/ask" icon="🎙" label={t('ask', lang)} sub={t('askSub', lang)} tone="amber" />
          <BigButton to="/navigate" icon="🗺" label={t('navigate', lang)} sub={t('navigateSub', lang)} tone="green" />
          <BigButton to="/journey" icon="🚇" label={t('journey', lang)} sub={t('journeySub', lang)} tone="dark" />
        </div>

        <div className="row" style={{ marginTop: 16 }}>
          <button type="button" className="secondary-btn" onClick={sayWelcome}>
            🔊 {t('speak', lang)}
          </button>
          <button type="button" className="secondary-btn" onClick={() => { window.location.href = '/settings'; }}>
            ⚙ {t('settings', lang)}
          </button>
        </div>

        <p className="footer-note">
          Pune Metro (Purple, Aqua) · Mumbai Metro (Line 1, 2A, 3, 7) · {t('help', lang)}: {t('helpText', lang)}
        </p>
      </div>
    </>
  );
}
