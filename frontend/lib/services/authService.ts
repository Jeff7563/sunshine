import { API_ENDPOINTS } from '../config/api';
import type { LoginCredentials, LoginResponse, User } from '../types/auth';

export const authService = {
  async login(credentials: LoginCredentials): Promise<LoginResponse> {
    try {
      const response = await fetch(API_ENDPOINTS.LOGIN, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(credentials),
      });

      const data = await response.json();

      if (!response.ok) {
        return {
          success: false,
          message: data.message || 'เข้าสู่ระบบไม่สำเร็จ',
        };
      }
      
      // เก็บ token ใน localStorage
      if (data.token) {
        localStorage.setItem('token', data.token);
        localStorage.setItem('user', JSON.stringify(data.user));
        // แจ้งให้ component อื่นรู้ว่า login สำเร็จ
        window.dispatchEvent(new Event('auth-change'));
      }

      return data;
    } catch (error) {
      console.error('Login error:', error);
      throw error;
    }
  },

  async logout(): Promise<void> {
    try {
      const token = localStorage.getItem('token');
      
      if (token) {
        await fetch(API_ENDPOINTS.LOGOUT, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        });
      }

      localStorage.removeItem('token');
      localStorage.removeItem('user');
      // แจ้งให้ component อื่นรู้ว่า logout สำเร็จ
      window.dispatchEvent(new Event('auth-change'));
    } catch (error) {
      console.error('Logout error:', error);
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      // แจ้งให้ component อื่นรู้ว่า logout สำเร็จ
      window.dispatchEvent(new Event('auth-change'));
    }
  },

  getToken(): string | null {
    return localStorage.getItem('token');
  },

  getUser(): User | null {
    const user = localStorage.getItem('user');
    return user ? JSON.parse(user) : null;
  },

  isAuthenticated(): boolean {
    return !!this.getToken();
  },

  async updateProfile(id: number, data: {
    tel?: string;
    email?: string;
    line?: string;
    facebook?: string;
    nick_name?: string;
    address?: string;
    address_now?: string;
  }): Promise<{ success: boolean; message?: string }> {
    const token = this.getToken();
    const response = await fetch(API_ENDPOINTS.UPDATE_PROFILE(id), {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify(data),
    });
    const result = await response.json();
    if (result.success) {
      // อัปเดต user ใน localStorage
      const user = this.getUser();
      if (user) {
        const updated = { ...user, ...data };
        localStorage.setItem('user', JSON.stringify(updated));
        window.dispatchEvent(new Event('auth-change'));
      }
    }
    return result;
  },
};
