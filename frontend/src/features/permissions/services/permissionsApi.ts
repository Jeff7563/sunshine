import { clearStoredAuth, getStoredToken } from '../../../utils';
import type {
  AccountPermission,
  AccountPermissionPayload,
  PermissionMenu,
  PermissionAccount,
} from '../types';

/**
 * ฟังก์ชันดึง URL ของ Backend
 * อ่านจาก environment variable (VITE_BACKEND_URL)
 * ถ้าไม่มีจะใช้ hostname ปัจจุบัน + port 3008
 */
const getBackendURL = (): string => {
  const envURL = (import.meta as any).env.VITE_BACKEND_URL;

  if (envURL) {
    return String(envURL).replace(/\/$/, ''); // ตัด trailing slash
  }

  if (typeof window !== 'undefined') {
    return `${window.location.protocol}//${window.location.hostname}:3008`;
  }

  return 'http://localhost:3008';
};

/**
 * ฟังก์ชันสร้าง HTTP Headers สำหรับ API Request
 * รวม Authorization token (Bearer) ถ้ามี
 */
const getHeaders = (): HeadersInit => {
  const token = getStoredToken();
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  return headers;
};

/**
 * ฟังก์ชัน Helper สำหรับแปลงค่าให้เป็น Array เสมอ
 * ป้องกัน error กรณีที่ API ส่ง null หรือ undefined กลับมา
 */
const ensureArray = <T>(value: T[] | null | undefined): T[] => {
	return Array.isArray(value) ? value : [];
};

/**
 * ฟังก์ชัน Generic สำหรับเรียก API
 * - จัดการ Authentication
 * - จัดการ Error
 * - Redirect ไป Login หากไม่มีสิทธิ์ (401)
 */
const apiRequest = async <T>(endpoint: string, options: RequestInit = {}): Promise<T> => {
  const response = await fetch(`${getBackendURL()}${endpoint}`, {
    ...options,
    headers: {
      ...getHeaders(),
      ...options.headers,
    },
  });

  // กรณี Unauthorized - redirect ไป login
  if (response.status === 401) {
    clearStoredAuth();
    window.location.href = '/login';
    throw new Error('Unauthorized');
  }

  const payload = await response.json().catch(() => null);

  // กรณี Error อื่นๆ
  if (!response.ok) {
    throw new Error(payload?.error || 'Request failed');
  }

  return payload as T;
};

/**
 * API Services สำหรับจัดการสิทธิ์ (Permissions)
 */
export const permissionsApi = {
  /**
   * ตรวจสอบว่าผู้ใช้ปัจจุบันมีสิทธิ์เข้าถึงหน้าจัดการสิทธิ์หรือไม่
   */
  canManagePermissions: async (): Promise<boolean> => {
    const response = await apiRequest<{ has_access: boolean }>('/menus/check/permission-admin');
    return response.has_access;
  },

  /**
   * ดึงรายการเมนูทั้งหมดในระบบ
   */
  getMenus: async (): Promise<PermissionMenu[]> => {
    const response = await apiRequest<PermissionMenu[] | null>('/permissions/menus');
    return ensureArray(response);
  },

  /**
   * ดึงรายการผู้ใช้ (Accounts) ทั้งหมดในระบบ
   */
  getAccounts: async (): Promise<PermissionAccount[]> => {
    const response = await apiRequest<{ accounts: PermissionAccount[] }>('/accounts');
    return ensureArray(response?.accounts);
  },

  /**
   * ดึงสิทธิ์ของผู้ใช้คนหนึ่ง
   * @param accUser - Username ของผู้ใช้
   */
  getAccountPermissions: async (accUser: string): Promise<AccountPermission[]> => {
    const response = await apiRequest<AccountPermission[] | null>(`/permissions/accounts/${accUser}`);
    return ensureArray(response);
  },

  /**
   * บันทึกสิทธิ์ของผู้ใช้คนหนึ่ง
   * @param payload - ข้อมูลสิทธิ์ที่จะบันทึก (username + permissions)
   */
  saveAccountPermissions: async (payload: AccountPermissionPayload): Promise<void> => {
    await apiRequest('/permissions/accounts/permissions', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },
};

export default permissionsApi;