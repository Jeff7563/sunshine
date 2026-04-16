
import type { LoginCredentials, User, Menu } from '../types';

// Get backend URL from environment variables
const getBackendURL = (): string => {
  return (import.meta as any).env.VITE_BACKEND_URL || 'http://10.10.10.68:3008';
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
          username: credentials.username,
          password: credentials.password,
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

      if (data.token) {
        localStorage.setItem('token', data.token);
        if (data.user) {
          localStorage.setItem('currentUser', JSON.stringify(data.user));
        }
      }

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
      const token = localStorage.getItem('token');
      const backendURL = getBackendURL();
      await fetch(`${backendURL}/auth/logout`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token && { 'Authorization': `Bearer ${token}` }),
        },
      });

      localStorage.removeItem('token');
      localStorage.removeItem('currentUser');
      return { success: true };
    } catch (error: any) {
      localStorage.removeItem('token');
      localStorage.removeItem('currentUser');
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
      const token = localStorage.getItem('token');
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
      const token = localStorage.getItem('token');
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

export default authAPI;