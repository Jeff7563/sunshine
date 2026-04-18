import { clearStoredAuth, getStoredToken } from '../../../utils';
import type { Menu, CreateMenuRequest, UpdateMenuRequest } from '../types';

const getBackendURL = (): string => {
  const envURL = (import.meta as any).env.VITE_BACKEND_URL;
  if (envURL) return String(envURL).replace(/\/$/, '');
  if (typeof window !== 'undefined') {
    return `${window.location.protocol}//${window.location.hostname}:3008`;
  }
  return 'http://localhost:3008';
};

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
 * API Service สำหรับจัดการเมนู (CRUD)
 */
export const menuManagementApi = {
  /**
   * ดึงเมนูทั้งหมด
   */
  getAllMenus: async (): Promise<Menu[]> => {
    return apiRequest<Menu[]>('/permissions/menus');
  },

  /**
   * สร้างเมนูใหม่
   */
  createMenu: async (data: CreateMenuRequest): Promise<Menu> => {
    return apiRequest<Menu>('/permissions/menus', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  /**
   * แก้ไขเมนู
   */
  updateMenu: async (id: number, data: UpdateMenuRequest): Promise<Menu> => {
    return apiRequest<Menu>(`/permissions/menus/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  },

  /**
   * ลบเมนู (soft delete)
   */
  deleteMenu: async (id: number): Promise<void> => {
    await apiRequest<{ message: string }>(`/permissions/menus/${id}`, {
      method: 'DELETE',
    });
  },
};

export default menuManagementApi;
