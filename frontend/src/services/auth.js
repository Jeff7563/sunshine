// Authentication Service
import { authAPI } from './api';

class AuthService {
  constructor() {
    this.currentUser = this.getCurrentUserFromStorage();
  }

  // Get current user from localStorage
  getCurrentUserFromStorage() {
    try {
      const user = localStorage.getItem('currentUser');
      return user ? JSON.parse(user) : null;
    } catch {
      return null;
    }
  }

  // Check if user is authenticated
  isAuthenticated() {
    return !!localStorage.getItem('token') && !!this.currentUser;
  }

  // Get current user
  getCurrentUser() {
    return this.currentUser;
  }

  // Login
  async login(username, password) {
    try {
      const response = await authAPI.login(username, password);
      if (response && response.token) {
        // Store user data
        if (response.user) {
          this.currentUser = response.user;
          localStorage.setItem('currentUser', JSON.stringify(response.user));
        }
        return { success: true, data: response };
      }
      return { success: false, error: 'Login failed' };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  // Logout
  async logout() {
    try {
      await authAPI.logout();
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      this.currentUser = null;
      localStorage.removeItem('currentUser');
    }
  }

  // Refresh current user data
  async refreshUser() {
    try {
      const user = await authAPI.getCurrentUser();
      if (user) {
        this.currentUser = user;
        localStorage.setItem('currentUser', JSON.stringify(user));
        return user;
      }
    } catch (error) {
      console.error('Refresh user error:', error);
      return null;
    }
  }

  // Check user permissions
  hasPermission(menuPath) {
    if (!this.currentUser || !this.currentUser.menus) {
      return false;
    }

    return this.currentUser.menus.some(
      menu => menu.menu_path === menuPath
    );
  }

  // Get user role
  getUserRole() {
    return this.currentUser?.duty || 'user';
  }

  // Is admin
  isAdmin() {
    return this.getUserRole() === 'admin';
  }
}

// Create auth service instance
const authService = new AuthService();

export default authService;