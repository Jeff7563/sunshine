// Auth Feature Hook
import { useState, useEffect, useContext, createContext } from 'react';
import type { LoginCredentials, User, Menu } from '../types';
import { authAPI } from '../services/authApi';
import { useLocalStorage } from '../../../hooks';

interface AuthContextType {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  loading: boolean;
  login: (credentials: LoginCredentials) => Promise<{ success: boolean; error?: string }>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
  hasPermission: (menuPath: string) => boolean;
  isAdmin: () => boolean;
}

const AuthContext = createContext<AuthContextType | null>(null);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [token, setToken] = useLocalStorage<string | null>('token', null);
  const [storedUser, setStoredUser] = useLocalStorage<User | null>('currentUser', null);
  const [user, setUser] = useState<User | null>(storedUser);
  const [loading, setLoading] = useState(true);

  // Load user on mount
  useEffect(() => {
    const loadUser = async () => {
      setLoading(true);

      if (!token) {
        setUser(null);
        setStoredUser(null);
        setLoading(false);
        return;
      }

      if (storedUser) {
        setUser(storedUser);
      }

      if (token) {
        try {
          const currentUser = await authAPI.getCurrentUser();
          if (currentUser) {
            setUser(currentUser);
            setStoredUser(currentUser);
          } else {
            setToken(null);
            setStoredUser(null);
          }
        } catch (error) {
          console.error('Load user error:', error);
          setToken(null);
          setStoredUser(null);
        }
      }
      setLoading(false);
    };

    loadUser();
  }, [token, storedUser]);

  const login = async (credentials: LoginCredentials) => {
    const result = await authAPI.login(credentials);

    if (result.success && result.data) {
      setToken(result.data.token);
      setUser(result.data.account);
      setStoredUser(result.data.account);
      return { success: true };
    }

    return { success: false, error: result.error };
  };

  const logout = async () => {
    await authAPI.logout();
    setToken(null);
    setUser(null);
    setStoredUser(null);
  };

  const refreshUser = async () => {
    const refreshedUser = await authAPI.refreshUser();
    if (refreshedUser) {
      setUser(refreshedUser);
      setStoredUser(refreshedUser);
    }
  };

  const hasPermission = (menuPath: string): boolean => {
    if (!user || !user.menus) {
      return false;
    }

    return user.menus.some((menu: Menu) => menu.menu_path === menuPath);
  };

  const isAdmin = (): boolean => {
    return user?.duty === 'admin';
  };

  const value: AuthContextType = {
    user,
    token,
    isAuthenticated: !!token && !!user,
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