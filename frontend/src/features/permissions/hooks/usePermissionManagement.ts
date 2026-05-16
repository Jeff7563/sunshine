import { useState, useEffect, useCallback } from 'react';
import { permissionsApi } from '../services/permissionsApi';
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

type UsePermissionManagementOptions = {
  includeUserDirectory?: boolean;
  includeDepartmentTemplates?: boolean;
};

export const usePermissionManagement = ({
  includeUserDirectory = true,
  includeDepartmentTemplates = false,
}: UsePermissionManagementOptions = {}) => {
  const [users, setUsers] = useState<MgmtUser[]>([]);
  const [roles, setRoles] = useState<AcRole[]>([]);
  const [permissionCatalog, setPermissionCatalog] = useState<PermissionCatalogItem[]>([]);
  const [selectedUkhId, setSelectedUkhId] = useState<number | null>(null);
  const [permissions, setPermissions] = useState<UserEffectivePermission[]>([]);
  const [menuVisibility, setMenuVisibility] = useState<UserMenuVisibilityItem[]>([]);
  const [menuActionPermissions, setMenuActionPermissions] = useState<UserMenuActionPermissionItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingPerms, setLoadingPerms] = useState(false);
  const [loadingMenuVisibility, setLoadingMenuVisibility] = useState(false);
  const [loadingMenuActionPermissions, setLoadingMenuActionPermissions] = useState(false);
  const [rolePermissionDetail, setRolePermissionDetail] = useState<RolePermissionDetail | null>(null);
  const [loadingRolePerms, setLoadingRolePerms] = useState(false);
  const [departments, setDepartments] = useState<AcDepartment[]>([]);
  const [roleTemplates, setRoleTemplates] = useState<AcRoleTemplate[]>([]);
  const [departmentPermissionDetail, setDepartmentPermissionDetail] = useState<RoleTemplatePermissionDetail | null>(null);
  const [loadingDepartmentPerms, setLoadingDepartmentPerms] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [search, setSearch] = useState('');

  const flash = (msg: string) => {
    setNotice(msg);
    setTimeout(() => setNotice(null), 3000);
  };

  useEffect(() => {
    const init = async () => {
      setLoading(true);
      setError(null);
      try {
        const tasks: Promise<void>[] = [];

        if (includeUserDirectory) {
          tasks.push((async () => {
            const [u, r, p] = await Promise.all([
              permissionsApi.getUsers(),
              permissionsApi.getRoles(),
              permissionsApi.getPermissionsCatalog(),
            ]);
            setUsers(u);
            setRoles(r);
            setPermissionCatalog(p);
          })());
        }

        if (includeDepartmentTemplates) {
          tasks.push((async () => {
            const [d, t] = await Promise.all([
              permissionsApi.getDepartments(),
              permissionsApi.getRoleTemplates(),
            ]);
            setDepartments(d);
            setRoleTemplates(t);
          })());
        }

        await Promise.all(tasks);
      } catch (e: any) {
        setError(e.message || 'โหลดข้อมูลไม่สำเร็จ');
      } finally {
        setLoading(false);
      }
    };
    init();
  }, [includeDepartmentTemplates, includeUserDirectory]);

  useEffect(() => {
    if (!includeUserDirectory || selectedUkhId == null) {
      setPermissions([]);
      setMenuVisibility([]);
      setMenuActionPermissions([]);
      return;
    }
    const load = async () => {
      setLoadingPerms(true);
      setLoadingMenuVisibility(true);
      setLoadingMenuActionPermissions(true);
      try {
        const [perms, visibility, actionPermissions] = await Promise.all([
          permissionsApi.getUserPermissions(selectedUkhId),
          permissionsApi.getUserMenuVisibility(selectedUkhId),
          permissionsApi.getUserMenuActionPermissions(selectedUkhId),
        ]);
        setPermissions(perms);
        setMenuVisibility(visibility);
        setMenuActionPermissions(actionPermissions);
      } catch (e: any) {
        setError(e.message || 'โหลดสิทธิ์ไม่สำเร็จ');
      } finally {
        setLoadingPerms(false);
        setLoadingMenuVisibility(false);
        setLoadingMenuActionPermissions(false);
      }
    };
    load();
  }, [includeUserDirectory, selectedUkhId]);

  const refreshUsers = async () => {
    try {
      const u = await permissionsApi.getUsers();
      setUsers(u);
    } catch (e: any) {
      setError(e.message || 'รีเฟรชไม่สำเร็จ');
    }
  };

  const assignRole = useCallback(async (ukh_id: number, role_id: number) => {
    setError(null);
    try {
      await permissionsApi.assignRole(ukh_id, role_id);
      await refreshUsers();
      if (selectedUkhId === ukh_id) {
        const perms = await permissionsApi.getUserPermissions(ukh_id);
        setPermissions(perms);
      }
      flash('เพิ่ม role เรียบร้อย');
    } catch (e: any) {
      setError(e?.response?.data?.message || e.message || 'เพิ่ม role ไม่สำเร็จ');
    }
  }, [selectedUkhId]);

  const removeRole = useCallback(async (ukh_id: number, role_id: number) => {
    setError(null);
    try {
      await permissionsApi.removeRole(ukh_id, role_id);
      await refreshUsers();
      if (selectedUkhId === ukh_id) {
        const perms = await permissionsApi.getUserPermissions(ukh_id);
        setPermissions(perms);
      }
      flash('ลบ role เรียบร้อย');
    } catch (e: any) {
      setError(e?.response?.data?.message || e.message || 'ลบ role ไม่สำเร็จ');
    }
  }, [selectedUkhId]);

  const refreshSelectedUserAccess = useCallback(async (ukh_id: number) => {
    if (selectedUkhId !== ukh_id) return;
    try {
      const [perms, visibility, actionPermissions] = await Promise.all([
        permissionsApi.getUserPermissions(ukh_id),
        permissionsApi.getUserMenuVisibility(ukh_id),
        permissionsApi.getUserMenuActionPermissions(ukh_id),
      ]);
      setPermissions(perms);
      setMenuVisibility(visibility);
      setMenuActionPermissions(actionPermissions);
    } catch (e: any) {
      setError(e?.response?.data?.message || e.message || 'รีเฟรชสิทธิ์ไม่สำเร็จ');
      throw e;
    }
  }, [selectedUkhId]);

  const setUserMenuVisibility = useCallback(async (
    ukh_id: number,
    menu_id: number,
    permission_id: number,
    is_allow: boolean,
    options?: { skipReload?: boolean; skipFlash?: boolean },
  ) => {
    setError(null);
    try {
      await permissionsApi.setUserMenuVisibility(ukh_id, menu_id, permission_id, is_allow);

      if (!options?.skipReload && selectedUkhId === ukh_id) {
        await refreshSelectedUserAccess(ukh_id);
      }

      if (!options?.skipFlash) {
        flash(is_allow ? 'เปิดสิทธิ์มองเห็นเมนูสำเร็จ' : 'ปิดสิทธิ์มองเห็นเมนูสำเร็จ');
      }
    } catch (e: any) {
      setError(e?.response?.data?.message || e.message || 'อัปเดตสิทธิ์มองเห็นเมนูไม่สำเร็จ');
      throw e;
    }
  }, [refreshSelectedUserAccess, selectedUkhId]);

  const setUserMenuActionPermission = useCallback(async (
    ukh_id: number,
    menu_id: number,
    permission_id: number,
    is_allow: boolean,
    options?: { skipReload?: boolean; skipFlash?: boolean },
  ) => {
    setError(null);
    try {
      await permissionsApi.setUserMenuPermission(ukh_id, menu_id, permission_id, is_allow);

      if (!options?.skipReload && selectedUkhId === ukh_id) {
        await refreshSelectedUserAccess(ukh_id);
      }

      if (!options?.skipFlash) {
        flash(is_allow ? 'เปิดสิทธิ์การใช้งาน API สำเร็จ' : 'ปิดสิทธิ์การใช้งาน API สำเร็จ');
      }
    } catch (e: any) {
      setError(e?.response?.data?.message || e.message || 'อัปเดตสิทธิ์การใช้งาน API ไม่สำเร็จ');
      throw e;
    }
  }, [refreshSelectedUserAccess, selectedUkhId]);

  const loadRolePermissionDetail = useCallback(async (role_id: number) => {
    setLoadingRolePerms(true);
    setError(null);
    try {
      const detail = await permissionsApi.getRolePermissionsDetail(role_id);
      setRolePermissionDetail(detail);
    } catch (e: any) {
      const status = Number(e?.status ?? e?.response?.status ?? 0);
      if (status === 403) {
        setError('ไม่มีสิทธิ์ดูรายละเอียดสิทธิ์ของ Role นี้ (403)');
      } else {
        setError(e?.response?.data?.message || e.message || 'โหลดสิทธิ์ role ไม่สำเร็จ');
      }
      throw e;
    } finally {
      setLoadingRolePerms(false);
    }
  }, []);

  const toggleRolePermission = useCallback(async (
    role_id: number,
    menu_id: number,
    permission_id: number,
    is_allow: boolean,
    ukh_id?: number
  ) => {
    setError(null);
    try {
      await permissionsApi.grantPermission(role_id, menu_id, permission_id, is_allow);
      const detail = await permissionsApi.getRolePermissionsDetail(role_id);
      setRolePermissionDetail(detail);

      if (ukh_id) {
        const perms = await permissionsApi.getUserPermissions(ukh_id);
        setPermissions(perms);
      }

      flash('อัปเดตสิทธิ์เรียบร้อย');
    } catch (e: any) {
      setError(e?.response?.data?.message || e.message || 'อัปเดตสิทธิ์ไม่สำเร็จ');
    }
  }, []);

  const loadDepartmentPermissionDetail = useCallback(async (role_template_id: number) => {
    setLoadingDepartmentPerms(true);
    setError(null);
    try {
      const detail = await permissionsApi.getRoleTemplatePermissionsDetail(role_template_id);
      setDepartmentPermissionDetail(detail);
    } catch (e: any) {
      setError(e?.response?.data?.message || e.message || 'โหลดสิทธิ์แผนกไม่สำเร็จ');
    } finally {
      setLoadingDepartmentPerms(false);
    }
  }, []);

  const ensureDepartmentTemplate = useCallback(async (department_id: number) => {
    const existing = roleTemplates.find((t) => t.department_id === department_id);
    if (existing) return existing;

    try {
      const created = await permissionsApi.createRoleTemplate(department_id);
      setRoleTemplates((prev) => {
        const has = prev.some((x) => x.role_template_id === created.role_template_id);
        return has ? prev : [...prev, created];
      });
      return created;
    } catch (e: any) {
      const status = Number(e?.status ?? e?.response?.status ?? 0);
      if (status === 403) {
        setError('ไม่มีสิทธิ์สร้าง Role Template ของแผนก (403)');
      } else {
        setError(e?.response?.data?.message || e.message || 'สร้าง Role Template ไม่สำเร็จ');
      }
      throw e;
    }
  }, [roleTemplates]);

  const toggleDepartmentPermission = useCallback(async (
    role_template_id: number,
    menu_id: number,
    permission_id: number,
    is_allow: boolean
  ) => {
    setError(null);
    try {
      await permissionsApi.grantTemplatePermission(role_template_id, menu_id, permission_id, is_allow);
      const detail = await permissionsApi.getRoleTemplatePermissionsDetail(role_template_id);
      setDepartmentPermissionDetail(detail);
      flash('อัปเดตสิทธิ์แผนกเรียบร้อย');
    } catch (e: any) {
      setError(e?.response?.data?.message || e.message || 'อัปเดตสิทธิ์แผนกไม่สำเร็จ');
    }
  }, []);

  const filteredUsers = users.filter((u) => {
    if (!search) return true;
    const q = search.toLowerCase();
    return (
      u.acc_user.toLowerCase().includes(q) ||
      u.acc_fname.toLowerCase().includes(q) ||
      u.acc_lname.toLowerCase().includes(q) ||
      (u.nickname ?? '').toLowerCase().includes(q) ||
      u.roles.some((role) => role.toLowerCase().includes(q))
    );
  });

  const selectedUser = users.find((u) => u.ukh_id === selectedUkhId) ?? null;

  return {
    users,
    roles,
    permissionCatalog,
    departments,
    roleTemplates,
    filteredUsers,
    selectedUkhId,
    selectedUser,
    permissions,
    menuVisibility,
    menuActionPermissions,
    loading,
    loadingPerms,
    loadingMenuVisibility,
    loadingMenuActionPermissions,
    rolePermissionDetail,
    loadingRolePerms,
    departmentPermissionDetail,
    loadingDepartmentPerms,
    error,
    notice,
    search,
    setSearch,
    setSelectedUkhId,
    assignRole,
    removeRole,
    setUserMenuVisibility,
    setUserMenuActionPermission,
    refreshSelectedUserAccess,
    loadRolePermissionDetail,
    toggleRolePermission,
    loadDepartmentPermissionDetail,
    ensureDepartmentTemplate,
    toggleDepartmentPermission,
  };
};
