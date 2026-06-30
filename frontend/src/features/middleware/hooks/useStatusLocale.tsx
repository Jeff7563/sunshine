import { createContext, useContext, useState, useCallback, type ReactNode } from 'react';
import type { StatusLocale } from '../types/httpStatus';

const STORAGE_KEY = 'middleware-http-status-locale';

interface StatusLocaleContextValue {
  locale: StatusLocale;
  setLocale: (locale: StatusLocale) => void;
  toggleLocale: () => void;
}

const StatusLocaleContext = createContext<StatusLocaleContextValue | null>(null);

function readStoredLocale(): StatusLocale {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored === 'en' || stored === 'th') return stored;
  } catch {
    // ignore
  }
  return 'th';
}

export function StatusLocaleProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<StatusLocale>(readStoredLocale);

  const setLocale = useCallback((next: StatusLocale) => {
    setLocaleState(next);
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // ignore
    }
  }, []);

  const toggleLocale = useCallback(() => {
    setLocale(locale === 'th' ? 'en' : 'th');
  }, [locale, setLocale]);

  return (
    <StatusLocaleContext.Provider value={{ locale, setLocale, toggleLocale }}>
      {children}
    </StatusLocaleContext.Provider>
  );
}

export function useStatusLocale(): StatusLocaleContextValue {
  const ctx = useContext(StatusLocaleContext);
  if (!ctx) {
    throw new Error('useStatusLocale must be used within StatusLocaleProvider');
  }
  return ctx;
}
