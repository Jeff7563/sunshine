import { useState, useEffect, useContext, createContext, useMemo } from 'react';
import type { Account, LoginCredentials, UserModule } from '@/regionAPI/auth/types';
import { authRegionAPI } from '@/regionAPI/auth';
import { hasAdminRole } from '@/regionAPI/auth/roleCodes';
import { setAuthTokenResolver } from '@/regionAPI/shared';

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

const isExpectedUnauthenticatedError = (error: unknown): boolean => {
  if (!(error instanceof Error)) {
    return false;
  }

  const message = error.message.toLowerCase();
  return (
    message.includes('unauthorized') ||
    message.includes('missing authorization header') ||
    message.includes('auth cookie') ||
    message.includes('token revoked')
  );
};

const AuthContext = createContext<AuthContextType | null>(null);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [token, setToken] = useState<string | null>(null);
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

    globalThis.addEventListener('auth:clear', handleClearAuth);
    return () => {
      globalThis.removeEventListener('auth:clear', handleClearAuth);
    };
  }, []);

  // โหลด profile/session ตอนเริ่มแอป และทุกครั้งที่ token เปลี่ยน
  // รองรับทั้ง Bearer token และ HttpOnly cookie session
  useEffect(() => {
    let isMounted = true;

    const loadAccount = async () => {
      setLoading(true);

      try {
        const [account, session] = await Promise.all([
          authRegionAPI.getProfile(),
          authRegionAPI.getAccessibleSession(),
        ]);

        if (!isMounted) return;

        if (account?.acc_id) {
          setAccount(account);
          setModules(session.modules || []);
          setRoleCodes(session.roleCodes || []);
        } else {
          clearAuthState();
        }
      } catch (error) {
        if (!isMounted) return;
        if (!isExpectedUnauthenticatedError(error)) {
          console.error('Failed to load account:', error);
        }
        clearAuthState();
      }

      if (isMounted) {
        setLoading(false);
      }
    };

    loadAccount();

    return () => {
      isMounted = false;
    };
  }, [token]);

  const login = async (credentials: LoginCredentials) => {
    try {
      const result = await authRegionAPI.login(credentials);
      const { token, account, modules, roleCodes } = result;
      setToken(token);
      setAccount(account);
      setModules(modules || []);
      setRoleCodes(roleCodes || []);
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
      setRoleCodes(session.roleCodes || []);
    } catch (error) {
      console.error('Failed to refresh user:', error);
    }
  };

  const hasPermission = (modulePath: string, action: PermissionAction = 'view'): boolean => {
    if (modules.length === 0) {
      return false;
    }

    const targetModule = modules.find((m) => m.path === modulePath);
    if (!targetModule) return false;

    return Boolean(targetModule.permissions[action]);
  };

  const isAdmin = (): boolean => {
    return hasAdminRole(roleCodes);
  };

  const value: AuthContextType = useMemo(() => ({
    account,
    token,
    modules,
    roleCodes,
    isAuthenticated: !!account?.acc_id,
    loading,
    login,
    logout,
    refreshUser,
    hasPermission,
    isAdmin,
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }), [account, token, modules, roleCodes, loading]);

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