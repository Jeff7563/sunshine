import { clearStoredAuth } from '../../../../../utils';
import { getHeaders } from '@/regionAPI/pd';
import type {
  IdentificationCardItem,
  CreateIdentificationCardRequest,
  UpdateIdentificationCardRequest,
} from '../types';

const getBackendURL = (): string => {
  const envURL = (import.meta as any).env.VITE_BACKEND_URL;
  if (!envURL) {
    throw new Error('Missing VITE_BACKEND_URL in frontend .env');
  }
  return String(envURL).replace(/\/$/, '');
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
 * API Service à¸ªà¸³à¸«à¸£à¸±à¸šà¸ˆà¸±à¸”à¸à¸²à¸£à¸šà¸±à¸•à¸£à¸›à¸£à¸°à¸ˆà¸³à¸•à¸±à¸§ (CRUD)
 */
export const identificationCardApi = {
  /**
   * à¸”à¸¶à¸‡à¸‚à¹‰à¸­à¸¡à¸¹à¸¥à¸šà¸±à¸•à¸£à¸›à¸£à¸°à¸ˆà¸³à¸•à¸±à¸§à¸—à¸±à¹‰à¸‡à¸«à¸¡à¸”
   */
  getAll: async (): Promise<IdentificationCardItem[]> => {
    return apiRequest<IdentificationCardItem[]>('/setup-sell/identification-cards');
  },

  /**
   * à¸ªà¸£à¹‰à¸²à¸‡à¸šà¸±à¸•à¸£à¸›à¸£à¸°à¸ˆà¸³à¸•à¸±à¸§à¹ƒà¸«à¸¡à¹ˆ
   */
  create: async (data: CreateIdentificationCardRequest): Promise<IdentificationCardItem> => {
    return apiRequest<IdentificationCardItem>('/setup-sell/identification-cards', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  /**
   * à¹à¸à¹‰à¹„à¸‚à¸šà¸±à¸•à¸£à¸›à¸£à¸°à¸ˆà¸³à¸•à¸±à¸§
   */
  update: async (id: number, data: UpdateIdentificationCardRequest): Promise<IdentificationCardItem> => {
    return apiRequest<IdentificationCardItem>(`/setup-sell/identification-cards/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  },

  /**
   * à¸¥à¸šà¸šà¸±à¸•à¸£à¸›à¸£à¸°à¸ˆà¸³à¸•à¸±à¸§
   */
  delete: async (id: number): Promise<void> => {
    await apiRequest<{ message: string }>(`/setup-sell/identification-cards/${id}`, {
      method: 'DELETE',
    });
  },
};

export default identificationCardApi;


