import type { LoginCredentials, Account } from '../types';
import type { UserMenu } from '../../../services/menuApi';
import api from '../../../services/api';

const isUnauthorizedError = (error: any): boolean => {
  const status = error?.status ?? error?.response?.status;
  return status === 401 || status === 403;
};

/**
 * API Service สำหรับจัดการระบบ Authentication
 */
export const authAPI = {
  /**
   * เข้าสู่ระบบด้วย username และ password
   * Backend ส่งกลับ ApiResponse<{ token, uiukhtoken, ... }>
   */
  login: async (credentials: LoginCredentials) => {
    try {
      const response = await api.post('/auth/login', {
        username: credentials.username,
        password: credentials.password,
      });

      // Backend ห่อด้วย ApiResponse: { status, data: { token, uiukhtoken, ... } }
      const payload = response.data?.data ?? response.data;
      const token: string = payload?.token ?? payload?.uiukhtoken;

      if (!token) {
        return { success: false, error: 'No token received' };
      }

      // ดึง profile และ menus พร้อมกันด้วย token ที่เพิ่งได้มา
      let account: Account | null = null;
      let menus: UserMenu[] = [];
      const authHeader = { Authorization: `Bearer ${token}` };

      try {
        const profileRes = await api.get('/auth/profile', { headers: authHeader });
        account = profileRes.data?.data ?? profileRes.data ?? null;
      } catch {
        // profile ไม่ได้ก็ยังถือว่า login สำเร็จ
      }

      try {
        const { menuApi } = await import('../../../services/menuApi');
        // set token to localStorage ก่อนเพื่อให้ interceptor ส่งได้
        localStorage.setItem('token', JSON.stringify(token));
        menus = await menuApi.getUserMenus();
      } catch {
        // menus ไม่ได้ก็ไม่เป็นไร
      }

      return {
        success: true,
        data: { token, account, menus },
      };
    } catch (error: any) {
      const backendError = error?.response?.data?.message ?? error?.response?.data?.error;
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
      const response = await api.get('/auth/profile');
      const account: Account = response.data?.data ?? response.data;
      return { account, menus: [] };
    } catch (error) {
      if (isUnauthorizedError(error)) {
        return null;
      }
      throw error;
    }
  },

  /**
   * รีเฟรชข้อมูลผู้ใช้
   */
  refreshUser: async (): Promise<{ account: Account; menus: UserMenu[] } | null> => {
    try {
      const response = await api.get('/auth/profile');
      const account: Account = response.data?.data ?? response.data;
      return { account, menus: [] };
    } catch (error) {
      if (isUnauthorizedError(error)) {
        return null;
      }
      throw error;
    }
  },
};