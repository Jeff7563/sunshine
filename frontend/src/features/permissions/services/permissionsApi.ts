import api from '../../../services/api';
import type {
  AccountPermission,
  AccountPermissionPayload,
  PermissionMenu,
  PermissionAccount,
} from '../types';

interface AccessibleMenuItem {
  menu_code?: string;
  permissions?: string[];
}

interface AccessibleMenusPayload {
  role_codes?: string[];
  menus?: AccessibleMenuItem[];
}

interface ApiResponse<T> {
  data?: T;
}

interface MgmtUser {
  ukh_id: number;
  acc_user?: string | null;
  acc_fname?: string | null;
  acc_lname?: string | null;
  nickname?: string | null;
  roles?: string[];
}

interface AcAccountRow {
  ac_account_id?: number;
  ukh_id?: number;
  ac_username?: string | null;
  acc_user?: string | null;
  acc_fname?: string | null;
  acc_lname?: string | null;
}

interface MgmtUserPermissionsResponse {
  ukh_id: number;
  menus: Array<{
    menu_code: string;
    menu_name: string;
    can_view: boolean;
    can_create: boolean;
    can_update: boolean;
    can_cancel: boolean;
    can_export: boolean;
    can_print: boolean;
  }>;
}

interface AcMenuRow {
  ac_menu_id: number;
  ac_menu_name?: string | null;
  ac_menu_code?: string | null;
  ac_parent_menu_id?: number | null;
  ac_sort_order?: number | null;
}

interface AcPermissionRow {
  ac_permission_id: number;
  ac_permission_code?: string | null;
}

interface AcRoleRow {
  ac_role_id: number;
  ac_role_code?: string | null;
}

/**
 * ฟังก์ชัน Helper สำหรับแปลงค่าให้เป็น Array เสมอ
 */
const ensureArray = <T>(value: T[] | null | undefined): T[] => {
  return Array.isArray(value) ? value : [];
};

const hasAnyRequiredPermission = (
  permissions: string[] | null | undefined,
  required: string[]
): boolean => {
  const granted = new Set(ensureArray(permissions).map((perm) => String(perm).toUpperCase()));
  return required.some((perm) => granted.has(perm.toUpperCase()));
};

const unwrapData = <T>(payload: any): T => {
  if (payload && typeof payload === 'object' && 'data' in payload) {
    return payload.data as T;
  }
  return payload as T;
};

const permissionFieldByCode: Record<string, keyof AccountPermissionPayload['permissions'][number]> = {
  VIEW: 'can_view',
  CREATE: 'can_create',
  UPDATE: 'can_update',
  CANCEL: 'can_cancel',
  EXPORT: 'can_export',
  PRINT: 'can_print',
};

const isPermissionAllowed = (
  flags: AccountPermissionPayload['permissions'][number],
  permissionCode?: string | null
): boolean => {
  const key = permissionFieldByCode[String(permissionCode || '').toUpperCase()];
  if (!key) return false;
  return Boolean(flags[key]);
};

const getMgmtUsers = async (): Promise<MgmtUser[]> => {
  try {
    const response = await api.get<ApiResponse<AcAccountRow[]>>('/ac/accounts');
    const rows = ensureArray(unwrapData<AcAccountRow[] | null>(response.data));

    return rows
      .map((row) => {
        const ukhId = row.ukh_id ?? row.ac_account_id;
        if (!Number.isFinite(ukhId as number)) return null;

        return {
          ukh_id: Number(ukhId),
          acc_user: row.acc_user || row.ac_username || String(ukhId),
          acc_fname: row.acc_fname || null,
          acc_lname: row.acc_lname || null,
          nickname: null,
          roles: [],
        } as MgmtUser;
      })
      .filter((row): row is MgmtUser => row !== null);
  } catch (error: any) {
    const status = error?.response?.status;
    if (status === 400 || status === 403 || status === 404) {
      return [];
    }
    throw error;
  }
};

const resolveUkhId = async (accUserOrUkhId: string): Promise<number | null> => {
  const parsed = Number(accUserOrUkhId);
  if (Number.isFinite(parsed)) {
    return parsed;
  }

  const users = await getMgmtUsers();
  const found = users.find((user) => String(user.acc_user || '') === accUserOrUkhId);
  return found ? found.ukh_id : null;
};

/**
 * API Services สำหรับจัดการสิทธิ์ (Permissions)
 */
export const permissionsApi = {
  /**
   * ตรวจสอบว่าผู้ใช้ปัจจุบันมีสิทธิ์เข้าถึงหน้าจัดการสิทธิ์หรือไม่
   */
  canManagePermissions: async (): Promise<boolean> => {
    try {
      const accessible = await api.get<ApiResponse<AccessibleMenusPayload>>('/auth/accessible-menus');
      const payload = unwrapData<AccessibleMenusPayload | null>(accessible.data);
      const roleCodes = ensureArray(payload?.role_codes).map((role) => String(role).toUpperCase());

      if (roleCodes.includes('DEVOPS') || roleCodes.includes('DEVOS')) {
        return true;
      }

      const menuPermissions = new Map<string, string[]>();
      for (const menu of ensureArray(payload?.menus)) {
        menuPermissions.set(String(menu.menu_code || '').toUpperCase(), ensureArray(menu.permissions));
      }

      // หน้า Permission Management ต้องใช้ endpoint เหล่านี้ในการโหลดข้อมูล
      const canReadMenus = hasAnyRequiredPermission(menuPermissions.get('ACC_MENUS'), ['VIEW']);
      const canReadAccounts = hasAnyRequiredPermission(menuPermissions.get('ACC_ACCOUNTS'), ['VIEW']);
      const canReadAccountRoles = hasAnyRequiredPermission(
        menuPermissions.get('ACC_ACCOUNT_ROLES'),
        ['VIEW']
      );
      const canManageRolePermissions = hasAnyRequiredPermission(
        menuPermissions.get('ACC_ROLE_PERMISSIONS'),
        ['VIEW', 'CREATE', 'UPDATE']
      );

      return canReadMenus && canReadAccounts && canReadAccountRoles && canManageRolePermissions;
    } catch (error) {
      return false;
    }
  },

  /**
   * ดึงรายการเมนูทั้งหมดในระบบ
   */
  getMenus: async (): Promise<PermissionMenu[]> => {
    const response = await api.get<ApiResponse<AcMenuRow[]>>('/ac/menus');
    const rows = ensureArray(unwrapData<AcMenuRow[] | null>(response.data));
    return rows.map((row) => ({
      id: row.ac_menu_id,
      name: row.ac_menu_name || row.ac_menu_code || `Menu ${row.ac_menu_id}`,
      code: row.ac_menu_code || `MENU_${row.ac_menu_id}`,
      path: '/',
      order_num: row.ac_sort_order ?? 0,
      parent_id: row.ac_parent_menu_id ?? null,
    }));
  },

  /**
   * ดึงรายการผู้ใช้ (Accounts) ทั้งหมดในระบบ
   */
  getAccounts: async (): Promise<PermissionAccount[]> => {
    const users = await getMgmtUsers();
    return users.map((user) => ({
      acc_id: user.ukh_id,
      acc_user: user.acc_user || String(user.ukh_id),
      acc_fname: user.acc_fname || user.nickname || '-',
      acc_lname: user.acc_lname || '',
      acc_duty: ensureArray(user.roles).join(', ') || '-',
      branch_name: '-',
    }));
  },

  /**
   * ดึงสิทธิ์ของผู้ใช้คนหนึ่ง
   * @param accUser - Username ของผู้ใช้
   */
  getAccountPermissions: async (accUserOrUkhId: string): Promise<AccountPermission[]> => {
    const ukhId = await resolveUkhId(accUserOrUkhId);
    if (!ukhId) return [];

    const [menuRes, userPermRes] = await Promise.all([
      api.get<ApiResponse<AcMenuRow[]>>('/ac/menus'),
      api.get<ApiResponse<MgmtUserPermissionsResponse>>(`/ac/mgmt/users/${ukhId}/permissions`),
    ]);

    const menus = ensureArray(unwrapData<AcMenuRow[] | null>(menuRes.data));
    const byCode = new Map<string, AcMenuRow>();
    menus.forEach((menu) => {
      byCode.set(String(menu.ac_menu_code || '').toUpperCase(), menu);
    });

    const payload = unwrapData<MgmtUserPermissionsResponse | null>(userPermRes.data);
    const rows = ensureArray(payload?.menus);
    return rows
      .map((row) => {
        const menuMeta = byCode.get(String(row.menu_code || '').toUpperCase());
        return {
          menu_id: menuMeta?.ac_menu_id ?? 0,
          menu_code: row.menu_code,
          menu_name: row.menu_name,
          can_view: !!row.can_view,
          can_create: !!row.can_create,
          can_update: !!row.can_update,
          can_cancel: !!row.can_cancel,
          can_export: !!row.can_export,
          can_print: !!row.can_print,
        } as AccountPermission;
      })
      .filter((row) => row.menu_id > 0);
  },

  /**
   * บันทึกสิทธิ์ของผู้ใช้คนหนึ่ง
   * @param payload - ข้อมูลสิทธิ์ที่จะบันทึก (username + permissions)
   */
  saveAccountPermissions: async (payload: AccountPermissionPayload): Promise<void> => {
    const [users, rolesRes, permsRes] = await Promise.all([
      getMgmtUsers(),
      api.get<ApiResponse<AcRoleRow[]>>('/ac/roles'),
      api.get<ApiResponse<AcPermissionRow[]>>('/ac/permissions'),
    ]);

    const roles = ensureArray(unwrapData<AcRoleRow[] | null>(rolesRes.data));
    const permissionRows = ensureArray(unwrapData<AcPermissionRow[] | null>(permsRes.data));

    const targetUser = users.find((user) => String(user.acc_user || '') === payload.acc_user);
    if (!targetUser) {
      throw new Error('ไม่พบผู้ใช้ที่ต้องการบันทึกสิทธิ์');
    }

    const roleIdList = ensureArray(targetUser.roles)
      .map((roleCode) => {
        const matched = roles.find(
          (role) => String(role.ac_role_code || '').toUpperCase() === String(roleCode).toUpperCase()
        );
        return matched?.ac_role_id;
      })
      .filter((id): id is number => Number.isFinite(id));

    if (roleIdList.length === 0) {
      throw new Error('ผู้ใช้นี้ยังไม่มี role ให้กำหนดสิทธิ์');
    }

    const requests: Promise<any>[] = [];
    for (const roleId of roleIdList) {
      for (const row of payload.permissions) {
        for (const permissionRow of permissionRows) {
          const permissionCode = String(permissionRow.ac_permission_code || '').toUpperCase();
          if (!permissionCode) continue;

          requests.push(
            api.post('/ac/mgmt/grant-permission', {
              role_id: roleId,
              menu_id: row.menu_id,
              permission_id: permissionRow.ac_permission_id,
              is_allow: isPermissionAllowed(row, permissionCode),
            })
          );
        }
      }
    }

    await Promise.all(requests);
  },
};

export default permissionsApi;