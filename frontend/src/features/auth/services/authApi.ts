// Auth Feature API Service
import { authAPI as baseAuthAPI } from '../../services/api';
import type { LoginCredentials, User, Menu } from '../types';

export const authAPI = {
  /**
   * Login with username and password
   */
  login: async (credentials: LoginCredentials) => {
    try {
      const response = await baseAuthAPI.login(credentials.username, credentials.password);
      return {
        success: true,
        data: response,
      };
    } catch (error: any) {
      return {
        success: false,
        error: error.message || 'Login failed',
      };
    }
  },

  /**
   * Logout current user
   */
  logout: async () => {
    try {
      await baseAuthAPI.logout();
      return { success: true };
    } catch (error: any) {
      return {
        success: false,
        error: error.message || 'Logout failed',
      };
    }
  },

  /**
   * Get current user info
   */
  getCurrentUser: async (): Promise<User | null> => {
    try {
      const user = await baseAuthAPI.getCurrentUser();
      return user;
    } catch (error) {
      return null;
    }
  },

  /**
   * Refresh user data
   */
  refreshUser: async (): Promise<User | null> => {
    try {
      const user = await baseAuthAPI.getCurrentUser();
      return user;
    } catch (error) {
      return null;
    }
  },
};

export default authAPI;