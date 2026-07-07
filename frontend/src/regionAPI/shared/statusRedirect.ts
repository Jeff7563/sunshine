// RegionAPI: Shared module
// File: shared\statusRedirect.ts
// Purpose: จุดกลางสำหรับเด้งผู้ใช้ไปหน้า runtime status (/status/:code)
//   ใช้ร่วมกันทุกช่องทางเรียก API (axios http, axios api, fetch requestJson)
//   เพื่อให้ error ที่ผู้ใช้ควรเห็นเป็นหน้าเต็ม เชื่อมกับ feature middleware เสมอ

const APP_BASE = (import.meta as { env?: { BASE_URL?: string } }).env?.BASE_URL || '/';

const toAppPath = (path: string): string => {
  const base = String(APP_BASE || '/');
  const normBase = base.endsWith('/') ? base.slice(0, -1) : base;
  const normPath = path.startsWith('/') ? path : `/${path}`;
  return `${normBase}${normPath}` || normPath;
};

const isAlreadyOnStatusPage = (): boolean =>
  typeof window !== 'undefined' && window.location.pathname.includes('/status/');

const isStatusPagesDisabled = (): boolean => {
  const flag = (import.meta as { env?: { VITE_DISABLE_HTTP_STATUS_PAGES?: string } }).env
    ?.VITE_DISABLE_HTTP_STATUS_PAGES;
  return String(flag || '').toLowerCase() === 'true';
};

// [ชั่วคราว] bypass เด้งหน้า /status/:code แบบ manual — เปิดจากปุ่มในหน้า HttpStatusRuntimePage
// อยู่ใน memory ล้วน ๆ (ไม่ persist ผ่าน sessionStorage) จึงหายเองทันทีที่ผู้ใช้รีเฟรชหน้า (F5 / โหลดใหม่)
let isSessionBypassed = false;

export const enableSessionStatusBypass = (): void => {
  isSessionBypassed = true;
};

export const isSessionStatusBypassed = (): boolean => isSessionBypassed;

// status ที่ควรพาไปหน้า runtime เต็มหน้า (กระทบทั้งระบบ)
// 403/404 จาก API ย่อย — ให้ component จัดการ (route guard จัดการ 403 หน้า)
export const shouldShowStatusPage = (status: number | undefined): boolean =>
  !isStatusPagesDisabled() &&
  !isSessionBypassed &&
  (status === 408 ||
    status === 429 ||
    (typeof status === 'number' && status >= 500));

/**
 * เด้งไปหน้า /status/:code ถ้า status เข้าเกณฑ์และยังไม่อยู่หน้า status
 * @param errorId id จาก captureApiError (ถ้ามี) — ผูก diagnostics ให้ตรงกับ request
 *   ที่พาไปหน้านี้จริง ๆ ไม่ใช่ error ล่าสุดที่บังเอิญถูก capture ทับก่อนหน้านี้
 * @returns true ถ้าได้สั่ง redirect (caller อาจข้าม logic อื่นต่อได้)
 */
export const redirectToStatusPage = (
  status: number | undefined,
  requestUrl?: string,
  errorId?: string,
): boolean => {
  if (typeof window === 'undefined') return false;
  if (isStatusPagesDisabled()) return false;
  if (!shouldShowStatusPage(status)) return false;
  if (isAlreadyOnStatusPage()) return false;

  const from = encodeURIComponent(window.location.pathname + window.location.search);
  const url = encodeURIComponent(requestUrl || '');
  const errIdParam = errorId ? `&errId=${encodeURIComponent(errorId)}` : '';
  window.location.assign(toAppPath(`/status/${status}?from=${from}&url=${url}${errIdParam}`));
  return true;
};

/**
 * เด้งไปหน้า /status/503 เมื่อเชื่อมต่อ backend ไม่ได้ (network error / ไม่มี response)
 * @returns true ถ้าได้สั่ง redirect
 */
export const redirectToOffline = (requestUrl?: string): boolean => {
  if (typeof window === 'undefined') return false;
  if (isStatusPagesDisabled()) return false;
  if (isSessionBypassed) return false;
  if (isAlreadyOnStatusPage()) return false;

  const from = encodeURIComponent(window.location.pathname + window.location.search);
  const url = encodeURIComponent(requestUrl || '');
  window.location.assign(toAppPath(`/status/503?from=${from}&url=${url}`));
  return true;
};
