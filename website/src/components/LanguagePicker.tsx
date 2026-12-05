import { LANGUAGES, type Language } from '../lib/i18n';

interface Props {
  lang: Language;
  onLang: (lang: Language) => void;
}

const SUBLABEL: Record<Language, string> = {
  mr: 'Marathi',
  hi: 'Hindi',
  en: 'English',
};

/** Three big language buttons. The choice is saved in localStorage (see i18n.ts). */
export default function LanguagePicker({ lang, onLang }: Props) {
  return (
    <div className="lang-cards" role="group" aria-label="Language">
      {LANGUAGES.map((l) => (
        <button
          key={l.code}
          type="button"
          className={`lang-card${lang === l.code ? ' active' : ''}`}
          aria-pressed={lang === l.code}
          onClick={() => onLang(l.code)}
        >
          {l.label}
          <small>{SUBLABEL[l.code]}</small>
        </button>
      ))}
    </div>
  );
}
