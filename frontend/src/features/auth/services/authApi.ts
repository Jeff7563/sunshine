import type { LoginCredentials, Account } from '../types';
import type { UserMenu } from '../../../services/menuApi';
import api from '../../../services/api';

/**
 * API Service สำหรับจัดการระบบ Authentication
 */
export const authAPI = {
  /**
   * เข้าสู่ระบบด้วย username และ password
   * Backend จะเป็นตัวเรียก Intranet API เพื่อตรวจสอบ
   */
  login: async (credentials: LoginCredentials) => {
    try {
      const response = await api.post('/auth/login', {
        username: credentials.username,
        password: credentials.password,
      });

      return {
        success: true,
        data: response.data,
      };
    } catch (error: any) {
      const backendError = error?.response?.data?.error;
      return {
        success: false,
        error: backendError || error.message || 'Login failed',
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
   * ดึงข้อมูล Profile ของผู้ใช้ที่ล็อกอินอยู่
   */
  getProfile: async (): Promise<{ success: boolean; data?: Account; error?: string }> => {
    try {
      const response = await api.get('/auth/profile');
      return { success: true, data: response.data };
    } catch (error: any) {
      return {
        success: false,
        error: error.message || 'Failed to fetch profile',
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