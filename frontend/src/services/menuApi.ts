import api from './api';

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

/**
 * API Service สำหรับจัดการเมนู
 */
export const menuApi = {
  /**
   * ดึงเมนูของผู้ใช้ปัจจุบัน (ระบบจะคัดกรองเฉพาะที่มีสิทธิ์ view)
   */
  getUserMenus: async (): Promise<UserMenu[]> => {
    try {
      const response = await api.get<UserMenu[]>('/menus/me');
      return Array.isArray(response.data) ? response.data : [];
    } catch (error) {
      console.error('Failed to fetch user menus:', error);
      return [];
    }
  },
};

export default menuApi;
