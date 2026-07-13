// RegionAPI: API layer
// File: rbac\api.ts
// Purpose: Call backend RBAC endpoints and return typed data.
//
// The backend uses verbose column names (ac_*_id / og_*_id) while these UI
// components use short names (role_id / user_id / ...). normalizeOut adds the
// short aliases to responses; normalizeIn adds the verbose keys to request
// bodies so the backend can deserialize them. See ./normalize.

import { requestJson } from '../shared';
import { unwrapRow, unwrapRows, type ApiResponse } from '../og/shared';
import { normalizeIn, normalizeOut, pickUserId } from './normalize';
import type {
  AssignMenuPermissionsRequest,
  AssignPermissionRequest,
  AssignUserRolesRequest,
  BulkUserPermissionsRequest,
  RbacRole,
  SaveMatrixRequest,
  UpdateUserRolesRequest,
  UserPermissionModel,
  AssignUserCompaniesRequest,
  RbacUser,
  RbacModule,
} from './types';

const body = (payload: unknown) => JSON.stringify(normalizeIn(payload));

export const rbacAPI = {

  listRoles: async (): Promise<RbacRole[]> => {
    const res = await requestJson<ApiResponse<RbacRole[]> | RbacRole[]>('/api/rbac/roles', { method: 'GET' }, 'Failed to fetch roles');
    return normalizeOut(unwrapRows(res));
  },
  createRole: async (payload: Partial<RbacRole>): Promise<RbacRole | undefined> => {
    const res = await requestJson<ApiResponse<RbacRole> | RbacRole>('/api/rbac/roles', { method: 'POST', body: body(payload) }, 'Failed to create role');
    return normalizeOut(unwrapRow(res));
  },
  deleteRole: async (id: number): Promise<void> => {
    await requestJson<unknown>(`/api/rbac/roles/${id}`, { method: 'DELETE' }, 'Failed to delete role');
  },
  updateRole: async (id: number, payload: { role_name?: string; description?: string; is_global?: boolean }): Promise<void> => {
    await requestJson<unknown>(`/api/rbac/roles/${id}`, { method: 'PUT', body: body(payload) }, 'Failed to update role');
  },
  assignRolePermissions: async (payload: AssignPermissionRequest): Promise<unknown> => {
    return await requestJson<unknown>('/api/rbac/roles/assign-permissions', { method: 'POST', body: body(payload) }, 'Failed to assign role permissions');
  },

  listMatrix: async (): Promise<unknown> => {
    const res = await requestJson<unknown>('/api/rbac/matrix', { method: 'GET' }, 'Failed to fetch matrix');
    return normalizeOut(unwrapRow(res) || (res as any)?.data || res);
  },
  saveMatrix: async (payload: SaveMatrixRequest): Promise<unknown> => {
    return await requestJson<unknown>('/api/rbac/matrix', { method: 'POST', body: body(payload) }, 'Failed to save matrix');
  },

  getUserPermissions: async (id: number): Promise<UserPermissionModel[]> => {
    const res = await requestJson<ApiResponse<UserPermissionModel[]> | UserPermissionModel[]>(`/api/rbac/user-permissions/${id}`, { method: 'GET' }, 'Failed to fetch user permissions');
    return normalizeOut(unwrapRows(res));
  },
  saveUserPermissionsBulk: async (payload: BulkUserPermissionsRequest): Promise<unknown> => {
    return await requestJson<unknown>('/api/rbac/user-permissions/bulk', { method: 'POST', body: body(payload) }, 'Failed to save user permissions');
  },
  updateUserRoles: async (id: number, payload: UpdateUserRolesRequest): Promise<unknown> => {
    return await requestJson<unknown>(`/api/rbac/users/${id}/roles`, { method: 'POST', body: body(payload) }, 'Failed to update user roles');
  },
  toggleUserStatus: async (id: number, _isActive: boolean): Promise<unknown> => {
    return await requestJson<unknown>(`/api/rbac/users/${id}/toggle`, { method: 'POST' }, 'Failed to toggle user status');
  },
  addIntraUser: async (payload: any): Promise<unknown> => {
    return await requestJson<unknown>('/api/rbac/users/add-intra', { method: 'POST', body: body(payload) }, 'Failed to add intra user');
  },

  listModules: async (): Promise<RbacModule[]> => {
    const res = await requestJson<ApiResponse<RbacModule[]> | RbacModule[]>('/api/rbac/modules', { method: 'GET' }, 'Failed to fetch modules');
    return normalizeOut(unwrapRows(res));
  },
  listResources: async (): Promise<unknown[]> => {
    const res = await requestJson<ApiResponse<unknown[]> | unknown[]>('/api/rbac/resources', { method: 'GET' }, 'Failed to fetch resources');
    return normalizeOut(unwrapRows(res));
  },
  createModule: async (payload: Record<string, unknown>): Promise<RbacModule> => {
    const res = await requestJson<ApiResponse<RbacModule> | RbacModule>('/api/rbac/modules', { method: 'POST', body: body(payload) }, 'Failed to create module');
    return normalizeOut(unwrapRow(res)) as RbacModule;
  },
  updateModule: async (moduleId: number, payload: { module_name: string }): Promise<RbacModule> => {
    const res = await requestJson<ApiResponse<RbacModule> | RbacModule>(`/api/rbac/modules/${moduleId}`, { method: 'PUT', body: body(payload) }, 'Failed to update module');
    return normalizeOut(unwrapRow(res)) as RbacModule;
  },
  deleteModule: async (moduleId: number): Promise<void> => {
    await requestJson<unknown>(`/api/rbac/modules/${moduleId}`, { method: 'DELETE' }, 'Failed to delete module');
  },
  createResource: async (payload: Record<string, unknown>): Promise<unknown> => {
    const res = await requestJson<ApiResponse<unknown> | unknown>('/api/rbac/resources', { method: 'POST', body: body(payload) }, 'Failed to create resource');
    return normalizeOut(unwrapRow(res));
  },
  deleteResource: async (resourceId: number): Promise<void> => {
    await requestJson<unknown>(`/api/rbac/resources/${resourceId}`, { method: 'DELETE' }, 'Failed to delete resource');
  },
  listMenus: async (): Promise<unknown[]> => {
    const res = await requestJson<ApiResponse<unknown[]> | unknown[]>('/api/rbac/menus', { method: 'GET' }, 'Failed to fetch menus');
    return normalizeOut(unwrapRows(res));
  },
  getMyMenus: async (): Promise<unknown[]> => {
    const res = await requestJson<ApiResponse<unknown[]> | unknown[]>('/api/rbac/my-menus', { method: 'GET' }, 'Failed to fetch my menus');
    return normalizeOut(unwrapRows(res));
  },
  createMenu: async (payload: Record<string, unknown>): Promise<unknown> => {
    return await requestJson<unknown>('/api/rbac/menus', { method: 'POST', body: body(payload) }, 'Failed to create menu');
  },
  updateMenu: async (id: number, payload: Record<string, unknown>): Promise<unknown> => {
    return await requestJson<unknown>(`/api/rbac/menus/${id}`, { method: 'PUT', body: body(payload) }, 'Failed to update menu');
  },
  deleteMenu: async (id: number): Promise<void> => {
    await requestJson<unknown>(`/api/rbac/menus/${id}`, { method: 'DELETE' }, 'Failed to delete menu');
  },
  assignMenuPermissions: async (payload: AssignMenuPermissionsRequest): Promise<unknown> => {
    return await requestJson<unknown>('/api/rbac/menus/assign-permissions', { method: 'POST', body: body(payload) }, 'Failed to assign menu permissions');
  },
  toggleMenuStatus: async (id: number): Promise<unknown> => {
    return await requestJson<unknown>(`/api/rbac/menus/${id}/toggle`, { method: 'POST' }, 'Failed to toggle menu status');
  },

  /** ระบุ companyOsId เพื่อดูสิทธิ์ของผู้ใช้ในบริษัทนั้น (ไม่ระบุ = บริษัทที่กำลังทำงานอยู่) */
  listUsers: async (companyOsId?: number): Promise<RbacUser[]> => {
    const query = companyOsId ? `?company_os_id=${companyOsId}` : '';
    const res = await requestJson<ApiResponse<RbacUser[]> | RbacUser[]>(`/api/rbac/users${query}`, { method: 'GET' }, 'Failed to fetch users');
    return normalizeOut(unwrapRows(res));
  },
  assignUserRoles: async (payload: AssignUserRolesRequest): Promise<unknown> => {
    return await requestJson<unknown>('/api/rbac/users/assign-roles', { method: 'POST', body: body(payload) }, 'Failed to assign user roles');
  },
  assignUserCompanies: async (payload: AssignUserCompaniesRequest): Promise<unknown> => {
    return await requestJson<unknown>(`/api/rbac/users/${pickUserId(payload as any)}/companies`, { method: 'POST', body: body(payload) }, 'Failed to assign user companies');
  },
  assignUserBranches: async (payload: { user_id: number; branch_ids: number[] }): Promise<unknown> => {
    return await requestJson<unknown>(`/api/rbac/users/${pickUserId(payload as any)}/branches`, { method: 'POST', body: body(payload) }, 'Failed to assign user branches');
  },

  listActions: async (): Promise<any[]> => {
    const res = await requestJson<ApiResponse<any[]> | any[]>('/api/rbac/actions', { method: 'GET' }, 'Failed to fetch actions');
    return normalizeOut(unwrapRows(res));
  },
  createAction: async (payload: any): Promise<any> => {
    const res = await requestJson<ApiResponse<any> | any>('/api/rbac/actions', { method: 'POST', body: body(payload) }, 'Failed to create action');
    return normalizeOut(unwrapRow(res));
  },
  updateAction: async (id: number, payload: any): Promise<any> => {
    const res = await requestJson<ApiResponse<any> | any>(`/api/rbac/actions/${id}`, { method: 'PUT', body: body(payload) }, 'Failed to update action');
    return normalizeOut(unwrapRow(res));
  },
  deleteAction: async (id: number): Promise<void> => {
    await requestJson<void>(`/api/rbac/actions/${id}`, { method: 'DELETE' }, 'Failed to delete action');
  },
  toggleActionStatus: async (id: number): Promise<void> => {
    await requestJson<void>(`/api/rbac/actions/${id}/toggle`, { method: 'POST' }, 'Failed to toggle action status');
  },

  listTemplates: async (): Promise<any[]> => {
    const res = await requestJson<ApiResponse<any[]> | any[]>('/api/rbac/templates', { method: 'GET' }, 'Failed to fetch templates');
    return normalizeOut(unwrapRows(res));
  },
  createTemplate: async (payload: any): Promise<any> => {
    const res = await requestJson<ApiResponse<any> | any>('/api/rbac/templates', { method: 'POST', body: body(payload) }, 'Failed to create template');
    return normalizeOut(unwrapRow(res));
  },
  updateTemplate: async (id: number, payload: any): Promise<any> => {
    const res = await requestJson<ApiResponse<any> | any>(`/api/rbac/templates/${id}`, { method: 'PUT', body: body(payload) }, 'Failed to update template');
    return normalizeOut(unwrapRow(res));
  },
  deleteTemplate: async (id: number): Promise<void> => {
    await requestJson<void>(`/api/rbac/templates/${id}`, { method: 'DELETE' }, 'Failed to delete template');
  },
  /** เอาสิทธิ์ทั้งชุดจากเทมเพลตมาใส่ให้ผู้ใช้ในบริษัทที่ระบุ */
  applyTemplate: async (userId: number, templateId: number, companyOsId?: number): Promise<void> => {
    await requestJson<void>(
      `/api/rbac/users/${userId}/apply-template`,
      { method: 'POST', body: JSON.stringify({ ac_permission_templates_id: templateId, company_os_id: companyOsId }) },
      'Failed to apply template',
    );
  },
  getTemplatePermissions: async (id: number): Promise<any[]> => {
    const res = await requestJson<ApiResponse<any[]> | any[]>(`/api/rbac/templates/${id}/permissions`, { method: 'GET' }, 'Failed to fetch template permissions');
    return normalizeOut(unwrapRows(res));
  },
  saveTemplatePermissionsBulk: async (payload: any): Promise<unknown> => {
    return await requestJson<unknown>('/api/rbac/templates/permissions/bulk', { method: 'POST', body: body(payload) }, 'Failed to save template permissions');
  },
};
