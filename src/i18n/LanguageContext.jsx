import React, { createContext, useContext, useMemo } from 'react';
import { translate } from './strings';

// English only for now. Components call t() so another language can be added
// later without touching them (see src/i18n/strings.js).
const value = { lang: 'en', t: (key, params) => translate('en', key, params) };
const LanguageContext = createContext(value);

export function LanguageProvider({ children }) {
  const memo = useMemo(() => value, []);
  return <LanguageContext.Provider value={memo}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  return useContext(LanguageContext);
}
