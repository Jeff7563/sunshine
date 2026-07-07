// RegionAPI: API layer
// File: rbac\api.ts
// Purpose: Call backend RBAC endpoints and return typed data.

import { requestJson } from '../shared';
import { unwrapRow, unwrapRows, type ApiResponse } from '../og/shared';
import type {
  RbacAssignMenuPermissionsRequest,
  RbacAssignRolePermissionsRequest,
  RbacAssignUserRolesRequest,
  RbacBulkUserPermissionsRequest,
  RbacRole,
  RbacSaveMatrixRequest,
  RbacUpdateUserRolesRequest,
  RbacUserPermissionModel,
  RbacAssignUserCompaniesRequest,
  RbacUser,
  RbacModule,
} from './types';

export const rbacAPI = {

  listRoles: async (): Promise<RbacRole[]> => {
    const res = await requestJson<ApiResponse<RbacRole[]> | RbacRole[]>('/api/rbac/roles', { method: 'GET' }, 'Failed to fetch roles');
    return unwrapRows(res);
  },
  createRole: async (payload: Partial<RbacRole>): Promise<RbacRole | undefined> => {
    const res = await requestJson<ApiResponse<RbacRole> | RbacRole>('/api/rbac/roles', { method: 'POST', body: JSON.stringify(payload) }, 'Failed to create role');
    return unwrapRow(res);
  },
  deleteRole: async (id: number): Promise<void> => {
    await requestJson<unknown>(`/api/rbac/roles/${id}`, { method: 'DELETE' }, 'Failed to delete role');
  },
  updateRole: async (id: number, payload: { role_name?: string; description?: string }): Promise<void> => {
    await requestJson<unknown>(`/api/rbac/roles/${id}`, { method: 'PUT', body: JSON.stringify(payload) }, 'Failed to update role');
  },
  assignRolePermissions: async (payload: RbacAssignRolePermissionsRequest): Promise<unknown> => {
    return await requestJson<unknown>('/api/rbac/roles/assign-permissions', { method: 'POST', body: JSON.stringify(payload) }, 'Failed to assign role permissions');
  },

  listMatrix: async (): Promise<unknown> => {
    const res = await requestJson<unknown>('/api/rbac/matrix', { method: 'GET' }, 'Failed to fetch matrix');
    return unwrapRow(res) || (res as any)?.data || res;
  },
  saveMatrix: async (payload: RbacSaveMatrixRequest): Promise<unknown> => {
    return await requestJson<unknown>('/api/rbac/matrix', { method: 'POST', body: JSON.stringify(payload) }, 'Failed to save matrix');
  },

  getUserPermissions: async (id: number): Promise<RbacUserPermissionModel[]> => {
    const res = await requestJson<ApiResponse<RbacUserPermissionModel[]> | RbacUserPermissionModel[]>(`/api/rbac/user-permissions/${id}`, { method: 'GET' }, 'Failed to fetch user permissions');
    return unwrapRows(res);
  },
  saveUserPermissionsBulk: async (payload: RbacBulkUserPermissionsRequest): Promise<unknown> => {
    return await requestJson<unknown>('/api/rbac/user-permissions/bulk', { method: 'POST', body: JSON.stringify(payload) }, 'Failed to save user permissions');
  },
  updateUserRoles: async (id: number, payload: RbacUpdateUserRolesRequest): Promise<unknown> => {
    return await requestJson<unknown>(`/api/rbac/users/${id}/roles`, { method: 'POST', body: JSON.stringify(payload) }, 'Failed to update user roles');
  },
  toggleUserStatus: async (id: number, _isActive: boolean): Promise<unknown> => {
    return await requestJson<unknown>(`/api/rbac/users/${id}/toggle`, { method: 'POST' }, 'Failed to toggle user status');
  },
  addIntraUser: async (payload: any): Promise<unknown> => {
    return await requestJson<unknown>('/api/rbac/users/add-intra', { method: 'POST', body: JSON.stringify(payload) }, 'Failed to add intra user');
  },

  listModules: async (): Promise<RbacModule[]> => {
    const res = await requestJson<ApiResponse<RbacModule[]> | RbacModule[]>('/api/rbac/modules', { method: 'GET' }, 'Failed to fetch modules');
    return unwrapRows(res);
  },
  listResources: async (): Promise<unknown[]> => {
    const res = await requestJson<ApiResponse<unknown[]> | unknown[]>('/api/rbac/resources', { method: 'GET' }, 'Failed to fetch resources');
    return unwrapRows(res);
  },
  createModule: async (payload: Record<string, unknown>): Promise<RbacModule> => {
    const res = await requestJson<ApiResponse<RbacModule> | RbacModule>('/api/rbac/modules', { method: 'POST', body: JSON.stringify(payload) }, 'Failed to create module');
    return unwrapRow(res) as RbacModule;
  },
  updateModule: async (moduleId: number, payload: { module_name: string }): Promise<RbacModule> => {
    const res = await requestJson<ApiResponse<RbacModule> | RbacModule>(`/api/rbac/modules/${moduleId}`, { method: 'PUT', body: JSON.stringify(payload) }, 'Failed to update module');
    return unwrapRow(res) as RbacModule;
  },
  deleteModule: async (moduleId: number): Promise<void> => {
    await requestJson<unknown>(`/api/rbac/modules/${moduleId}`, { method: 'DELETE' }, 'Failed to delete module');
  },
  createResource: async (payload: Record<string, unknown>): Promise<unknown> => {
    const res = await requestJson<ApiResponse<unknown> | unknown>('/api/rbac/resources', { method: 'POST', body: JSON.stringify(payload) }, 'Failed to create resource');
    return unwrapRow(res);
  },
  deleteResource: async (resourceId: number): Promise<void> => {
    await requestJson<unknown>(`/api/rbac/resources/${resourceId}`, { method: 'DELETE' }, 'Failed to delete resource');
  },
  listMenus: async (): Promise<unknown[]> => {
    const res = await requestJson<ApiResponse<unknown[]> | unknown[]>('/api/rbac/menus', { method: 'GET' }, 'Failed to fetch menus');
    return unwrapRows(res);
  },
  getMyMenus: async (): Promise<unknown[]> => {
    const res = await requestJson<ApiResponse<unknown[]> | unknown[]>('/api/rbac/my-menus', { method: 'GET' }, 'Failed to fetch my menus');
    return unwrapRows(res);
  },
  createMenu: async (payload: Record<string, unknown>): Promise<unknown> => {
    return await requestJson<unknown>('/api/rbac/menus', { method: 'POST', body: JSON.stringify(payload) }, 'Failed to create menu');
  },
  updateMenu: async (id: number, payload: Record<string, unknown>): Promise<unknown> => {
    return await requestJson<unknown>(`/api/rbac/menus/${id}`, { method: 'PUT', body: JSON.stringify(payload) }, 'Failed to update menu');
  },
  deleteMenu: async (id: number): Promise<void> => {
    await requestJson<unknown>(`/api/rbac/menus/${id}`, { method: 'DELETE' }, 'Failed to delete menu');
  },
  assignMenuPermissions: async (payload: RbacAssignMenuPermissionsRequest): Promise<unknown> => {
    return await requestJson<unknown>('/api/rbac/menus/assign-permissions', { method: 'POST', body: JSON.stringify(payload) }, 'Failed to assign menu permissions');
  },
  toggleMenuStatus: async (id: number): Promise<unknown> => {
    return await requestJson<unknown>(`/api/rbac/menus/${id}/toggle`, { method: 'POST' }, 'Failed to toggle menu status');
  },

  listUsers: async (): Promise<RbacUser[]> => {
    const res = await requestJson<ApiResponse<RbacUser[]> | RbacUser[]>('/api/rbac/users', { method: 'GET' }, 'Failed to fetch users');
    return unwrapRows(res);
  },
  assignUserRoles: async (payload: RbacAssignUserRolesRequest): Promise<unknown> => {
    return await requestJson<unknown>('/api/rbac/users/assign-roles', { method: 'POST', body: JSON.stringify(payload) }, 'Failed to assign user roles');
  },
  assignUserCompanies: async (payload: RbacAssignUserCompaniesRequest): Promise<unknown> => {
    return await requestJson<unknown>(`/api/rbac/users/${payload.user_id}/companies`, { method: 'POST', body: JSON.stringify(payload) }, 'Failed to assign user companies');
  },
  assignUserBranches: async (payload: { user_id: number; branch_ids: number[] }): Promise<unknown> => {
    return await requestJson<unknown>(`/api/rbac/users/${payload.user_id}/branches`, { method: 'POST', body: JSON.stringify(payload) }, 'Failed to assign user branches');
  },

  listActions: async (): Promise<any[]> => {
    const res = await requestJson<ApiResponse<any[]> | any[]>('/api/rbac/actions', { method: 'GET' }, 'Failed to fetch actions');
    return unwrapRows(res);
  },
  createAction: async (payload: any): Promise<any> => {
    const res = await requestJson<ApiResponse<any> | any>('/api/rbac/actions', { method: 'POST', body: JSON.stringify(payload) }, 'Failed to create action');
    return unwrapRow(res);
  },
  updateAction: async (id: number, payload: any): Promise<any> => {
    const res = await requestJson<ApiResponse<any> | any>(`/api/rbac/actions/${id}`, { method: 'PUT', body: JSON.stringify(payload) }, 'Failed to update action');
    return unwrapRow(res);
  },
  deleteAction: async (id: number): Promise<void> => {
    await requestJson<void>(`/api/rbac/actions/${id}`, { method: 'DELETE' }, 'Failed to delete action');
  },
  toggleActionStatus: async (id: number): Promise<void> => {
    await requestJson<void>(`/api/rbac/actions/${id}/toggle`, { method: 'POST' }, 'Failed to toggle action status');
  },

  listTemplates: async (): Promise<any[]> => {
    const res = await requestJson<ApiResponse<any[]> | any[]>('/api/rbac/templates', { method: 'GET' }, 'Failed to fetch templates');
    return unwrapRows(res);
  },
  createTemplate: async (payload: any): Promise<any> => {
    const res = await requestJson<ApiResponse<any> | any>('/api/rbac/templates', { method: 'POST', body: JSON.stringify(payload) }, 'Failed to create template');
    return unwrapRow(res);
  },
  updateTemplate: async (id: number, payload: any): Promise<any> => {
    const res = await requestJson<ApiResponse<any> | any>(`/api/rbac/templates/${id}`, { method: 'PUT', body: JSON.stringify(payload) }, 'Failed to update template');
    return unwrapRow(res);
  },
  deleteTemplate: async (id: number): Promise<void> => {
    await requestJson<void>(`/api/rbac/templates/${id}`, { method: 'DELETE' }, 'Failed to delete template');
  },
  applyTemplate: async (userId: number): Promise<void> => {
    await requestJson<void>(`/api/rbac/users/${userId}/apply-template`, { method: 'POST' }, 'Failed to apply template');
  },
  getTemplatePermissions: async (id: number): Promise<any[]> => {
    const res = await requestJson<ApiResponse<any[]> | any[]>(`/api/rbac/templates/${id}/permissions`, { method: 'GET' }, 'Failed to fetch template permissions');
    return unwrapRows(res);
  },
  saveTemplatePermissionsBulk: async (payload: any): Promise<unknown> => {
    return await requestJson<unknown>('/api/rbac/templates/permissions/bulk', { method: 'POST', body: JSON.stringify(payload) }, 'Failed to save template permissions');
  },
};
