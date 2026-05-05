import { clearStoredAuth, getStoredToken } from '../../../../../utils';
import type {
  IdentificationCardItem,
  IdentificationCardFormData,
  CreateIdentificationCardRequest,
  UpdateIdentificationCardRequest,
} from '../types';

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
    throw new Error('Unauthorized');
  }

  const payload = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error((payload as any)?.error || 'Request failed');
  }

  return payload as T;
};

/**
 * API Service สำหรับจัดการบัตรประจำตัว (CRUD)
 */
export const identificationCardApi = {
  /**
   * ดึงข้อมูลบัตรประจำตัวทั้งหมด
   */
  getAll: async (): Promise<IdentificationCardItem[]> => {
    return apiRequest<IdentificationCardItem[]>('/setup-sell/identification-cards');
  },

  /**
   * สร้างบัตรประจำตัวใหม่
   */
  create: async (data: CreateIdentificationCardRequest): Promise<IdentificationCardItem> => {
    return apiRequest<IdentificationCardItem>('/setup-sell/identification-cards', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  /**
   * แก้ไขบัตรประจำตัว
   */
  update: async (id: number, data: UpdateIdentificationCardRequest): Promise<IdentificationCardItem> => {
    return apiRequest<IdentificationCardItem>(`/setup-sell/identification-cards/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  },

  /**
   * ลบบัตรประจำตัว
   */
  delete: async (id: number): Promise<void> => {
    await apiRequest<{ message: string }>(`/setup-sell/identification-cards/${id}`, {
      method: 'DELETE',
    });
  },
};

export default identificationCardApi;
