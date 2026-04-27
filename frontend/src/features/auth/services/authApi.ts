import type { LoginCredentials, Account } from '../types';
import type { UserMenu } from '../../../services/menuApi';
import api from '../../../services/api';

/**
 * API Service สำหรับจัดการระบบ Authentication
 */
export const authAPI = {
  /**
   * เข้าสู่ระบบด้วย Intranet API token
   */
  login: async (credentials: LoginCredentials) => {
    try {
      const response = await api.post('/auth/login-intranet', {
        token: credentials.username, // ใช้ username field เป็นที่เก็บ token สำหรับ backward compatibility
      });

      return {
        success: true,
        data: response.data,
      };
    } catch (error: any) {
      return {
        success: false,
        error: error.message || 'Login failed',
      };
    }
  },

  /**
   * ออกจากระบบ
   */
  logout: async () => {
    try {
      await api.post('/auth/logout');
      return { success: true };
    } catch (error: any) {
      return {
        success: false,
        error: error.message || 'Logout failed',
      };
    }
  },

  /**
   * ดึงข้อมูลผู้ใช้ปัจจุบัน
   */
  getCurrentUser: async (): Promise<{ account: Account; menus: UserMenu[] } | null> => {
    try {
      const response = await api.get('/me');
      return response.data;
    } catch (error) {
      return null;
    }
  },

  /**
   * รีเฟรชข้อมูลผู้ใช้
   */
  refreshUser: async (): Promise<{ account: Account; menus: UserMenu[] } | null> => {
    try {
      const response = await api.get('/me');
      return response.data;
    } catch (error) {
      return null;
    }
  },
};