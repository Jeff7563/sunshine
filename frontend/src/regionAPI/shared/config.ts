import { redirectToStatusPage } from './statusRedirect';

type AuthTokenResolver = () => string | null;

let authTokenResolver: AuthTokenResolver | null = null;

export const setAuthTokenResolver = (resolver: AuthTokenResolver | null): void => {
  authTokenResolver = resolver;
};

// เหมือน authTokenResolver ด้านบน แต่เก็บ roleCodes แทน token —
// ให้โค้ดนอก React (เช่น axios interceptor ใน middleware/http) เช็คสิทธิ์ dev/devops ได้
// โดยไม่ต้องพึ่ง useAuth() ซึ่งเรียกได้แค่ใน component
type RoleCodesResolver = () => string[];

let roleCodesResolver: RoleCodesResolver | null = null;

export const setRoleCodesResolver = (resolver: RoleCodesResolver | null): void => {
  roleCodesResolver = resolver;
};

export const getResolvedRoleCodes = (): string[] => roleCodesResolver?.() ?? [];

const resolveBackendURL = (): string => {
  const isDev = Boolean((import.meta as { env?: { DEV?: boolean } }).env?.DEV);
  const envURL = (import.meta as { env?: { VITE_BACKEND_URL?: string } }).env?.VITE_BACKEND_URL;

  // In dev, call same-origin /api and let Vite proxy forward requests.
  // This preserves auth cookies for browser requests.
  if (isDev) {
    return '';
  } 

  if (!envURL) {
    throw new Error('Missing VITE_BACKEND_URL in frontend .env');
  }

  return String(envURL).replace(/\/$/, '');
};

export const API_URL = resolveBackendURL();

export const getHeaders = (): HeadersInit => {
  const token = authTokenResolver?.() ?? null;

  return {
    Accept: 'application/json',
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
};

// เช็ค response ของ fetch ดิบ: ถ้า !ok ให้เด้งหน้า status (408/429/5xx)
// แล้วโยน Error พร้อมข้อความจาก body — ใช้แทน `if(!res.ok) throw parseError(...)`
// เพื่อให้ fetch ดิบทุกจุดเชื่อม middleware เหมือน requestJson
export const throwIfNotOk = async (
  res: Response,
  endpoint: string,
  fallbackMessage: string,
): Promise<void> => {
  if (res.ok) return;
  redirectToStatusPage(res.status, endpoint);
  throw new Error(await parseError(res, fallbackMessage));
};

export const parseError = async (res: Response, fallbackMessage: string): Promise<string> => {
  try {
    const body = await res.json();
    if (typeof body?.error === 'string' && body.error.trim()) {
      return body.error;
    }
    if (typeof body?.message === 'string' && body.message.trim()) {
      return body.message;
    }
    if (Array.isArray(body?.errors) && body.errors.length > 0) {
      return body.errors
        .map((item: unknown) => (typeof item === 'string' ? item : ''))
        .filter(Boolean)
        .join(', ');
    }
  } catch {
    // Ignore JSON parse errors and use fallback message.
  }

  return fallbackMessage;
};
