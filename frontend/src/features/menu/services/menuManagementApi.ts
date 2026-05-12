import { clearStoredAuth, getStoredToken } from '../../../utils';
import type { Menu, CreateMenuRequest, UpdateMenuRequest } from '../types';

const getBackendURL = (): string => {
  const envURL = (import.meta as any).env.VITE_BACKEND_URL;
  if (!envURL) {
    throw new Error('Missing VITE_BACKEND_URL in frontend .env');
  }
  return String(envURL).replace(/\/$/, '');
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
    // window.location.href = '/login';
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
    const data = await apiRequest<any[]>('/ac/menus');
    return data.map(m => ({
      ...m,
      id: m.ACC_menu_id ?? m.ac_menu_id ?? m.id,
      code: m.ACC_menu_code ?? m.ac_menu_code ?? m.code,
      name: m.ACC_menu_name ?? m.ac_menu_name ?? m.name,
      parent_id:
        m.ACC_parent_menu_id ??
        m.ac_parent_menu_id ??
        (m.parentId !== undefined ? m.parentId : m.parent_id),
      order_num:
        m.ACC_sort_order ??
        m.ac_sort_order ??
        (m.orderNum !== undefined ? m.orderNum : m.order_num),
      menu_level: m.menuLevel !== undefined ? m.menuLevel : m.menu_level,
      show_in_navbar: m.showInNavbar !== undefined ? m.showInNavbar : m.show_in_navbar,
      is_active: m.isActive !== undefined ? m.isActive : m.is_active,
    }));
  },

  /**
   * สร้างเมนูใหม่
   */
  createMenu: async (data: CreateMenuRequest): Promise<Menu> => {
    throw new Error('Create menu endpoint is not available on current backend');
  },

  /**
   * แก้ไขเมนู
   */
  updateMenu: async (id: number, data: UpdateMenuRequest): Promise<Menu> => {
    throw new Error('Update menu endpoint is not available on current backend');
  },

  /**
   * ลบเมนู (soft delete)
   */
  deleteMenu: async (id: number): Promise<void> => {
    throw new Error('Delete menu endpoint is not available on current backend');
  },
};

export default menuManagementApi;
