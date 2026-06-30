import type { StatusClass, StatusFlag, StatusLocale } from '../types/httpStatus';

export interface StatusTheme {
  badge: string;
  badgeText: string;
  border: string;
  cardBg: string;
  cardHover: string;
  dot: string;
  gradient: string;
  iconBg: string;
  ring: string;
  statusLine: string;
  text: string;
}

const CLASS_THEMES: Record<StatusClass, StatusTheme> = {
  '1xx': {
    badge: 'bg-cyan-100 border-cyan-200',
    badgeText: 'text-cyan-800',
    border: 'border-cyan-200',
    cardBg: 'bg-cyan-50/40',
    cardHover: 'hover:border-cyan-300 hover:shadow-cyan-100',
    dot: 'bg-cyan-500',
    gradient: 'from-cyan-500/10 to-sky-500/5',
    iconBg: 'bg-cyan-100 text-cyan-600',
    ring: 'ring-cyan-200',
    statusLine: 'text-cyan-600',
    text: 'text-cyan-900',
  },
  '2xx': {
    badge: 'bg-emerald-100 border-emerald-200',
    badgeText: 'text-emerald-800',
    border: 'border-emerald-200',
    cardBg: 'bg-emerald-50/40',
    cardHover: 'hover:border-emerald-300 hover:shadow-emerald-100',
    dot: 'bg-emerald-500',
    gradient: 'from-emerald-500/10 to-green-500/5',
    iconBg: 'bg-emerald-100 text-emerald-600',
    ring: 'ring-emerald-200',
    statusLine: 'text-emerald-600',
    text: 'text-emerald-900',
  },
  '3xx': {
    badge: 'bg-amber-100 border-amber-200',
    badgeText: 'text-amber-800',
    border: 'border-amber-200',
    cardBg: 'bg-amber-50/40',
    cardHover: 'hover:border-amber-300 hover:shadow-amber-100',
    dot: 'bg-amber-500',
    gradient: 'from-amber-500/10 to-orange-500/5',
    iconBg: 'bg-amber-100 text-amber-600',
    ring: 'ring-amber-200',
    statusLine: 'text-amber-600',
    text: 'text-amber-900',
  },
  '4xx': {
    badge: 'bg-orange-100 border-orange-200',
    badgeText: 'text-orange-800',
    border: 'border-orange-200',
    cardBg: 'bg-orange-50/40',
    cardHover: 'hover:border-orange-300 hover:shadow-orange-100',
    dot: 'bg-orange-500',
    gradient: 'from-orange-500/10 to-red-500/5',
    iconBg: 'bg-orange-100 text-orange-600',
    ring: 'ring-orange-200',
    statusLine: 'text-orange-600',
    text: 'text-orange-900',
  },
  '5xx': {
    badge: 'bg-rose-100 border-rose-200',
    badgeText: 'text-rose-800',
    border: 'border-rose-200',
    cardBg: 'bg-rose-50/40',
    cardHover: 'hover:border-rose-300 hover:shadow-rose-100',
    dot: 'bg-rose-500',
    gradient: 'from-rose-500/10 to-red-600/5',
    iconBg: 'bg-rose-100 text-rose-600',
    ring: 'ring-rose-200',
    statusLine: 'text-rose-600',
    text: 'text-rose-900',
  },
};

/** Warm accent for 418 — badge special, same layout as other 4xx */
export const TEAPOT_ACCENT = {
  badge: 'bg-amber-100 border-amber-300',
  badgeText: 'text-amber-900',
  cardBorder: 'border-amber-300/80',
  cardHover: 'hover:border-amber-400 hover:shadow-amber-100',
};

export function getStatusTheme(statusClass: StatusClass): StatusTheme {
  return CLASS_THEMES[statusClass];
}

export function getFlagLabel(flag: StatusFlag, locale: StatusLocale): string {
  const labels: Record<StatusFlag, { th: string; en: string }> = {
    webdav: { th: 'WebDAV', en: 'WebDAV' },
    deprecated: { th: 'เลิกใช้แล้ว', en: 'Deprecated' },
    reserved: { th: 'สงวนไว้', en: 'Reserved' },
    'easter-egg': { th: '🫖 RFC 2324', en: '🫖 RFC 2324' },
  };
  return labels[flag][locale];
}

export function getClassLabel(statusClass: StatusClass, locale: StatusLocale): string {
  const labels: Record<StatusClass, { th: string; en: string }> = {
    '1xx': { th: 'ข้อมูล', en: 'Informational' },
    '2xx': { th: 'สำเร็จ', en: 'Successful' },
    '3xx': { th: 'เปลี่ยนเส้นทาง', en: 'Redirection' },
    '4xx': { th: 'ข้อผิดพลาด Client', en: 'Client Error' },
    '5xx': { th: 'ข้อผิดพลาด Server', en: 'Server Error' },
  };
  return labels[statusClass][locale];
}
