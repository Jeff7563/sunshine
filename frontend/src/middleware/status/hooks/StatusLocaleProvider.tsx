import { useState, useCallback, type ReactNode } from 'react';
import type { StatusLocale } from '../types/httpStatus';
import { StatusLocaleContext, STATUS_LOCALE_STORAGE_KEY } from './statusLocaleContext';

function readStoredLocale(): StatusLocale {
  try {
    const stored = localStorage.getItem(STATUS_LOCALE_STORAGE_KEY);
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
      localStorage.setItem(STATUS_LOCALE_STORAGE_KEY, next);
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
