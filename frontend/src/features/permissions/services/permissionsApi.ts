import api from '../../../services/api';
import { unwrap } from '../../../shared/constants';
import type {
  MgmtUser,
  UserEffectivePermission,
  UserMenuVisibilityItem,
  UserMenuActionPermissionItem,
  PermissionCatalogItem,
  AcRole,
  AcDepartment,
  AcRoleTemplate,
  RolePermissionDetail,
  RoleTemplatePermissionDetail,
} from '../types/permission.types';

type RawMgmtUser = {
  ukh_id?: number;
  acc_user?: string;
  acc_fname?: string;
  acc_lname?: string;
  user_id?: number;
  username?: string;
  first_name?: string | null;
  last_name?: string | null;
  nickname?: string | null;
  roles?: string[] | null;
  role_codes?: string[] | null;
  dep_id?: number | null;
  department?: string | null;
  department_key?: string | null;
  department_group?: string | null;
  department_id?: number | null;
  department_name?: string | null;
};

const normalizeMgmtUser = (row: RawMgmtUser): MgmtUser => ({
  ukh_id: Number(row.ukh_id ?? row.user_id ?? 0),
  acc_user: String(row.acc_user ?? row.username ?? '').trim(),
  acc_fname: String(row.acc_fname ?? row.first_name ?? '').trim(),
  acc_lname: String(row.acc_lname ?? row.last_name ?? '').trim(),
  nickname: String(row.nickname ?? '').trim() || undefined,
  roles: Array.isArray(row.roles ?? row.role_codes)
    ? (row.roles ?? row.role_codes ?? [])
      .map((r) => String(r).trim().toUpperCase())
      .filter(Boolean)
    : [],
  dep_id: Number(row.dep_id ?? row.department_id ?? 0) || undefined,
  department: String(row.department ?? row.department_name ?? '').trim() || undefined,
  department_key: String(row.department_key ?? '').trim() || undefined,
  department_group: String(row.department_group ?? '').trim() || undefined,
});

type RawRole = {
  role_id?: number;
  role_code?: string;
  role_name?: string;
  is_active?: boolean;
  ac_role_id?: number;
  ac_role_code?: string | null;
  ac_role_name?: string | null;
  ac_is_active?: boolean | null;
};

const normalizeRole = (row: RawRole): AcRole => ({
  role_id: Number(row.role_id ?? row.ac_role_id ?? 0),
  role_code: String(row.role_code ?? row.ac_role_code ?? '').toUpperCase(),
  role_name: String(row.role_name ?? row.ac_role_name ?? ''),
  is_active: Boolean(row.is_active ?? row.ac_is_active ?? false),
});

type RawDepartment = {
  department_id?: number;
  department_code?: string;
  department_name?: string;
  ac_department_id?: number;
  ac_department_code?: string | null;
  ac_department_name?: string | null;
};

const normalizeDepartment = (row: RawDepartment): AcDepartment => ({
  department_id: Number(row.department_id ?? row.ac_department_id ?? 0),
  department_code: String(row.department_code ?? row.ac_department_code ?? '').trim() || undefined,
  department_name: String(row.department_name ?? row.ac_department_name ?? '').trim(),
});

type RawRoleTemplate = {
  role_template_id?: number;
  department_id?: number;
  template_name?: string;
  ac_role_template_id?: number;
  ac_department_id?: number | null;
  ac_template_name?: string | null;
};

type RawPermission = {
  permission_id?: number;
  permission_code?: string;
  permission_name?: string | null;
  ac_permission_id?: number;
  ac_permission_code?: string | null;
  ac_permission_name?: string | null;
};

const normalizePermission = (row: RawPermission): PermissionCatalogItem => ({
  permission_id: Number(row.permission_id ?? row.ac_permission_id ?? 0),
  permission_code: String(row.permission_code ?? row.ac_permission_code ?? '').trim().toUpperCase(),
  permission_name: String(row.permission_name ?? row.ac_permission_name ?? '').trim() || undefined,
});

const normalizeRoleTemplate = (row: RawRoleTemplate): AcRoleTemplate => ({
  role_template_id: Number(row.role_template_id ?? row.ac_role_template_id ?? 0),
  department_id: Number(row.department_id ?? row.ac_department_id ?? 0),
  template_name: String(row.template_name ?? row.ac_template_name ?? '').trim(),
});

export const permissionsApi = {
  getPermissionsCatalog: async (): Promise<PermissionCatalogItem[]> => {
    const res = await api.get('/api/permissions');
    const data = unwrap(res);
    const rows: RawPermission[] = Array.isArray(data) ? data : [];
    return rows
      .map(normalizePermission)
      .filter((row) => row.permission_id > 0 && row.permission_code.length > 0);
  },

  getUsers: async (): Promise<MgmtUser[]> => {
    const res = await api.get('/api/users');
    const data = unwrap(res);
    const rows: RawMgmtUser[] = Array.isArray(data) ? data : [];
    return rows
      .map(normalizeMgmtUser)
      .filter((user) => user.ukh_id > 0 && user.acc_user.length > 0);
  },

  getUserPermissions: async (ukh_id: number): Promise<UserEffectivePermission[]> => {
    const res = await api.get(`/api/users/${ukh_id}/menu-access`);
    const data = unwrap(res);
    return Array.isArray(data?.menus) ? data.menus : Array.isArray(data) ? data : [];
  },

  getUserMenuVisibility: async (ukh_id: number): Promise<UserMenuVisibilityItem[]> => {
    const res = await api.get(`/api/users/${ukh_id}/menu-visibility`);
    const data = unwrap(res);
    const rows: UserMenuVisibilityItem[] = Array.isArray(data?.menus)
      ? data.menus
      : Array.isArray(data)
        ? data
        : [];

    return rows
      .map((row) => ({
        menu_id: Number(row.menu_id ?? 0),
        menu_code: String(row.menu_code ?? '').trim(),
        menu_name: String(row.menu_name ?? '').trim(),
        permission_id: row.permission_id != null ? Number(row.permission_id) : undefined,
        has_role_view: Boolean(row.has_role_view),
        has_direct_view: Boolean(row.has_direct_view),
        can_view: Boolean(row.can_view),
      }))
      .filter((row) => row.menu_id > 0 && row.menu_code.length > 0);
  },

  setUserMenuVisibility: async (
    ukh_id: number,
    menu_id: number,
    permission_id: number,
    is_allow: boolean,
  ): Promise<void> => {
    await api.post(`/api/users/${ukh_id}/menu-visibility/${menu_id}`, {
      permission_id,
      is_allow,
    });
  },

  getUserMenuActionPermissions: async (ukh_id: number): Promise<UserMenuActionPermissionItem[]> => {
    const res = await api.get(`/api/users/${ukh_id}/menu-action-permissions`);
    const data = unwrap(res);
    const rows: UserMenuActionPermissionItem[] = Array.isArray(data?.items)
      ? data.items
      : Array.isArray(data)
        ? data
        : [];

    return rows
      .map((row) => ({
        menu_id: Number(row.menu_id ?? 0),
        menu_code: String(row.menu_code ?? '').trim(),
        menu_name: String(row.menu_name ?? '').trim(),
        action_code: String(row.action_code ?? '').toUpperCase().trim(),
        permission_id: Number(row.permission_id ?? 0),
        has_role_permission: Boolean(row.has_role_permission),
        has_direct_permission: Boolean(row.has_direct_permission),
        is_allowed: Boolean(row.is_allowed),
      }))
      .filter((row) => row.menu_id > 0 && row.permission_id > 0 && row.action_code.length > 0);
  },

  setUserMenuPermission: async (
    ukh_id: number,
    menu_id: number,
    permission_id: number,
    is_allow: boolean,
  ): Promise<void> => {
    await api.post(`/api/users/${ukh_id}/menu-permissions/${menu_id}`, {
      permission_id,
      is_allow,
    });
  },

  getRoles: async (): Promise<AcRole[]> => {
    const res = await api.get('/api/roles');
    const data = unwrap(res);
    const rows: RawRole[] = Array.isArray(data) ? data : [];
    return rows
      .map(normalizeRole)
      .filter((r) => r.role_id > 0 && r.role_code.length > 0);
  },

  assignRole: async (ukh_id: number, role_id: number): Promise<void> => {
    await api.post(`/api/users/${ukh_id}/roles`, { role_id });
  },

  removeRole: async (ukh_id: number, role_id: number): Promise<void> => {
    await api.post(`/api/users/${ukh_id}/roles/${role_id}`);
  },

  getRolePermissionsDetail: async (role_id: number): Promise<RolePermissionDetail | null> => {
    const res = await api.get(`/ac/mgmt/roles/${role_id}/permissions/detail`);
    const data = unwrap(res);
    return data ?? null;
  },

  grantPermission: async (
    role_id: number,
    menu_id: number,
    permission_id: number,
    is_allow: boolean
  ): Promise<void> => {
    await api.post('/ac/mgmt/grant-permission', {
      role_id,
      menu_id,
      permission_id,
      is_allow,
    });
  },

  getDepartments: async (): Promise<AcDepartment[]> => {
    const res = await api.get('/ac/departments');
    const data = unwrap(res);
    const rows: RawDepartment[] = Array.isArray(data) ? data : [];
    return rows
      .map(normalizeDepartment)
      .filter((d) => d.department_id > 0 && d.department_name.length > 0);
  },

  getRoleTemplates: async (): Promise<AcRoleTemplate[]> => {
    const res = await api.get('/ac/role-templates');
    const data = unwrap(res);
    const rows: RawRoleTemplate[] = Array.isArray(data) ? data : [];
    return rows
      .map(normalizeRoleTemplate)
      .filter((t) => t.role_template_id > 0 && t.department_id > 0);
  },

  createRoleTemplate: async (
    department_id: number,
    template_name?: string
  ): Promise<AcRoleTemplate> => {
    const res = await api.post('/ac/mgmt/role-templates', {
      department_id,
      template_name,
    });
    const data = unwrap(res);
    return {
      role_template_id: Number(data?.role_template_id ?? 0),
      department_id: Number(data?.department_id ?? department_id),
      template_name: String(data?.template_name ?? template_name ?? `Department ${department_id} Template`),
    };
  },

  getRoleTemplatePermissionsDetail: async (
    role_template_id: number
  ): Promise<RoleTemplatePermissionDetail | null> => {
    const res = await api.get(`/ac/mgmt/role-templates/${role_template_id}/permissions/detail`);
    const data = unwrap(res);
    return data ?? null;
  },

  grantTemplatePermission: async (
    role_template_id: number,
    menu_id: number,
    permission_id: number,
    is_allow: boolean
  ): Promise<void> => {
    await api.post(`/ac/mgmt/role-templates/${role_template_id}/grant-permission`, {
      menu_id,
      permission_id,
      is_allow,
    });
  },
};
