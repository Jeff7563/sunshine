import { useState, useEffect, useContext, createContext } from 'react';
import type { Account, LoginCredentials, UserModule } from '@/regionAPI/auth/types';
import { authRegionAPI } from '@/regionAPI/auth';
import { hasAdminRole } from '@/regionAPI/auth/roleCodes';
import { setAuthTokenResolver } from '@/regionAPI/shared';
import {
  getBypassAccount,
  getBypassModules,
  isAuthBypassEnabled,
  isFullAccessEnabled,
  isOpenAllPermissionsEnabled,
} from '../authBypass';

type PermissionAction = keyof UserModule["permissions"];

interface AuthContextType {
  account: Account | null;
  token: string | null;
  modules: UserModule[];
  roleCodes: string[];
  isAuthenticated: boolean;
  loading: boolean;
  requiresCompanySelection: boolean;
  login: (
    credentials: LoginCredentials,
  ) => Promise<{ success: boolean; error?: string }>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
  hasPermission: (menuPath: string, action?: PermissionAction) => boolean;
  isAdmin: () => boolean;
}

const AuthContext = createContext<AuthContextType | null>(null);

const injectSalesBypass = (modules: UserModule[]): UserModule[] => {
  const allBypass = getBypassModules();
  const salesBypass = allBypass.find(m => m.code === 'SALES');
  if (salesBypass) {
    const existingSalesIndex = modules.findIndex(m => m.code === 'SALES');
    const newModules = [...modules];
    if (existingSalesIndex >= 0) {
      newModules[existingSalesIndex] = salesBypass;
    } else {
      newModules.push(salesBypass);
    }
    return newModules;
  }
  return modules;
};

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const bypassAuth = isAuthBypassEnabled();
  const fullAccess = isFullAccessEnabled();
  const [token, setToken] = useState<string | null>(() => localStorage.getItem('auth_token'));
  const [account, setAccount] = useState<Account | null>(null);
  const [modules, setModules] = useState<UserModule[]>([]);
  const [roleCodes, setRoleCodes] = useState<string[]>([]);
  const [requiresCompanySelection, setRequiresCompanySelection] = useState<boolean>(false);
  const [loading, setLoading] = useState(true);

  const clearSessionState = () => {
    setAccount(null);
    setModules([]);
    setRoleCodes([]);
    setRequiresCompanySelection(false);
  };

  const clearAuthState = () => {
    localStorage.removeItem('auth_token');
    localStorage.removeItem('primaryColor');
    setToken(null);
    clearSessionState();
  };

  useEffect(() => {
    setAuthTokenResolver(() => token);

    return () => {
      setAuthTokenResolver(null);
    };
  }, [token]);

  useEffect(() => {
    const handleClearAuth = () => {
      clearAuthState();
    };

    window.addEventListener('auth:clear', handleClearAuth);
    return () => {
      window.removeEventListener('auth:clear', handleClearAuth);
    };
  }, []);

  // โหลด profile/session ตอนเริ่มแอป และทุกครั้งที่ token เปลี่ยน
  // รองรับทั้ง Bearer token และ HttpOnly cookie session
  useEffect(() => {
    const loadAccount = async () => {
      if (bypassAuth) {
        localStorage.removeItem('auth_token');
        const bypassAccount = getBypassAccount();
        setToken(null);
        setAccount(bypassAccount);
        setModules(getBypassModules());
        setRoleCodes(bypassAccount.role_codes || []);
        setLoading(false);
        return;
      }

      setLoading(true);

      if (!token) {
        setLoading(false);
        return;
      }
      try {
        const [account, session] = await Promise.all([
          authRegionAPI.getProfile(),
          authRegionAPI.getAccessibleSession(),
        ]);

        if (account) {
          setAccount(account);
          setModules(
            injectSalesBypass(isOpenAllPermissionsEnabled() ? getBypassModules() : (session.modules || [])),
          );
          setRoleCodes(session.roleCodes || []);
          setRequiresCompanySelection(false);
        } else {
          clearAuthState();
        }
      } catch (error) {
        console.error("Failed to load account:", error);
        if (error instanceof Error && /Company ID is required/i.test(error.message)) {
          setRequiresCompanySelection(true);
        } else {
          clearAuthState();
        }
      }
      setLoading(false);
    };

    loadAccount();
  }, [token]);

  const login = async (credentials: LoginCredentials) => {
    if (bypassAuth) {
      const bypassAccount = getBypassAccount();
      setToken(null);
      setAccount(bypassAccount);
      setModules(getBypassModules());
      setRoleCodes(bypassAccount.role_codes || []);
      return { success: true };
    }

    try {
      const result = await authRegionAPI.login(credentials);
      const { account, modules, roleCodes, token: newToken } = result;

      if (newToken) {
        localStorage.setItem('auth_token', newToken);
        setToken(newToken);
      }

      setAccount(account);
      setModules(
        injectSalesBypass(isOpenAllPermissionsEnabled() ? getBypassModules() : (modules || [])),
      );
      setRoleCodes(roleCodes || []);
      return { success: true };
    } catch (error: unknown) {
      return {
        success: false,
        error: error instanceof Error ? error.message : "Login failed",
      };
    }
  };

  const logout = async () => {
    if (bypassAuth) {
      const bypassAccount = getBypassAccount();
      setAccount(bypassAccount);
      setModules(getBypassModules());
      setRoleCodes(bypassAccount.role_codes || []);
      return;
    }

    try {
      await authRegionAPI.logout();
    } catch {
      // Continue clearing local state even when server-side logout fails.
    }

    clearAuthState();
  };

  const refreshUser = async () => {
    if (bypassAuth) {
      return;
    }

    try {
      const [account, session] = await Promise.all([
        authRegionAPI.getProfile(),
        authRegionAPI.getAccessibleSession(),
      ]);
      setAccount(account);
      setModules(
        injectSalesBypass(isOpenAllPermissionsEnabled() ? getBypassModules() : (session.modules || [])),
      );
      setRoleCodes(session.roleCodes || []);
      setRequiresCompanySelection(false);
    } catch (error) {
      console.error("Failed to refresh user:", error);
      if (error instanceof Error && /Company ID is required/i.test(error.message)) {
        setRequiresCompanySelection(true);
      }
    }
  };

  const hasPermission = (modulePath: string, action: PermissionAction = 'view'): boolean => {
    if (fullAccess) {
      return true;
    }

    if (modules.length === 0) {
      return false;
    }

    // modules เป็น tree (มี children ซ้อน) — ต้องค้นแบบ recursive ทั้งต้นไม้
    const findByPath = (items: UserModule[]): UserModule | undefined => {
      for (const item of items) {
        if (item.path === modulePath) return item;
        if (item.children?.length) {
          const found = findByPath(item.children);
          if (found) return found;
        }
      }
      return undefined;
    };

    const targetModule = findByPath(modules);
    if (!targetModule) return false;

    return Boolean(targetModule.permissions[action]);
  };

  const isAdmin = (): boolean => {
    if (fullAccess) {
      return true;
    }

    return hasAdminRole(roleCodes);
  };

  const value: AuthContextType = {
    account,
    token,
    modules,
    roleCodes,
    isAuthenticated: bypassAuth ? true : !!(token && account?.acc_id),
    loading,
    login,
    logout,
    refreshUser,
    hasPermission,
    isAdmin,
    requiresCompanySelection,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return context;
};
