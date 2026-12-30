import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { loadAppSetting, saveAppSetting } from '../data/appSettings';
import { english, tamil, type AppLanguage, type TranslationMap } from './translations';

type LanguageContextValue = {
  language: AppLanguage;
  setLanguage: (language: AppLanguage) => Promise<void>;
  t: TranslationMap;
};

const LanguageContext = createContext<LanguageContextValue | null>(null);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<AppLanguage>('en');

  useEffect(() => {
    loadAppSetting('seniorhub_language')
      .then((savedLanguage) => {
        if (savedLanguage === 'en' || savedLanguage === 'ta') {
          setLanguageState(savedLanguage);
        }
      })
      .catch((error: unknown) => {
        console.error('Unable to load saved language preference.', error);
      });
  }, []);

  const setLanguage = useCallback(async (nextLanguage: AppLanguage) => {
    await saveAppSetting('seniorhub_language', nextLanguage);
    setLanguageState(nextLanguage);
  }, []);

  const value = useMemo<LanguageContextValue>(() => ({
    language,
    setLanguage,
    t: language === 'ta' ? tamil : english,
  }), [language, setLanguage]);

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within LanguageProvider');
  }
  return context;
}
