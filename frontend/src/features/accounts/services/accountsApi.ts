import { clearStoredAuth, getStoredToken } from '../../../utils';
import type { Account, CreateAccountRequest, UpdateAccountRequest } from '../types';

const getBackendURL = (): string => {
  const envURL = (import.meta as any).env.VITE_BACKEND_URL;
  if (envURL) return String(envURL).replace(/\/$/, '');
  if (typeof window !== 'undefined') {
    return `${window.location.protocol}//${window.location.hostname}:3008`;
  }
  return 'http://localhost:3008';
};

const getHeaders = (): HeadersInit => {
  const token = getStoredToken();
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
  };
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  return headers;
};

const apiRequest = async <T>(endpoint: string, options: RequestInit = {}): Promise<T> => {
  const response = await fetch(`${getBackendURL()}${endpoint}`, {
    ...options,
    headers: {
      ...getHeaders(),
      ...options.headers,
    },
  });

  if (response.status === 401) {
    clearStoredAuth();
    window.location.href = '/login';
    throw new Error('Unauthorized');
  }

  const payload = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(payload?.error || 'Request failed');
  }

  return payload as T;
};

export const accountsApi = {
  /**
   * ดึงรายการ accounts ทั้งหมด
   */
  getAllAccounts: async (): Promise<Account[]> => {
    const response = await apiRequest<{ accounts: Account[]; total: number }>('/accounts');
    return response.accounts;
  },

  /**
   * ดึงข้อมูล account ตาม ID
   */
  getAccountById: async (id: number): Promise<Account> => {
    return apiRequest<Account>(`/accounts/${id}`);
  },

  /**
   * สร้าง account ใหม่
   */
  createAccount: async (data: CreateAccountRequest): Promise<Account> => {
    return apiRequest<Account>('/accounts', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  /**
   * อัปเดตข้อมูล account
   */
  updateAccount: async (id: number, data: UpdateAccountRequest): Promise<void> => {
    await apiRequest<{ message: string }>(`/accounts/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  },

  /**
   * ลบ account
   */
  deleteAccount: async (id: number): Promise<void> => {
    await apiRequest<{ message: string }>(`/accounts/${id}`, {
      method: 'DELETE',
    });
  },

  /**
   * เปลี่ยนสถานะ account (เปิด/ปิดใช้งาน)
   */
  toggleAccountStatus: async (id: number, status: number): Promise<void> => {
    await apiRequest<{ message: string }>(`/accounts/${id}/status`, {
      method: 'PUT',
      body: JSON.stringify({ acc_status: status }),
    });
  },

  /**
   * รีเซ็ตรหัสผ่าน account
   */
  resetPassword: async (id: number, newPassword: string): Promise<void> => {
    await apiRequest<{ message: string }>(`/accounts/${id}/reset-password`, {
      method: 'PUT',
      body: JSON.stringify({ acc_password: newPassword }),
    });
  },
};
