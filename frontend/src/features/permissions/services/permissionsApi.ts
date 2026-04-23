import api from '../../../services/api';
import type {
  AccountPermission,
  AccountPermissionPayload,
  PermissionMenu,
  PermissionAccount,
} from '../types';

/**
 * ฟังก์ชัน Helper สำหรับแปลงค่าให้เป็น Array เสมอ
 */
const ensureArray = <T>(value: T[] | null | undefined): T[] => {
  return Array.isArray(value) ? value : [];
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
      const response = await api.get<{ has_access: boolean }>('/menus/check/permission-admin');
      return response.data.has_access;
    } catch (error) {
      return false;
    }
  },

  /**
   * ดึงรายการเมนูทั้งหมดในระบบ
   */
  getMenus: async (): Promise<PermissionMenu[]> => {
    const response = await api.get<PermissionMenu[] | null>('/permissions/menus');
    return ensureArray(response.data);
  },

  /**
   * ดึงรายการผู้ใช้ (Accounts) ทั้งหมดในระบบ
   */
  getAccounts: async (): Promise<PermissionAccount[]> => {
    const response = await api.get<{ accounts: PermissionAccount[] }>('/accounts');
    return ensureArray(response.data?.accounts);
  },

  /**
   * ดึงสิทธิ์ของผู้ใช้คนหนึ่ง
   * @param accUser - Username ของผู้ใช้
   */
  getAccountPermissions: async (accUser: string): Promise<AccountPermission[]> => {
    const response = await api.get<AccountPermission[] | null>(`/permissions/accounts/${accUser}`);
    return ensureArray(response.data);
  },

  /**
   * บันทึกสิทธิ์ของผู้ใช้คนหนึ่ง
   * @param payload - ข้อมูลสิทธิ์ที่จะบันทึก (username + permissions)
   */
  saveAccountPermissions: async (payload: AccountPermissionPayload): Promise<void> => {
    await api.post('/permissions/accounts/permissions', payload);
  },
};

export default permissionsApi;