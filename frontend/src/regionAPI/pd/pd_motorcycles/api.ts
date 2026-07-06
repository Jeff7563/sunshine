<<<<<<< HEAD:frontend/src/features/motorcycles/services/motorcyclesApi.ts
﻿// Motorcycles Feature API Service
=======
// Motorcycles Feature API Service
import { redirectToStatusPage } from '@/regionAPI/shared/statusRedirect';
>>>>>>> 325268542028388a45bd161dc6366ddb606880b2:frontend/src/regionAPI/pd/pd_motorcycles/api.ts
import type {
  Motorcycle,
  MotorcycleModel,
  MotorcycleBrand,
  MotorcycleType,
  MotorcycleColer,
  MotorcycleFormData,
} from './types';
import { clearAuthSession, getHeaders } from '@/regionAPI/shared';

// Get backend URL from environment variables
const getBackendURL = (): string => {
  const envURL = (import.meta as any).env.VITE_BACKEND_URL;
  if (!envURL) {
    throw new Error('Missing VITE_BACKEND_URL in frontend .env');
  }
  return String(envURL).replace(/\/$/, '');
};

// Helper function for API requests
const apiRequest = async <T = any>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> => {
  const backendURL = getBackendURL();
  const url = `${backendURL}${endpoint}`;

  try {
    const response = await fetch(url, {
      ...options,
      headers: {
        ...getHeaders(),
        ...options.headers,
      },
    });

    // Handle 401 Unauthorized
    if (response.status === 401) {
      clearAuthSession();
      // window.location.href = '/login';
      throw new Error('Unauthorized');
    }

    if (!response.ok) {
      const errorPayload = await response.json().catch(() => null as any);
      const message =
        errorPayload?.message ||
        errorPayload?.error ||
        `Request failed (${response.status})`;
      throw new Error(message);
    }

    return await response.json();
  } catch (error: any) {
    const message = error instanceof Error ? error.message.toLowerCase() : '';
    if (!message.includes('404') && !message.includes('not found')) {
      console.error('API Error:', error);
    }
    throw error;
  }
};

export const motorcyclesAPI = {
  /**
   * Get all motorcycles
   */
  getAll: async (): Promise<Motorcycle[]> => {
    try {
      return await apiRequest<Motorcycle[]>('/products/models');
    } catch (error) {
      const message = error instanceof Error ? error.message.toLowerCase() : '';
      if (message.includes('404') || message.includes('not found')) {
        return [];
      }
      throw error;
    }
  },

  /**
   * Get motorcycle by ID
   */
  getById: async (id: number): Promise<Motorcycle> => {
    return apiRequest<Motorcycle>(`/products/models/${id}`);
  },

  /**
   * Create new motorcycle
   */
  create: async (data: MotorcycleFormData): Promise<Motorcycle> => {
    return apiRequest<Motorcycle>('/products/models', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  /**
   * Update motorcycle
   */
  update: async (id: number, data: Partial<MotorcycleFormData>): Promise<Motorcycle> => {
    return apiRequest<Motorcycle>(`/products/models/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  },

  /**
   * Delete motorcycle
   */
  delete: async (id: number): Promise<void> => {
    return apiRequest<void>(`/products/models/${id}`, {
      method: 'DELETE',
    });
  },

  // Motorcycle Categories

  /**
   * Get all brands
   */
  getBrands: async (): Promise<MotorcycleBrand[]> => {
    return apiRequest<MotorcycleBrand[]>('/products/brands');
  },

  /**
   * Get all types
   */
  getTypes: async (): Promise<MotorcycleType[]> => {
    return apiRequest<MotorcycleType[]>('/products/categories');
  },

  /**
   * Get all grades
   */
  getGrades: async () => {
    return apiRequest('/products/groups');
  },

  /**
   * Get all colors
   */
  getColors: async (): Promise<MotorcycleColer[]> => {
    return apiRequest<MotorcycleColer[]>('/products/colors');
  },

  /**
   * Get all models
   */
  getModels: async (): Promise<MotorcycleModel[]> => {
    try {
      return await apiRequest<MotorcycleModel[]>('/products/models');
    } catch (error) {
      const message = error instanceof Error ? error.message.toLowerCase() : '';
      if (message.includes('404') || message.includes('not found')) {
        return [];
      }
      throw error;
    }
  },

  /**
   * Create brand
   */
  createBrand: async (data: { brand_name: string }): Promise<MotorcycleBrand> => {
    return apiRequest<MotorcycleBrand>('/products/brands', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  /**
   * Update brand
   */
  updateBrand: async (id: number, data: { brand_name: string }): Promise<MotorcycleBrand> => {
    return apiRequest<MotorcycleBrand>(`/products/brands/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  },

  /**
   * Delete brand
   */
  deleteBrand: async (id: number): Promise<void> => {
    return apiRequest<void>(`/products/brands/${id}`, {
      method: 'DELETE',
    });
  },

  /**
   * Create type
   */
  createType: async (data: { type_name: string }): Promise<MotorcycleType> => {
    return apiRequest<MotorcycleType>('/products/categories', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  /**
   * Update type
   */
  updateType: async (id: number, data: { type_name: string }): Promise<MotorcycleType> => {
    return apiRequest<MotorcycleType>(`/products/categories/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  },

  /**
   * Delete type
   */
  deleteType: async (id: number): Promise<void> => {
    return apiRequest<void>(`/products/categories/${id}`, {
      method: 'DELETE',
    });
  },

  /**
   * Create model
   */
  createModel: async (data: { model_name: string; brand_id: number }): Promise<MotorcycleModel> => {
    return apiRequest<MotorcycleModel>('/products/models', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  /**
   * Update model
   */
  updateModel: async (id: number, data: { model_name: string }): Promise<MotorcycleModel> => {
    return apiRequest<MotorcycleModel>(`/products/models/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  },

  /**
   * Delete model
   */
  deleteModel: async (id: number): Promise<void> => {
    return apiRequest<void>(`/products/models/${id}`, {
      method: 'DELETE',
    });
  },
};

export default motorcyclesAPI;

