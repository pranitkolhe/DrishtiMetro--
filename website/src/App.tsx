import { useEffect, useState } from 'react';
import { Link, Route, Routes, useLocation } from 'react-router-dom';
import { getLanguage, saveLanguage, t, type Language } from './lib/i18n';
import Home from './pages/Home';
import Scan from './pages/Scan';
import Ask from './pages/Ask';
import Navigate from './pages/Navigate';
import Journey from './pages/Journey';
import Settings from './pages/Settings';

export default function App() {
  const [lang, setLang] = useState<Language>(() => getLanguage());
  const location = useLocation();

  useEffect(() => {
    saveLanguage(lang);
    document.documentElement.lang = lang === 'mr' ? 'mr' : lang === 'hi' ? 'hi' : 'en';
  }, [lang]);

  const changeLang = (next: Language) => setLang(next);

  return (
    <div className="app-shell">
      <header className="topbar">
        <Link to="/" className="brand" aria-label="DrishtiMetro home">
          <span className="brand-mark" aria-hidden="true">DM</span>
          <span className="brand-text">
            <strong>{t('appName', lang)}</strong>
            <small>{t('tagline', lang)}</small>
          </span>
        </Link>
        <div className="lang-switch" role="group" aria-label={t('chooseLanguage', lang)}>
          {(['mr', 'hi', 'en'] as Language[]).map((code) => (
            <button
              key={code}
              type="button"
              className={lang === code ? 'active' : ''}
              aria-pressed={lang === code}
              onClick={() => changeLang(code)}
            >
              {code === 'mr' ? 'मराठी' : code === 'hi' ? 'हिन्दी' : 'English'}
            </button>
          ))}
        </div>
      </header>

      <main className="main">
        <Routes>
          <Route path="/" element={<Home lang={lang} onLang={changeLang} />} />
          <Route path="/scan" element={<Scan lang={lang} />} />
          <Route path="/ask" element={<Ask lang={lang} />} />
          <Route path="/navigate" element={<Navigate lang={lang} />} />
          <Route path="/journey" element={<Journey lang={lang} />} />
          <Route path="/settings" element={<Settings lang={lang} onLang={changeLang} />} />
          <Route path="*" element={<Home lang={lang} onLang={changeLang} />} />
        </Routes>
      </main>

      {location.pathname !== '/' && (
        <nav className="bottom-nav" aria-label="Main navigation">
          <Link to="/" className={location.pathname === '/' ? 'active' : ''}>⌂ {t('home', lang)}</Link>
          <Link to="/scan" className={location.pathname === '/scan' ? 'active' : ''}>▣ {t('scan', lang)}</Link>
          <Link to="/ask" className={location.pathname === '/ask' ? 'active' : ''}>🎙 {t('ask', lang)}</Link>
          <Link to="/navigate" className={location.pathname === '/navigate' ? 'active' : ''}>➤ {t('navigate', lang)}</Link>
          <Link to="/journey" className={location.pathname === '/journey' ? 'active' : ''}>🚇 {t('journey', lang)}</Link>
        </nav>
      )}
    </div>
  );
}
