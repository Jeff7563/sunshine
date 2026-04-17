
import type { LoginCredentials, User } from '../types';
import { getStoredToken } from '../../../utils';

// Get backend URL from environment variables
const getBackendURL = (): string => {
  const envURL = (import.meta as any).env.VITE_BACKEND_URL;

  if (envURL) {
    return String(envURL).replace(/\/$/, '');
  }

  if (typeof window !== 'undefined') {
    return `${window.location.protocol}//${window.location.hostname}:3008`;
  }

  return 'http://localhost:3008';
};

// Export auth functions directly from the main API service
export const authAPI = {
  /**
   * Login with username and password
   */
  login: async (credentials: LoginCredentials) => {
    try {
      const backendURL = getBackendURL();
      const response = await fetch(`${backendURL}/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          AccUser: credentials.username,
          AccPass: credentials.password,
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        return {
          success: false,
          error: error.error || 'Login failed',
        };
      }

      const data = await response.json();

      return {
        success: true,
        data: data,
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
      const token = getStoredToken();
      const backendURL = getBackendURL();
      await fetch(`${backendURL}/auth/logout`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token && { 'Authorization': `Bearer ${token}` }),
        },
      });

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
      const token = getStoredToken();
      if (!token) return null;

      const backendURL = getBackendURL();
      const response = await fetch(`${backendURL}/me`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (!response.ok) return null;

      return await response.json();
    } catch (error) {
      return null;
    }
  },

  /**
   * Refresh user data
   */
  refreshUser: async (): Promise<User | null> => {
    try {
      const token = getStoredToken();
      if (!token) return null;

      const backendURL = getBackendURL();
      const response = await fetch(`${backendURL}/me`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (!response.ok) return null;

      return await response.json();
    } catch (error) {
      return null;
    }
  },
};