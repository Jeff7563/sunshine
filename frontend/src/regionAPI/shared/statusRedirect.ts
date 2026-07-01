// RegionAPI: Shared module
// File: shared\statusRedirect.ts
// Purpose: จุดกลางสำหรับเด้งผู้ใช้ไปหน้า runtime status (/status/:code)
//   ใช้ร่วมกันทุกช่องทางเรียก API (axios http, axios api, fetch requestJson)
//   เพื่อให้ error ที่ผู้ใช้ควรเห็นเป็นหน้าเต็ม เชื่อมกับ feature middleware เสมอ

const APP_BASE = (import.meta as { env?: { BASE_URL?: string } }).env?.BASE_URL || '/';

const DISABLE_STATUS_REDIRECT_KEY = 'disable_status_redirect';

const toAppPath = (path: string): string => {
  const base = String(APP_BASE || '/');
  const normBase = base.endsWith('/') ? base.slice(0, -1) : base;
  const normPath = path.startsWith('/') ? path : `/${path}`;
  return `${normBase}${normPath}` || normPath;
};

const isAlreadyOnStatusPage = (): boolean =>
  typeof window !== 'undefined' && window.location.pathname.includes('/status/');

const isStatusRedirectDisabled = (): boolean => {
  if (typeof window === 'undefined') return false;

  try {
    const q = new URLSearchParams(window.location.search);
    const qp = q.get('no_status_redirect');
    if (qp === '1' || qp === 'true') return true;
  } catch {
    // ignore
  }

  try {
    const v = window.localStorage.getItem(DISABLE_STATUS_REDIRECT_KEY);
    return v === '1' || v === 'true';
  } catch {
    return false;
  }
};

// status ที่ควรพาไปหน้า runtime เต็มหน้า (กระทบทั้งระบบ)
// 403/404 จาก API ย่อย — ให้ component จัดการ (route guard จัดการ 403 หน้า)
export const shouldShowStatusPage = (status: number | undefined): boolean =>
  status === 408 ||
  status === 429 ||
  (typeof status === 'number' && status >= 500);

/**
 * เด้งไปหน้า /status/:code ถ้า status เข้าเกณฑ์และยังไม่อยู่หน้า status
 * @returns true ถ้าได้สั่ง redirect (caller อาจข้าม logic อื่นต่อได้)
 */
export const redirectToStatusPage = (
  status: number | undefined,
  requestUrl?: string,
): boolean => {
  if (typeof window === 'undefined') return false;
  if (isStatusRedirectDisabled()) return false;
  if (!shouldShowStatusPage(status)) return false;
  if (isAlreadyOnStatusPage()) return false;

  const from = encodeURIComponent(window.location.pathname + window.location.search);
  const url = encodeURIComponent(requestUrl || '');
  window.location.assign(toAppPath(`/status/${status}?from=${from}&url=${url}`));
  return true;
};

/**
 * เด้งไปหน้า /status/503 เมื่อเชื่อมต่อ backend ไม่ได้ (network error / ไม่มี response)
 * @returns true ถ้าได้สั่ง redirect
 */
export const redirectToOffline = (requestUrl?: string): boolean => {
  if (typeof window === 'undefined') return false;
  if (isStatusRedirectDisabled()) return false;
  if (isAlreadyOnStatusPage()) return false;

  const from = encodeURIComponent(window.location.pathname + window.location.search);
  const url = encodeURIComponent(requestUrl || '');
  window.location.assign(toAppPath(`/status/503?from=${from}&url=${url}`));
  return true;
};
