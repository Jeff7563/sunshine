import { useContext } from 'react';
import { StatusLocaleContext, type StatusLocaleContextValue } from './statusLocaleContext';

export function useStatusLocale(): StatusLocaleContextValue {
  const ctx = useContext(StatusLocaleContext);
  if (!ctx) {
    throw new Error('useStatusLocale must be used within StatusLocaleProvider');
  }
  return ctx;
}
