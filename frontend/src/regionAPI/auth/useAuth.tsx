import { useState, useEffect, useContext, createContext } from 'react';
import type { Account, LoginCredentials, UserModule } from '@/regionAPI/auth/types';
import { authRegionAPI } from '@/regionAPI/auth';
import { hasAdminRole } from '@/regionAPI/auth/roleCodes';
import { setAuthTokenResolver, setRoleCodesResolver } from '@/regionAPI/shared';
import { clearForbiddenPaths } from '@/features/auth/utils/statusRedirect';

type PermissionAction = keyof UserModule['permissions'];

interface AuthContextType {
  account: Account | null;
  token: string | null;
  modules: UserModule[];
  roleCodes: string[];
  isAuthenticated: boolean;
  loading: boolean;
  requiresCompanySelection: boolean;
  login: (credentials: LoginCredentials) => Promise<{ success: boolean; error?: string }>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
  hasPermission: (menuPath: string, action?: PermissionAction) => boolean;
  isAdmin: () => boolean;
}

const AuthContext = createContext<AuthContextType | null>(null);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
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
    clearForbiddenPaths();
  };

  useEffect(() => {
    setAuthTokenResolver(() => token);
    return () => setAuthTokenResolver(null);
  }, [token]);

  // sync roleCodes ปัจจุบันเข้า resolver ใน regionAPI/shared/config
  // เพื่อให้ axios interceptor (middleware/http) เช็คสิทธิ์ dev/devops ได้ตอน error
  useEffect(() => {
    setRoleCodesResolver(() => roleCodes);
    return () => setRoleCodesResolver(null);
  }, [roleCodes]);

  useEffect(() => {
    const handleClearAuth = () => clearAuthState();
    window.addEventListener('auth:clear', handleClearAuth);
    return () => window.removeEventListener('auth:clear', handleClearAuth);
  }, []);

  useEffect(() => {
    const loadAccount = async () => {
      setLoading(true);
      if (!token) {
        setLoading(false);
        return;
      }

      try {
        const [loadedAccount, session] = await Promise.all([
          authRegionAPI.getProfile(),
          authRegionAPI.getAccessibleSession(),
        ]);

        if (loadedAccount) {
          setAccount(loadedAccount);
          setModules(session.modules || []);
          setRoleCodes(session.roleCodes || []);
          setRequiresCompanySelection(false);
        } else {
          clearAuthState();
        }
      } catch (error) {
        console.error('Failed to load account:', error);
        if (error instanceof Error && /Company ID is required/i.test(error.message)) {
          setRequiresCompanySelection(true);
        } else {
          clearAuthState();
        }
      }
      setLoading(false);
    };

    void loadAccount();
  }, [token]);

  const login = async (credentials: LoginCredentials) => {
    try {
      const result = await authRegionAPI.login(credentials);
      const { account: loggedInAccount, modules: sessionModules, roleCodes: sessionRoles, token: newToken } = result;

      if (newToken) {
        localStorage.setItem('auth_token', newToken);
        setToken(newToken);
      }

      setAccount(loggedInAccount);
      setModules(sessionModules || []);
      setRoleCodes(sessionRoles || []);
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
      const [loadedAccount, session] = await Promise.all([
        authRegionAPI.getProfile(),
        authRegionAPI.getAccessibleSession(),
      ]);
      setAccount(loadedAccount);
      setModules(session.modules || []);
      setRoleCodes(session.roleCodes || []);
      setRequiresCompanySelection(false);
      clearForbiddenPaths();
    } catch (error) {
      console.error('Failed to refresh user:', error);
      if (error instanceof Error && /Company ID is required/i.test(error.message)) {
        setRequiresCompanySelection(true);
      }
    }
  };

  const hasPermission = (modulePath: string, action: PermissionAction = 'view'): boolean => {
    if (modules.length === 0) return false;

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

  const isAdmin = (): boolean => hasAdminRole(roleCodes);

  const value: AuthContextType = {
    account,
    token,
    modules,
    roleCodes,
    isAuthenticated: !!(token && account?.acc_id),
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
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};
