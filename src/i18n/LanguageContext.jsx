import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { LANGUAGES, translate } from './strings';

const LANG_KEY = 'scambuster_ng_lang_v1';

function readStoredLanguage() {
  try {
    const stored = localStorage.getItem(LANG_KEY);
    return LANGUAGES.includes(stored) ? stored : 'en';
  } catch {
    return 'en';
  }
}

const LanguageContext = createContext({
  lang: 'en',
  setLang: () => {},
  t: (key, params) => translate('en', key, params),
});

export function LanguageProvider({ children }) {
  const [lang, setLangState] = useState(readStoredLanguage);

  const setLang = useCallback((next) => {
    if (!LANGUAGES.includes(next)) return;
    setLangState(next);
    try {
      localStorage.setItem(LANG_KEY, next);
    } catch {
      /* storage can be unavailable (private mode); the choice just won't persist */
    }
  }, []);

  useEffect(() => {
    // Nigerian Pidgin has the BCP 47 code "pcm"; screen readers fall back gracefully.
    document.documentElement.lang = lang === 'pcm' ? 'pcm' : 'en';
  }, [lang]);

  const value = useMemo(
    () => ({ lang, setLang, t: (key, params) => translate(lang, key, params) }),
    [lang, setLang]
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  return useContext(LanguageContext);
}
