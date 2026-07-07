// RegionAPI: Hook layer
// File: rbac\hook.ts
// Purpose: Provide simple state helpers for key RBAC collections.

import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { rbacAPI } from './api';
import { myMenusAPI, type UserMenu } from './my_menus';
import { getEffectiveRoleCodes } from '@/utils/core/devAccess';
import type { RbacModule, RbacRole } from './types';

// ─── useRbacBasics ──────────────────────────────────────────────────────────

export const useRbacBasics = () => {
  const [modules, setModules] = useState<RbacModule[]>([]);
  const [roles, setRoles] = useState<RbacRole[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const refetch = async () => {
    setLoading(true);
    setError(null);
    try {
      const [m, r] = await Promise.all([rbacAPI.listModules(), rbacAPI.listRoles()]);
      setModules(m);
      setRoles(r);
    } catch (err) {
      console.error('Error fetching RBAC basics:', err);
      setError('Failed to fetch RBAC data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { refetch(); }, []);

  return { modules, roles, loading, error, refetch };
};

// ─── useMyMenus ─────────────────────────────────────────────────────────────
// Replaces the old useMenu from src/hooks/useMenu.ts
// ✅ ไม่ Override permissions จาก Backend อีกต่อไป

const buildMenuTree = (flat: UserMenu[]): UserMenu[] => {
  const parents = flat.filter((m) => !m.parent_id);
  const children = flat.filter((m) => m.parent_id);
  return parents
    .sort((a, b) => a.order_num - b.order_num)
    .map((p) => ({
      ...p,
      children: children
        .filter((c) => c.parent_id === p.id)
        .sort((a, b) => a.order_num - b.order_num),
    }));
};

export const useMyMenus = () => {
  const [menus, setMenus] = useState<UserMenu[]>([]);
  const [roleCodes, setRoleCodes] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadTrigger, setReloadTrigger] = useState(0);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      setLoading(true);
      setError(null);
      try {
        const { menus: flat, roleCodes: codes } = await myMenusAPI.getAccessibleSession();
        if (cancelled) return;
        setRoleCodes(getEffectiveRoleCodes(codes));
        setMenus(buildMenuTree(flat));
      } catch (err: any) {
        if (cancelled) return;
        console.error('Failed to load menus:', err);
        setError(err?.message || 'โหลดเมนูไม่สำเร็จ');
        setRoleCodes(getEffectiveRoleCodes([]));
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    load();
    return () => { cancelled = true; };
  }, [reloadTrigger]);

  useEffect(() => {
    const refresh = () => setReloadTrigger((n) => n + 1);
    window.addEventListener('menuUpdated', refresh);
    return () => window.removeEventListener('menuUpdated', refresh);
  }, []);

  return { menus, roleCodes, loading, error };
};

// ─── usePagePermission ───────────────────────────────────────────────────────
// ดึง permission ของหน้าปัจจุบันจาก menu tree
// ใช้ใน UI เพื่อซ่อน/แสดงปุ่มตามสิทธิ์จริง

const DEFAULT_PERM = { view: true, create: true, update: true, cancel: true, export: true, print: true };

const findMenuByPath = (menus: UserMenu[], pathname: string): UserMenu | undefined => {
  let best: UserMenu | undefined;
  let bestLen = -1;

  const walk = (items: UserMenu[]) => {
    for (const m of items) {
      if (m.path && m.path !== '/') {
        const matches = pathname === m.path || pathname.startsWith(`${m.path}/`);
        if (matches && m.path.length > bestLen) {
          best = m;
          bestLen = m.path.length;
        }
      }
      if (m.children?.length) walk(m.children);
    }
  };

  walk(menus);
  return best;
};

export const usePagePermission = () => {
  const { pathname } = useLocation();
  const { menus, loading } = useMyMenus();

  if (loading) return { loading: true, canView: true, canCreate: true, canUpdate: true, canCancel: true, canExport: true, canPrint: true };

  const menu = findMenuByPath(menus, pathname);
  const perm = menu?.permissions ?? DEFAULT_PERM;

  return {
    loading: false,
    canView: perm.view,
    canCreate: perm.create,
    canUpdate: perm.update,
    canCancel: perm.cancel,
    canExport: perm.export,
    canPrint: perm.print,
  };
};
