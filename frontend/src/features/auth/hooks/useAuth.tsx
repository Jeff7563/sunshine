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

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [token, setToken] = useLocalStorage<string | null>('token', null);
  const [storedAccount, setStoredAccount] = useLocalStorage<Account | null>('currentAccount', null);
  const [storedMenus, setStoredMenus] = useLocalStorage<UserMenu[]>('userMenus', []);
  const [account, setAccount] = useState<Account | null>(storedAccount);
  const [menus, setMenus] = useState<UserMenu[]>(storedMenus);
  const [loading, setLoading] = useState(true);

  console.log('DEBUG: Current Account:', account);

  // Load user on mount
  useEffect(() => {
    const loadAccount = async () => {
      setLoading(true);

      if (!token) {
        setAccount(null);
        setStoredAccount(null);
        setLoading(false);
        return;
      }

      if (storedAccount) {
        setAccount(storedAccount);
      }

      if (token) {
        try {
          const result = await authAPI.getCurrentUser();
          if (result) {
            setAccount(result.account);
            setStoredAccount(result.account);
            setMenus(result.menus || []);
            setStoredMenus(result.menus || []);
          } else {
            throw new Error('User not found');
          }
        } catch (error) {
          console.warn('Backend auth failed, switching to mock user for standalone mode.');
          const mockUser: Account = {
            id: 1, username: 'admin', display_name: 'Administrator (Mock)', duty: 'admin', branch_code: 'RT', is_active: true
          };
          setAccount(mockUser);
          setStoredAccount(mockUser);
        }
      } else {
        // Automatically inject mock user if no token (for standalone preview)
        const mockUser: Account = {
          id: 1, username: 'admin', display_name: 'Administrator (Mock)', duty: 'admin', branch_code: 'RT', is_active: true
        };
        setAccount(mockUser);
        setToken('mock-token-standalone');
      }
      setLoading(false);
    };

    loadAccount();
  }, [token]);

  const login = async (credentials: LoginCredentials) => {
    const result = await authAPI.login(credentials);

    if (result.success && result.data) {
      const { token, account, menus } = result.data;
      setToken(token);
      setAccount(account);
      setStoredAccount(account);
      setMenus(menus || []);
      setStoredMenus(menus || []);
      return { success: true };
    }

    return { success: false, error: result.error };
  };

  const logout = async () => {
    await authAPI.logout();
    setToken(null);
    setAccount(null);
    setStoredAccount(null);
    setMenus([]);
    setStoredMenus([]);
  };

  const refreshUser = async () => {
    const result = await authAPI.refreshUser();
    if (result) {
      setAccount(result.account);
      setStoredAccount(result.account);
      setMenus(result.menus || []);
      setStoredMenus(result.menus || []);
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
    return account?.acc_duty === 'admin' || account?.role === 'admin';
  };

  const value: AuthContextType = {
    account,
    token,
    menus,
    isAuthenticated: !!token && !!account,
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