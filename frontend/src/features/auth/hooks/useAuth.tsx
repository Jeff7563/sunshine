import { useState, useEffect, useContext, createContext } from 'react';
import type { Account, LoginCredentials, UserModule } from '@/regionAPI/auth/types';
import { authRegionAPI } from '@/regionAPI/auth';
import { hasAdminRole } from '@/regionAPI/auth/roleCodes';
import { setAuthTokenResolver } from '@/regionAPI/shared';
import { getEffectiveRoleCodes } from '@/shared/devAccess';

type PermissionAction = keyof UserModule['permissions'];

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
  hasPermission: (menuPath: string, action?: PermissionAction) => boolean;
  isAdmin: () => boolean;
}

const AuthContext = createContext<AuthContextType | null>(null);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [token, setToken] = useState<string | null>(() => {
    if (typeof window !== 'undefined') {
      return window.localStorage.getItem('token');
    }
    return null;
  });
  const [account, setAccount] = useState<Account | null>(null);
  const [modules, setModules] = useState<UserModule[]>([]);
  const [roleCodes, setRoleCodes] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  const clearSessionState = () => {
    setAccount(null);
    setModules([]);
    setRoleCodes([]);
  };

  const clearAuthState = () => {
    if (typeof window !== 'undefined') {
      window.localStorage.removeItem('token');
    }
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

  // โหลด profile เมื่อมี token (รีเฟรชหน้า) — ไม่ยิง intranet; แผนกมาจาก JWT ใน response
  useEffect(() => {
    const loadAccount = async () => {
      setLoading(true);

      if (!token) {
        clearSessionState();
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
          setModules(session.modules || []);
          setRoleCodes(getEffectiveRoleCodes(session.roleCodes));
        } else {
          clearAuthState();
        }
      } catch (error) {
        console.error('Failed to load account:', error);
        clearAuthState();
      }
      setLoading(false);
    };

    loadAccount();
  }, [token]);

  const login = async (credentials: LoginCredentials) => {
    try {
      const result = await authRegionAPI.login(credentials);
      const { token, account, modules, roleCodes } = result;
      
      if (typeof window !== 'undefined' && token) {
        window.localStorage.setItem('token', token);
      }
      
      setToken(token);
      setAccount(account);
      setModules(modules || []);
      setRoleCodes(getEffectiveRoleCodes(roleCodes));
      return { success: true };
    } catch (error: unknown) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Login failed',
      };
    }
  };

  const logout = async () => {
    try {
      await authRegionAPI.logout();
    } catch {
      // Continue clearing local state even when server-side logout fails.
    }
    clearAuthState();
  };

  const refreshUser = async () => {
    try {
      const [account, session] = await Promise.all([
        authRegionAPI.getProfile(),
        authRegionAPI.getAccessibleSession(),
      ]);
      setAccount(account);
      setModules(session.modules || []);
      setRoleCodes(getEffectiveRoleCodes(session.roleCodes));
    } catch (error) {
      console.error('Failed to refresh user:', error);
    }
  };

  const hasPermission = (modulePath: string, action: PermissionAction = 'view'): boolean => {
    return true;
  };

  const isAdmin = (): boolean => {
    return hasAdminRole(roleCodes);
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