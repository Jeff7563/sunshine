import type { UserModule } from '@/regionAPI/auth/types';
import { isPathMarkedForbidden } from './statusRedirect';
import { isSessionStatusBypassed } from '@/regionAPI/shared/statusRedirect';

type PermissionAction = keyof UserModule['permissions'];

export function collectModulesWithPath(modules: UserModule[]): UserModule[] {
  const result: UserModule[] = [];
  const walk = (items: UserModule[]) => {
    for (const item of items) {
      if (item.path && item.path !== '#' && item.path !== '/') {
        result.push(item);
      }
      if (item.children?.length) {
        walk(item.children);
      }
    }
  };
  walk(modules);
  return result;
}

/** Longest-prefix match of pathname against menu paths in the user's accessible tree. */
export function resolveModuleForPath(modules: UserModule[], pathname: string): UserModule | undefined {
  let best: UserModule | undefined;
  let bestLen = -1;

  for (const item of collectModulesWithPath(modules)) {
    const p = item.path!;
    const matches = pathname === p || pathname.startsWith(`${p}/`);
    if (matches && p.length > bestLen) {
      best = item;
      bestLen = p.length;
    }
  }

  return best;
}

export function hasModulePermission(
  modules: UserModule[],
  pathname: string,
  action: PermissionAction = 'view',
): boolean {
  const mod = resolveModuleForPath(modules, pathname);
  if (!mod) return false;

  if (pathname === mod.path) {
    return Boolean(mod.permissions[action]);
  }

  if (!pathname.startsWith(`${mod.path}/`)) {
    return false;
  }

  const allPaths = collectModulesWithPath(modules);
  const remainder = pathname.slice(mod.path!.length + 1);
  const nextSlug = remainder.split('/')[0];
  const expectedChild = `${mod.path}/${nextSlug}`;

  const hasDeeperMenu = allPaths.some(
    (m) =>
      m.path === expectedChild ||
      (m.path!.startsWith(`${expectedChild}/`) &&
        (pathname === m.path || pathname.startsWith(`${m.path}/`))),
  );

  if (hasDeeperMenu) {
    const deeper = resolveModuleForPath(modules, pathname);
    return deeper ? Boolean(deeper.permissions[action]) : false;
  }

  // ไม่มีเมนูลูกตรง path นี้ (ไม่ว่าจะมีเมนูพี่น้องอื่นในโมดูลเดียวกันหรือไม่) → fallback ไปใช้สิทธิ์ของโมดูลแม่
  // เช่น /stock/receive/history ไม่มี row เมนูแยก แต่ user มีสิทธิ์ view /stock/receive อยู่แล้ว ก็ควรเข้าได้
  return Boolean(mod.permissions[action]);
}

export type RouteAccessDecision = 'allow' | 'forbidden' | 'defer';

/**
 * แยก 403 (ไม่มีสิทธิ์) กับ defer (ให้ route / 404 จัดการ)
 * - defer: path ไม่อยู่ในโมดูลของ user → อาจเป็น URL ไม่มีจริง
 */
export function evaluateRouteAccess(
  modules: UserModule[],
  pathname: string,
): RouteAccessDecision {
  if (isAllowlistedRoute(pathname)) return 'allow';
  if (isSessionStatusBypassed()) return 'allow';
  if (isPathMarkedForbidden(pathname)) return 'forbidden';
  if (hasModulePermission(modules, pathname, 'view')) return 'allow';

  const top = '/' + (pathname.split('/').filter(Boolean)[0] ?? '');
  const inUserSections =
    modules.some((m) => m.path && (pathname === m.path || pathname.startsWith(`${m.path}/`))) ||
    collectModulesWithPath(modules).some((m) => m.path === top || m.path?.startsWith(`${top}/`));

  if (inUserSections) return 'forbidden';

  return 'defer';
}

/** Paths that every authenticated user may open without a matching menu entry. */
export const ROUTE_ALLOWLIST_PREFIXES = [
  '/dashboard',
  '/ceo',
  '/system-status',
  '/system-monitor',
] as const;

export function isAllowlistedRoute(pathname: string): boolean {
  return ROUTE_ALLOWLIST_PREFIXES.some(
    (p) => pathname === p || pathname.startsWith(`${p}/`),
  );
}

export function toStatusPath(code: number, from?: string): string {
  if (!from) return `/status/${code}`;
  return `/status/${code}?from=${encodeURIComponent(from)}`;
}
