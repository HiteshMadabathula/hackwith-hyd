import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Language, translations } from './translations';
import { apiClient } from '../services/api';

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
}

const LanguageContext = createContext<LanguageContextType>({
  language: 'en',
  setLanguage: () => {},
  t: (key: string) => key,
});

export const LanguageProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [language, setLanguageState] = useState<Language>('en');

  useEffect(() => {
    // Load from backend profile or localStorage
    apiClient.getProfile()
      .then(res => {
        if (res.profile && (res.profile as any).settings?.language) {
          const loadedLang = (res.profile as any).settings.language as Language;
          setLanguageState(loadedLang);
          document.body.className = `bg-slate-100 text-slate-800 antialiased lang-${loadedLang}`;
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    document.body.className = `bg-slate-100 text-slate-800 antialiased lang-${language}`;
  }, [language]);

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    document.body.className = `bg-slate-100 text-slate-800 antialiased lang-${lang}`;
    apiClient.updateProfile({
      settings: {
        autoRestockAlerts: true,
        emailNotifications: true,
        language: lang,
      } as any,
    }).catch(() => {});
  };

  const t = (key: string): string => {
    const dict = translations[language] || translations.en;
    return dict[key] || translations.en[key] || key;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => useContext(LanguageContext);
