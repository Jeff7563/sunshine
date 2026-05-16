import api from '../../../services/api';
import { unwrap } from '../../../shared/constants';
import type {
  CheckPermissionResult,
  CreatePermissionInput,
  CreateRoutePolicyInput,
  RbacPermission,
  RbacRole,
  RbacUserSummary,
  RoutePolicy,
  UserEffectivePermissionCode,
} from '../types/rbacApi.types';

export const rbacApi = {
  getRoles: async (): Promise<RbacRole[]> => {
    const res = await api.get('/api/roles');
    const data = unwrap(res);
    return Array.isArray(data) ? data : [];
  },

  getPermissions: async (): Promise<RbacPermission[]> => {
    const res = await api.get('/api/permissions');
    const data = unwrap(res);
    return Array.isArray(data) ? data : [];
  },

  createPermission: async (input: CreatePermissionInput): Promise<RbacPermission> => {
    const res = await api.post('/api/permissions', input);
    return unwrap(res);
  },

  getUsers: async (): Promise<RbacUserSummary[]> => {
    const res = await api.get('/api/users');
    const data = unwrap(res);
    return Array.isArray(data) ? data : [];
  },

  getRoutePolicies: async (): Promise<RoutePolicy[]> => {
    const res = await api.get('/api/route-policies');
    const data = unwrap(res);
    return Array.isArray(data) ? data : [];
  },

  createRoutePolicy: async (input: CreateRoutePolicyInput): Promise<RoutePolicy> => {
    const res = await api.post('/api/route-policies', input);
    return unwrap(res);
  },

  getUserRoles: async (userId: number): Promise<RbacRole[]> => {
    const res = await api.get(`/api/users/${userId}/roles`);
    const data = unwrap(res);
    return Array.isArray(data) ? data : [];
  },

  getUserPermissionCodes: async (userId: number): Promise<UserEffectivePermissionCode[]> => {
    const res = await api.get(`/api/users/${userId}/permissions`);
    const data = unwrap(res);
    const rows = Array.isArray(data?.permissions) ? data.permissions : Array.isArray(data) ? data : [];
    return rows;
  },

  assignRole: async (userId: number, roleId: number): Promise<void> => {
    await api.post(`/api/users/${userId}/roles`, { role_id: roleId });
  },

  removeRole: async (userId: number, roleId: number): Promise<void> => {
    await api.post(`/api/users/${userId}/roles/${roleId}`);
  },

  checkPermission: async (
    userId: number,
    permissionCode: string,
    scopeCode?: string | null,
  ): Promise<CheckPermissionResult> => {
    const res = await api.post('/api/check-permission', {
      user_id: userId,
      permission_code: permissionCode,
      scope_code: scopeCode || null,
    });
    return unwrap(res);
  },
};
