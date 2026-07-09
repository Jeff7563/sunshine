// RegionAPI: API layer for System Users
// File: ac/users/api.ts

import { requestJson } from '../../shared';
import { unwrapRows, type ApiResponse } from '../../og/shared';
import { normalizeIn, normalizeOut, pickUserId } from '../../rbac/normalize';
import type {
  SystemUser,
  AssignUserRolesRequest,
  UpdateUserRolesRequest,
  AssignUserCompaniesRequest,
  AssignUserBranchesRequest
} from './types';

const body = (payload: unknown) => JSON.stringify(normalizeIn(payload));

export const systemUserAPI = {
  /**
   * Fetch all system users
   */
  listUsers: async (): Promise<SystemUser[]> => {
    const res = await requestJson<ApiResponse<SystemUser[]> | SystemUser[]>(
      '/api/rbac/users',
      { method: 'GET' },
      'Failed to fetch system users'
    );
    return normalizeOut(unwrapRows(res));
  },

  /**
   * Toggle a user's active status
   */
  toggleStatus: async (id: number, isActive: boolean): Promise<void> => {
    await requestJson<void>(
      `/api/rbac/users/${id}/toggle`,
      { method: 'POST', body: JSON.stringify({ is_active: isActive }) },
      'Failed to toggle user status'
    );
  },

  /**
   * Assign roles to a user by role_ids
   */
  assignRoles: async (payload: AssignUserRolesRequest): Promise<unknown> => {
    return await requestJson<unknown>(
      '/api/rbac/users/assign-roles',
      { method: 'POST', body: body(payload) },
      'Failed to assign user roles'
    );
  },

  /**
   * Update roles for a user by role_codes
   */
  updateRoles: async (userId: number, payload: UpdateUserRolesRequest): Promise<unknown> => {
    return await requestJson<unknown>(
      `/api/rbac/users/${userId}/roles`,
      { method: 'PUT', body: body(payload) },
      'Failed to update user roles'
    );
  },

  /**
   * Assign companies to a user
   */
  assignCompanies: async (payload: AssignUserCompaniesRequest): Promise<unknown> => {
    return await requestJson<unknown>(
      `/api/rbac/users/${pickUserId(payload as any)}/companies`,
      { method: 'POST', body: body(payload) },
      'Failed to assign user companies'
    );
  },

  /**
   * Assign branches to a user
   */
  assignBranches: async (payload: AssignUserBranchesRequest): Promise<unknown> => {
    return await requestJson<unknown>(
      `/api/rbac/users/${pickUserId(payload as any)}/branches`,
      { method: 'POST', body: body(payload) },
      'Failed to assign user branches'
    );
  }
};
