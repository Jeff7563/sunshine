/**
 * Auth Context — จุดกลาง state การ login ฝั่ง React
 *
 * เส้นทางข้อมูล:
 * - Login UI: `features/auth/components/Login.tsx` → `login()` → `services/authApi.ts`
 * - Backend: POST `/api/auth/login` → `src/modules/auth/.../login.rs`
 * - เก็บ `token` ใน localStorage (`hooks/useLocalStorage.ts`)
 * - F5 / เปิดแอป: `useEffect` → `authAPI.getCurrentUser()` → GET `/api/auth/profile`
 *   → backend `handler.rs::profile_handler` + `session.rs`
 * - Navbar: `layouts/navbars/Navbar.tsx` ผ่าน `hooks/useModule.ts` อ่าน `modules` จาก context นี้
 *
 * เอกสาร: `docs/erpx-uiukh-backend.md` | นำทางโค้ด: `docs/code-navigation-th.md`
 */
import { useState, useEffect, useContext, createContext } from 'react';
import type { LoginCredentials, Account } from '../types';
import type { UserModule } from '../../../services/moduleApi';
import { authAPI } from '../services/authApi';
import { useLocalStorage } from '../../../hooks/useLocalStorage';

interface AuthContextType {
  account: Account | null;
  token: string | null;
  modules: UserModule[];
  roleCodes: string[];
  isAuthenticated: boolean;
  loading: boolean;
  login: (credentials: LoginCredentials) => Promise<{ success: boolean; error?: string }>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
  hasPermission: (menuPath: string, action?: string) => boolean;
  isAdmin: () => boolean;
}

const AuthContext = createContext<AuthContextType | null>(null);
const BYPASS_AUTH = true; // Set to false to enable real authentication

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [token, setToken] = useLocalStorage<string | null>('token', null);
  const [account, setAccount] = useState<Account | null>(null);
  const [modules, setModules] = useState<UserModule[]>([]);
  const [roleCodes, setRoleCodes] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  // โหลด profile เมื่อมี token (รีเฟรชหน้า) — ไม่ยิง intranet; แผนกมาจาก JWT ใน response
  useEffect(() => {
    const loadAccount = async () => {
      setLoading(true);

      if (BYPASS_AUTH) {
        setAccount({
          acc_user: 'admin',
          acc_fname: 'Test',
          acc_lname: 'Admin',
          acc_status: 'Admin',
          acc_duty: 'admin',
          role: 'admin'
        } as any);
        if (!token) setToken('bypass-token');
        setLoading(false);
        return;
      }

      if (!token) {
        setAccount(null);
        setLoading(false);
        return;
      }

      try {
        const result = await authAPI.getCurrentUser();
        if (result) {
          setAccount(result.account);
          setModules(result.modules || []);
          setRoleCodes(result.roleCodes || []);
        } else {
          // Token หมดอายุหรือ session ถูกลบจาก Redis
          setToken(null);
          setAccount(null);
          setModules([]);
          setRoleCodes([]);
        }
      } catch (error) {
        console.error('Failed to load account:', error);
        setAccount(null);
        setModules([]);
        setRoleCodes([]);
      }
      setLoading(false);
    };

    loadAccount();
  }, [token]);

  const login = async (credentials: LoginCredentials) => {
    if (BYPASS_AUTH) {
      setToken('bypass-token');
      setAccount({
        acc_user: credentials.username || 'admin',
        acc_fname: 'Test',
        acc_lname: 'Admin',
        acc_status: 'Admin',
        acc_duty: 'admin',
        role: 'admin'
      } as any);
      return { success: true };
    }

    const result = await authAPI.login(credentials);

    if (result.success && result.data) {
      const { token, account, modules, roleCodes } = result.data;
      setToken(token);
      setAccount(account);
      setModules(modules || []);
      setRoleCodes(roleCodes || []);
      return { success: true };
    }

    return { success: false, error: result.error };
  };

  const logout = async () => {
    await authAPI.logout();
    setToken(null);
    setAccount(null);
    setModules([]);
    setRoleCodes([]);
  };

  const refreshUser = async () => {
    try {
      const result = await authAPI.refreshUser();
      if (result) {
        setAccount(result.account);
        setModules(result.modules || []);
        setRoleCodes(result.roleCodes || []);
      }
    } catch (error) {
      console.error('Failed to refresh user:', error);
    }
  };

  const hasPermission = (modulePath: string, action: string = 'view'): boolean => {
    if (!modules || modules.length === 0) {
      return false;
    }

    const targetModule = modules.find((m) => m.path === modulePath);
    if (!targetModule) return false;

    return !!(targetModule.permissions as any)[action];
  };

  const isAdmin = (): boolean => {
    const normalizedRoleCodes = roleCodes.map((code) => String(code).trim().toUpperCase()).filter(Boolean);
    const adminRoleCodes = new Set(['ADMIN', 'SYSADMIN', 'SUPERADMIN', 'RBAC_ADMIN']);

    return (
      normalizedRoleCodes.some((code) => adminRoleCodes.has(code)) ||
      account?.acc_status === 'Admin' ||
      account?.acc_duty === 'admin' ||
      account?.role === 'admin'
    );
  };

  const value: AuthContextType = {
    account,
    token,
    modules,
    roleCodes,
    isAuthenticated: !!token,
    loading,
    login,
    logout,
    refreshUser,
    hasPermission,
    isAdmin,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};

export default useAuth;