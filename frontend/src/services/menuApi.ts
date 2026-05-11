import api from './api';

interface ApiResponse<T> {
  status?: string;
  data?: T;
  message?: string | null;
}

interface AccessControlMenuItem {
  ac_menu_id: number;
  ac_menu_code?: string | null;
  ac_menu_name?: string | null;
  ac_parent_menu_id?: number | null;
  ac_sort_order?: number | null;
}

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
  menu_level: number;
  show_in_navbar: boolean;
  is_active: boolean;
  permissions: {
    view: boolean;
    create: boolean;
    update: boolean;
    cancel: boolean;
    export: boolean;
    print: boolean;
  };
  children?: UserMenu[];
}

const mapMenuToPath = (code?: string | null, name?: string | null): string => {
  const source = (code || name || '').toLowerCase().trim();
  if (!source) {
    return '/dashboard';
  }

  const normalized = source
    .replace(/[^a-z0-9\s_-]/g, '')
    .replace(/\s+/g, '-');

  return `/${normalized}`;
};

const mapToUserMenu = (item: AccessControlMenuItem): UserMenu => {
  const hasParent = item.ac_parent_menu_id !== null && item.ac_parent_menu_id !== undefined;

  return {
    id: item.ac_menu_id,
    name: item.ac_menu_name || item.ac_menu_code || 'Untitled Menu',
    code: item.ac_menu_code || `MENU_${item.ac_menu_id}`,
    path: mapMenuToPath(item.ac_menu_code, item.ac_menu_name),
    icon: 'TbLayoutGrid',
    order_num: item.ac_sort_order ?? 0,
    parent_id: item.ac_parent_menu_id ?? null,
    menu_level: hasParent ? 2 : 1,
    show_in_navbar: true,
    is_active: true,
    permissions: {
      view: true,
      create: true,
      update: true,
      cancel: true,
      export: true,
      print: true,
    },
  };
};

/**
 * API Service สำหรับจัดการเมนู
 */
export const menuApi = {
  /**
   * ดึงเมนูของผู้ใช้ปัจจุบัน
   * Backend ใหม่ใช้ endpoint /ac/menus (response ห่อด้วย ApiResponse)
   */
  getUserMenus: async (): Promise<UserMenu[]> => {
    try {
      const response = await api.get<ApiResponse<AccessControlMenuItem[]>>('/ac/menus');
      const rawMenus = Array.isArray(response.data?.data) ? response.data.data : [];
      return rawMenus.map(mapToUserMenu);
    } catch (error) {
      console.error('Failed to fetch user menus:', error);
      return [];
    }
  },
};

export default menuApi;
