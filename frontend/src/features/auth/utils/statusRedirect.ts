import { toStatusPath } from './modulePath';

const FORBIDDEN_PATHS_KEY = 'auth:forbidden-paths';

const toAppPath = (path: string) => {
  const base = String((import.meta as { env?: { BASE_URL?: string } }).env?.BASE_URL || '/');
  const normBase = base.endsWith('/') ? base.slice(0, -1) : base;
  const normPath = path.startsWith('/') ? path : `/${path}`;
  return `${normBase}${normPath}` || normPath;
};

export function markPathForbidden(pathname: string) {
  if (!pathname || pathname.startsWith('/status/')) return;
  try {
    const stored = sessionStorage.getItem(FORBIDDEN_PATHS_KEY);
    const paths = new Set<string>(stored ? JSON.parse(stored) : []);
    paths.add(pathname);
    sessionStorage.setItem(FORBIDDEN_PATHS_KEY, JSON.stringify([...paths]));
  } catch {
    // ignore
  }
}

export function clearForbiddenPaths() {
  try {
    sessionStorage.removeItem(FORBIDDEN_PATHS_KEY);
  } catch {
    // ignore
  }
}

export function isPathMarkedForbidden(pathname: string): boolean {
  try {
    const stored = sessionStorage.getItem(FORBIDDEN_PATHS_KEY);
    if (!stored) return false;
    const paths = JSON.parse(stored) as string[];
    return paths.some((p) => pathname === p || pathname.startsWith(`${p}/`));
  } catch {
    return false;
  }
}

/** replace history — ไม่ให้กดย้อนกลับกลับไปหน้าที่ไม่มีสิทธิ์ */
export function redirectToStatusPage(code: number, from?: string) {
  if (typeof window === 'undefined') return;
  if (code === 403 && from) {
    markPathForbidden(from);
  }
  window.location.replace(toAppPath(toStatusPath(code, from)));
}
