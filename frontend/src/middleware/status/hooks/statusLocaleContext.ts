import { createContext } from 'react';
import type { StatusLocale } from '../types/httpStatus';

export interface StatusLocaleContextValue {
  locale: StatusLocale;
  setLocale: (locale: StatusLocale) => void;
  toggleLocale: () => void;
}

// แยก context object ออกมาไฟล์ non-component เพื่อให้ทั้ง Provider (.tsx) และ
// hook (useStatusLocale) import ร่วมกันได้ โดยไฟล์ .tsx เหลือ export แต่ component
// (แก้ react-refresh/only-export-components)
export const StatusLocaleContext = createContext<StatusLocaleContextValue | null>(null);

export const STATUS_LOCALE_STORAGE_KEY = 'middleware-http-status-locale';
