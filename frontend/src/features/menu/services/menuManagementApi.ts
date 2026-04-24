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
    const data = await apiRequest<any[]>('/permissions/menus');
    return data.map(m => ({
      ...m,
      parent_id: m.parentId !== undefined ? m.parentId : m.parent_id,
      order_num: m.orderNum !== undefined ? m.orderNum : m.order_num,
      menu_level: m.menuLevel !== undefined ? m.menuLevel : m.menu_level,
      show_in_sidebar: m.showInSidebar !== undefined ? m.showInSidebar : m.show_in_sidebar,
      is_active: m.isActive !== undefined ? m.isActive : m.is_active,
    }));
  },

  /**
   * สร้างเมนูใหม่
   */
  createMenu: async (data: CreateMenuRequest): Promise<Menu> => {
    const mappedData = {
      ...data,
      parentId: data.parent_id,
      orderNum: data.order_num,
      menuLevel: data.menu_level,
      showInSidebar: data.show_in_sidebar,
      isActive: data.is_active,
    };
    return apiRequest<Menu>('/permissions/menus', {
      method: 'POST',
      body: JSON.stringify(mappedData),
    });
  },

  /**
   * แก้ไขเมนู
   */
  updateMenu: async (id: number, data: UpdateMenuRequest): Promise<Menu> => {
    const mappedData = {
      ...data,
      parentId: data.parent_id,
      orderNum: data.order_num,
      menuLevel: data.menu_level,
      showInSidebar: data.show_in_sidebar,
      isActive: data.is_active,
    };
    return apiRequest<Menu>(`/permissions/menus/${id}`, {
      method: 'PUT',
      body: JSON.stringify(mappedData),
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
