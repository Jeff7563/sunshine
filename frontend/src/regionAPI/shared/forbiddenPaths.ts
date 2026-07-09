// RegionAPI: Shared module
// File: shared\forbiddenPaths.ts
// Purpose: จุดกลางเดียวสำหรับจำ "path ที่ผู้ใช้ถูกปฏิเสธสิทธิ์ (403)" ผ่าน sessionStorage
//   ใช้ร่วมกันทั้ง auth hook (regionAPI), route guard (modulePath) และ feature redirect
//   เพื่อไม่ให้มี logic ก้อนนี้ซ้ำหลายสำเนาแล้วหลุดกันเอง

const FORBIDDEN_PATHS_KEY = 'auth:forbidden-paths';

/** จำว่า pathname นี้ผู้ใช้ไม่มีสิทธิ์ (ข้ามหน้า /status/ เพื่อไม่ให้ mark ตัวเอง) */
export function markPathForbidden(pathname: string): void {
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

/** ล้าง forbidden paths ทั้งหมด (เรียกตอน login/logout เพื่อรีเซ็ตสิทธิ์รอบใหม่) */
export function clearForbiddenPaths(): void {
  try {
    sessionStorage.removeItem(FORBIDDEN_PATHS_KEY);
  } catch {
    // ignore
  }
}

/** เช็คว่า pathname (หรือ path แม่ของมัน) เคยถูก mark ว่าไม่มีสิทธิ์ไว้ไหม */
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

const toAppPath = (path: string): string => {
  const base = String((import.meta as { env?: { BASE_URL?: string } }).env?.BASE_URL || '/');
  const normBase = base.endsWith('/') ? base.slice(0, -1) : base;
  const normPath = path.startsWith('/') ? path : `/${path}`;
  return `${normBase}${normPath}` || normPath;
};

/**
 * เด้งไปหน้า /status/:code สำหรับกรณี 403 (ไม่มีสิทธิ์) ที่ตรวจจับฝั่ง route guard / navigation
 * ต่างจาก redirectToStatusPage (statusRedirect.ts) ที่จัดการเฉพาะ error ระดับระบบ (408/429/5xx)
 * — ตัวนี้ mark path เป็น forbidden แล้ว replace history เพื่อกันกดย้อนกลับไปหน้าที่ไม่มีสิทธิ์
 */
export function redirectToForbidden(code: number, from?: string): void {
  if (typeof window === 'undefined') return;
  if (code === 403 && from) {
    markPathForbidden(from);
  }
  const query = from ? `?from=${encodeURIComponent(from)}` : '';
  window.location.replace(toAppPath(`/status/${code}${query}`));
}
