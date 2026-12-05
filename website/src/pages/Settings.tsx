import { Link } from 'react-router-dom';
import LanguagePicker from '../components/LanguagePicker';
import { API_URL } from '../lib/api';
import { speak, speechSupported, stopSpeaking } from '../lib/speech';
import { t, type Language } from '../lib/i18n';

export default function Settings({ lang, onLang }: { lang: Language; onLang: (lang: Language) => void }) {
  return (
    <div className="page">
      <Link to="/" className="back-link">← {t('back', lang)}</Link>
      <p className="eyebrow">Settings</p>
      <h1>{t('settings', lang)}</h1>

      <h2>{t('chooseLanguage', lang)}</h2>
      <LanguagePicker lang={lang} onLang={onLang} />

      <h2>{t('speak', lang)}</h2>
      <p>{speechSupported() ? t('tagline', lang) : t('micNotSupported', lang)}</p>
      <div className="row">
        <button type="button" className="primary-btn" onClick={() => speak(t('tagline', lang), lang)}>
          🔊 {t('speak', lang)}
        </button>
        <button type="button" className="secondary-btn" onClick={stopSpeaking}>
          {t('stopSpeaking', lang)}
        </button>
      </div>

      <h2>{t('help', lang)}</h2>
      <div className="notice info">{t('helpText', lang)}</div>

      <p className="footer-note">Backend: {API_URL} — same backend as the mobile app. Change it in website/.env (VITE_API_URL).</p>
    </div>
  );
}
