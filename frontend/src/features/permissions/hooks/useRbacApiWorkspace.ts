import { useCallback, useEffect, useMemo, useState } from 'react';
import { rbacApi } from '../services/rbacApi';
import type {
  CheckPermissionResult,
  CreatePermissionInput,
  CreateRoutePolicyInput,
  RbacApiTab,
  RbacPermission,
  RbacRole,
  RbacUserSummary,
  RoutePolicy,
  UserEffectivePermissionCode,
} from '../types/rbacApi.types';

export const useRbacApiWorkspace = () => {
  const [activeTab, setActiveTab] = useState<RbacApiTab>('overview');
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [isConnected, setIsConnected] = useState<boolean | null>(null);

  const [roles, setRoles] = useState<RbacRole[]>([]);
  const [permissions, setPermissions] = useState<RbacPermission[]>([]);
  const [users, setUsers] = useState<RbacUserSummary[]>([]);
  const [routePolicies, setRoutePolicies] = useState<RoutePolicy[]>([]);

  const flash = useCallback((msg: string) => {
    setNotice(msg);
    const timer = window.setTimeout(() => setNotice(null), 3500);
    return () => window.clearTimeout(timer);
  }, []);

  const loadMaster = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [roleRows, permissionRows, userRows, policyRows] = await Promise.all([
        rbacApi.getRoles(),
        rbacApi.getPermissions(),
        rbacApi.getUsers(),
        rbacApi.getRoutePolicies(),
      ]);
      setRoles(roleRows);
      setPermissions(permissionRows);
      setUsers(userRows);
      setRoutePolicies(policyRows);
      setIsConnected(true);
    } catch (e: any) {
      setError(e?.response?.data?.message || e?.message || 'โหลดข้อมูล RBAC ไม่สำเร็จ');
      setIsConnected(false);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadMaster();
  }, [loadMaster]);

  const permissionById = useMemo(
    () => new Map(permissions.map((p) => [p.permission_id, p])),
    [permissions],
  );

  const createRoutePolicy = useCallback(async (input: CreateRoutePolicyInput) => {
    setBusy(true);
    setError(null);
    try {
      const created = await rbacApi.createRoutePolicy(input);
      setRoutePolicies((prev) => [created, ...prev]);
      flash(`เพิ่ม Route Policy สำเร็จ: ${created.http_method} ${created.route_path}`);
      return created;
    } catch (e: any) {
      const msg = e?.response?.data?.message || e?.message || 'เพิ่ม Route Policy ไม่สำเร็จ';
      setError(msg);
      throw e;
    } finally {
      setBusy(false);
    }
  }, [flash]);

  const createPermission = useCallback(async (input: CreatePermissionInput) => {
    setBusy(true);
    setError(null);
    try {
      const created = await rbacApi.createPermission(input);
      setPermissions((prev) => [...prev, created].sort((a, b) => a.permission_code.localeCompare(b.permission_code)));
      flash(`สร้าง Permission สำเร็จ: ${created.permission_code}`);
      return created;
    } catch (e: any) {
      const msg = e?.response?.data?.message || e?.message || 'สร้าง Permission ไม่สำเร็จ';
      setError(msg);
      throw e;
    } finally {
      setBusy(false);
    }
  }, [flash]);

  const stats = useMemo(() => ({
    roles: roles.length,
    permissions: permissions.length,
    users: users.length,
    routePolicies: routePolicies.length,
    activePolicies: routePolicies.filter((p) => p.is_active).length,
  }), [permissions.length, roles.length, routePolicies, users.length]);

  return {
    activeTab,
    setActiveTab,
    loading,
    busy,
    error,
    notice,
    setError,
    isConnected,
    roles,
    permissions,
    users,
    routePolicies,
    permissionById,
    stats,
    loadMaster,
    createRoutePolicy,
    createPermission,
    flash,
  };
};

export const useRbacUserAccess = (userId: number | null) => {
  const [userRoles, setUserRoles] = useState<RbacRole[]>([]);
  const [userPerms, setUserPerms] = useState<UserEffectivePermissionCode[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async (id: number) => {
    setLoading(true);
    setError(null);
    try {
      const [roles, perms] = await Promise.all([
        rbacApi.getUserRoles(id),
        rbacApi.getUserPermissionCodes(id),
      ]);
      setUserRoles(roles);
      setUserPerms(perms);
    } catch (e: any) {
      setError(e?.response?.data?.message || e?.message || 'โหลดสิทธิ์ผู้ใช้ไม่สำเร็จ');
      setUserRoles([]);
      setUserPerms([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!userId) {
      setUserRoles([]);
      setUserPerms([]);
      return;
    }
    load(userId);
  }, [load, userId]);

  const assignRole = async (roleId: number) => {
    if (!userId) return;
    await rbacApi.assignRole(userId, roleId);
    await load(userId);
  };

  const removeRole = async (roleId: number) => {
    if (!userId) return;
    await rbacApi.removeRole(userId, roleId);
    await load(userId);
  };

  return { userRoles, userPerms, loading, error, assignRole, removeRole, reload: () => userId && load(userId) };
};

export const useCheckPermission = () => {
  const [result, setResult] = useState<CheckPermissionResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const check = async (userId: number, permissionCode: string, scopeCode?: string) => {
    setLoading(true);
    setError(null);
    try {
      const res = await rbacApi.checkPermission(userId, permissionCode, scopeCode || null);
      setResult(res);
      return res;
    } catch (e: any) {
      setError(e?.response?.data?.message || e?.message || 'ตรวจสอบสิทธิ์ไม่สำเร็จ');
      setResult(null);
      throw e;
    } finally {
      setLoading(false);
    }
  };

  return { result, loading, error, check, clear: () => setResult(null) };
};
