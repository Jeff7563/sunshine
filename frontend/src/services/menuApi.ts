import { clearStoredAuth, getStoredToken } from '../utils';

/**
 * ข้อมูลเมนูของ User (พร้อมสิทธิ์การเข้าถึง)
 */
export interface UserMenu {
  id: number;
  name: string;
  code: string;
  path: string;
  icon: string;
  order_num: number;
  parent_id: number | null;
  permissions: {
    view: boolean;
    create: boolean;
    update: boolean;
    delete: boolean;
    export: boolean;
    print: boolean;
    approve: boolean;
  };
}

/**
 * ฟังก์ชันดึง URL ของ Backend
 */
const getBackendURL = (): string => {
  const envURL = (import.meta as any).env.VITE_BACKEND_URL;

  if (envURL) {
    return String(envURL).replace(/\/$/, '');
  }

  if (typeof window !== 'undefined') {
    return `${window.location.protocol}//${window.location.hostname}:3008`;
  }

  return 'http://localhost:3008';
};

/**
 * ฟังก์ชันสร้าง HTTP Headers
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
 * ฟังก์ชัน Generic สำหรับเรียก API
 */
const apiRequest = async <T>(endpoint: string, options: RequestInit = {}): Promise<T> => {
  const response = await fetch(`${getBackendURL()}${endpoint}`, {
    ...options,
    headers: {
      ...getHeaders(),
      ...options.headers,
    },
  });

  if (response.status === 401) {
    clearStoredAuth();
    window.location.href = '/login';
    throw new Error('Unauthorized');
  }

  const payload = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(payload?.error || 'Request failed');
  }

  return payload as T;
};

/**
 * API Service สำหรับจัดการเมนู
 */
export const menuApi = {
  /**
   * ดึงเมนูของผู้ใช้ปัจจุบัน (เฉพาะที่มีสิทธิ์ permissions.view = true)
   */
  getUserMenus: async (): Promise<UserMenu[]> => {
    console.log('🌐 Calling API: GET /menus/me');
    const response = await apiRequest<UserMenu[]>('/menus/me');
    console.log('📨 API Response:', response);
    return Array.isArray(response) ? response : [];
  },
};

export default menuApi;
