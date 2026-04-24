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
  show_in_sidebar: boolean;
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
      console.warn('Backend API not reachable, using mock menus for standalone mode.');
      // Mock default menus for standalone mode
      return [
        {
          id: 1, name: 'แดชบอร์ด', code: 'DASHBOARD', path: '/dashboard', icon: 'TbLayoutDashboard', order_num: 1, parent_id: null, menu_level: 1, show_in_sidebar: true, is_active: true,
          permissions: { view: true, create: true, update: true, cancel: true, export: true, print: true }
        },
        {
          id: 2, name: 'จัดการของแถม', code: 'PREMIUMS', path: '/premiums', icon: 'TbGift', order_num: 2, parent_id: null, menu_level: 1, show_in_sidebar: true, is_active: true,
          permissions: { view: true, create: true, update: true, cancel: true, export: true, print: true }
        }
      ];
    }
  },
};

export default menuApi;
