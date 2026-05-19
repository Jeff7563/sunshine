/**
 * Auth API — เรียก backend โมดูล auth
 *
 * Base URL: `frontend/src/services/api.ts` (VITE_BACKEND_URL)
 * Backend routes: `src/modules/auth/mod.rs`
 *
 * | เมธอด | Backend | ไฟล์ backend หลัก |
 * |-------|---------|-------------------|
 * | login | POST /api/auth/login | application/use_cases/login.rs |
 * | logout | POST /api/auth/logout | presentation/http/handler.rs |
 * | getCurrentUser | GET /api/auth/profile | handler.rs + session.rs |
 */
import type { LoginCredentials, Account } from '../types';
import type { UserModule } from '../../../services/moduleApi';
import api from '../../../services/api';
import moduleApi from '../../../services/moduleApi';

const isUnauthorizedError = (error: any): boolean => {
  const status = error?.status ?? error?.response?.status;
  return status === 401 || status === 403;
};

const loadAccessibleSession = async (): Promise<{ modules: UserModule[]; roleCodes: string[] }> => {
  const session = await moduleApi.getAccessibleSession();
  return {
    modules: session.modules,
    roleCodes: session.roleCodes,
  };
};

export const authAPI = {
  /** Login → ได้ token + modules; อาจเรียก profile ซ้ำเพื่อ merge ข้อมูลผู้ใช้ */
  login: async (credentials: LoginCredentials) => {
    try {
      const response = await api.post('/api/auth/login', {
        username: credentials.username,
        password: credentials.password,
      });

      // Backend ห่อด้วย ApiResponse: { status, data: { token, uiukhtoken, ... } }
      const payload = response.data?.data ?? response.data;
      const token: string = payload?.token ?? payload?.uiukhtoken;

      if (!token) {
        return { success: false, error: 'No token received' };
      }

      let account: Account | null = null;

      try {
        const profileRes = await api.get('/api/auth/profile', { headers: { Authorization: `Bearer ${token}` } });
        account = profileRes.data?.data ?? profileRes.data ?? null;
      } catch {
        // profile ไม่ได้ก็ยังถือว่า login สำเร็จ
      }

      let modules: UserModule[] = [];
      let roleCodes: string[] = [];

      try {
        const session = await loadAccessibleSession();
        modules = session.modules;
        roleCodes = session.roleCodes;
      } catch {
        // ถ้า accessible menus ไม่พร้อม ยังให้ login ผ่านได้ แต่จะไม่มีเมนู/สิทธิ์จนกว่าจะรีเฟรช
      }

      // set token to localStorage ก่อนเพื่อให้ interceptor ส่งได้
      localStorage.setItem('token', JSON.stringify(token));

      return {
        success: true,
        data: { token, account, modules, roleCodes },
      };
    } catch (error: any) {
      const backendError = error?.response?.data?.message ?? error?.response?.data?.error;
      return {
        success: false,
        error: backendError || error.message || 'Login failed',
      };
    }
  },

  /** Logout — ต้องมี Bearer (interceptor แนบให้อัตโนมัติ) */
  logout: async () => {
    try {
      await api.post('/api/auth/logout');
      return { success: true };
    } catch (error: any) {
      return {
        success: false,
        error: error.message || 'Logout failed',
      };
    }
  },

  /** ใช้ตอน F5 — เรียกจาก `hooks/useAuth.tsx` useEffect */
  getCurrentUser: async (): Promise<{ account: Account; modules: UserModule[]; roleCodes: string[] } | null> => {
    try {
      const [profileResponse, session] = await Promise.all([
        api.get('/api/auth/profile'),
        loadAccessibleSession(),
      ]);

      const payload = profileResponse.data?.data ?? profileResponse.data;
      const account: Account = payload;
      return { account, modules: session.modules, roleCodes: session.roleCodes };
    } catch (error) {
      if (isUnauthorizedError(error)) {
        return null;
      }
      throw error;
    }
  },

  /** เหมือน getCurrentUser — เรียกจาก useAuth.refreshUser (ยังไม่มีหน้าอื่นใช้) */
  refreshUser: async (): Promise<{ account: Account; modules: UserModule[]; roleCodes: string[] } | null> => {
    try {
      const [profileResponse, session] = await Promise.all([
        api.get('/api/auth/profile'),
        loadAccessibleSession(),
      ]);

      const payload = profileResponse.data?.data ?? profileResponse.data;
      const account: Account = payload;
      return { account, modules: session.modules, roleCodes: session.roleCodes };
    } catch (error) {
      if (isUnauthorizedError(error)) {
        return null;
      }
      throw error;
    }
  },
};