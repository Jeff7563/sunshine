// Auth Feature Hook
import { useState, useEffect, useContext, createContext } from 'react';
import type { LoginCredentials, Account } from '../types';
import type { UserMenu } from '../../../services/menuApi';
import { authAPI } from '../services/authApi';
import { useLocalStorage } from '../../../hooks';

interface AuthContextType {
  account: Account | null;
  token: string | null;
  menus: UserMenu[];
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
  const [menus, setMenus] = useState<UserMenu[]>([]);
  const [loading, setLoading] = useState(true);

  console.log('DEBUG: Current Account:', account);

  // Load user on mount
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
          setMenus(result.menus || []);
        } else {
          // Token หมดอายุหรือ session ถูกลบจาก Redis
          setToken(null);
          setAccount(null);
          setMenus([]);
        }
      } catch (error) {
        console.error('Failed to load account:', error);
        setAccount(null);
        setMenus([]);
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
      const { token, account, menus } = result.data;
      setToken(token);
      setAccount(account);
      setMenus(menus || []);
      return { success: true };
    }

    return { success: false, error: result.error };
  };

  const logout = async () => {
    await authAPI.logout();
    setToken(null);
    setAccount(null);
    setMenus([]);
  };

  const refreshUser = async () => {
    try {
      const result = await authAPI.refreshUser();
      if (result) {
        setAccount(result.account);
        setMenus(result.menus || []);
      }
    } catch (error) {
      console.error('Failed to refresh user:', error);
    }
  };

  const hasPermission = (menuPath: string, action: string = 'view'): boolean => {
    if (!menus || menus.length === 0) {
      return false;
    }

    const targetMenu = menus.find((m) => m.path === menuPath);
    if (!targetMenu) return false;

    return !!(targetMenu.permissions as any)[action];
  };

  const isAdmin = (): boolean => {
    return account?.acc_status === 'Admin' || account?.acc_duty === 'admin' || account?.role === 'admin';
  };

  const value: AuthContextType = {
    account,
    token,
    menus,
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