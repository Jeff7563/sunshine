import { API_ENDPOINTS } from '../config/api';
import type { MenuResponse, MenuPermission } from '../types/auth';

export const menuService = {
  async getMyMenus(): Promise<MenuPermission[]> {
    try {
      const token = localStorage.getItem('token');
      
      if (!token) {
        return [];
      }

      const response = await fetch(API_ENDPOINTS.MENUS_ME, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        const errorPayload = await response.json().catch(() => ({}));
        console.error('Failed to fetch menus:', response.status, errorPayload);
        return [];
      }

      const data: MenuResponse = await response.json();
      const menus = data.menus || [];

      return menus;
    } catch (error) {
      console.error('Menu service error:', error);
      return [];
    }
  },

  async seedDefaultMenus(): Promise<boolean> {
    try {
      const token = localStorage.getItem('token');
      
      if (!token) {
        return false;
      }

      const response = await fetch(API_ENDPOINTS.MENUS_SEED, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        console.error('Failed to seed menus:', response.status);
        return false;
      }

      const data = await response.json();
      console.log('Default menus seeded:', data);
      return true;
    } catch (error) {
      console.error('Seed menu error:', error);
      return false;
    }
  },

  // แปลง menu_code เป็น path (deprecated - ใช้ menu_path จาก backend แทน)
  getMenuPath(menuCode: string, menuPath?: string): string {
    // ถ้ามี menu_path ให้ใช้โดยตรง
    if (menuPath) {
      return menuPath;
    }
    
    // fallback สำหรับข้อมูลเก่า
    const pathMap: Record<string, string> = {
      'home': '/',
      'products': '/products',
      'stock': '/stock',
      'motorcycles': '/motorcycles',
      'insurance': '/insurance',
      'about': '/about',
      'dashboard': '/dashboard',
      'reports': '/reports',
      'settings': '/settings',
      'sales': '/sales',
      'users': '/users',
    };

    return pathMap[menuCode.toLowerCase()] || '#';
  },
};
