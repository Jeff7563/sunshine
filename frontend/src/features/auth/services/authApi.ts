import type { LoginCredentials, Account } from '../types';
import type { UserMenu } from '../../../services/menuApi';
import api from '../../../services/api';

const unwrapApiPayload = <T = any>(raw: any): T | null => {
  if (!raw) {
    return null;
  }
  return (raw.data ?? raw) as T;
};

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
      const response = await api.post(
        '/auth/login',
        {
          AccUser: credentials.username,
          AccPass: credentials.password,
        }
      );

      const responseData = response.data ?? {};
      const payload = unwrapApiPayload<any>(responseData) ?? {};
      const token =
        payload?.uiukhtoken ||
        payload?.intratoken ||
        payload?.access_token ||
        payload?.token ||
        null;

      if (!token || typeof token !== 'string' || token.trim() === '') {
        return {
          success: false,
          error: payload?.message || responseData?.message || 'Login succeeded but token was not returned',
        };
      }

      return {
        success: true,
        data: {
          token,
          account: null,
          menus: [],
          uiukhtoken: payload?.uiukhtoken,
          expires_in: payload?.expires_in,
        },
      };
    } catch (error: any) {
      const backendError = error?.response?.data?.error || error?.response?.data?.message;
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

};