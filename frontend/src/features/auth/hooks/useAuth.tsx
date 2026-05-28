import { useState, useEffect, useContext, createContext } from 'react';
import type { Account, LoginCredentials, UserModule } from '@/regionAPI/auth/types';
import { authRegionAPI } from '@/regionAPI/auth';
import { hasAdminRole } from '@/regionAPI/auth/roleCodes';
import { setAuthTokenResolver } from '@/regionAPI/shared';
import { getBypassAccount, isAuthBypassEnabled } from '../authBypass';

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
  const bypassAuth = isAuthBypassEnabled();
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

    window.addEventListener('auth:clear', handleClearAuth);
    return () => {
      window.removeEventListener('auth:clear', handleClearAuth);
    };
  }, []);

  // โหลด profile/session ตอนเริ่มแอป และทุกครั้งที่ token เปลี่ยน
  // รองรับทั้ง Bearer token และ HttpOnly cookie session
  useEffect(() => {
    let isMounted = true;

    const loadAccount = async () => {
      if (bypassAuth) {
        if (!isMounted) return;
        const bypassAccount = getBypassAccount();
        setToken(null);
        setAccount(bypassAccount);
        setModules([]);
        setRoleCodes(bypassAccount.role_codes || []);
        setLoading(false);
        return;
      }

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
    if (bypassAuth) {
      const bypassAccount = getBypassAccount();
      setToken(null);
      setAccount(bypassAccount);
      setModules([]);
      setRoleCodes(bypassAccount.role_codes || []);
      return { success: true };
    }

    try {
      const result = await authRegionAPI.login(credentials);
      const { account, modules, roleCodes } = result;
      setToken(null);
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
    if (bypassAuth) {
      clearAuthState();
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
      setModules(session.modules || []);
      setRoleCodes(session.roleCodes || []);
    } catch (error) {
      console.error('Failed to refresh user:', error);
    }
  };

  const hasPermission = (modulePath: string, action: PermissionAction = 'view'): boolean => {
    if (bypassAuth) {
      return true;
    }

    if (modules.length === 0) {
      return false;
    }

    const targetModule = modules.find((m) => m.path === modulePath);
    if (!targetModule) return false;

    return Boolean(targetModule.permissions[action]);
  };

  const isAdmin = (): boolean => {
    if (bypassAuth) {
      return true;
    }

    return hasAdminRole(roleCodes);
  };

  const value: AuthContextType = {
    account,
    token,
    modules,
    roleCodes,
    isAuthenticated: bypassAuth ? true : !!account?.acc_id,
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
