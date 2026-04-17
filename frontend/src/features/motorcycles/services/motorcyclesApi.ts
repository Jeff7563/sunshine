// Motorcycles Feature API Service
import type {
  Motorcycle,
  MotorcycleModel,
  MotorcycleBrand,
  MotorcycleType,
  MotorcycleColer,
  MotorcycleFormData,
} from '../types';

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

// Helper function to get headers
const getHeaders = (): HeadersInit => {
  const token = localStorage.getItem('token');
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  return headers;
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
      localStorage.removeItem('token');
      localStorage.removeItem('currentUser');
      window.location.href = '/login';
      throw new Error('Unauthorized');
    }

    if (!response.ok) {
      const error = await response.json().catch(() => ({
        error: 'An error occurred',
      }));
      throw new Error(error.error || 'An error occurred');
    }

    return await response.json();
  } catch (error: any) {
    console.error('API Error:', error);
    throw error;
  }
};

export const motorcyclesAPI = {
  /**
   * Get all motorcycles
   */
  getAll: async (): Promise<Motorcycle[]> => {
    return apiRequest<Motorcycle[]>('/motorcycles');
  },

  /**
   * Get motorcycle by ID
   */
  getById: async (id: number): Promise<Motorcycle> => {
    return apiRequest<Motorcycle>(`/motorcycles/${id}`);
  },

  /**
   * Create new motorcycle
   */
  create: async (data: MotorcycleFormData): Promise<Motorcycle> => {
    return apiRequest<Motorcycle>('/motorcycles', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  /**
   * Update motorcycle
   */
  update: async (id: number, data: Partial<MotorcycleFormData>): Promise<Motorcycle> => {
    return apiRequest<Motorcycle>(`/motorcycles/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  },

  /**
   * Delete motorcycle
   */
  delete: async (id: number): Promise<void> => {
    return apiRequest<void>(`/motorcycles/${id}`, {
      method: 'DELETE',
    });
  },

  // Motorcycle Categories

  /**
   * Get all brands
   */
  getBrands: async (): Promise<MotorcycleBrand[]> => {
    return apiRequest<MotorcycleBrand[]>('/motorcycles/brands');
  },

  /**
   * Get all types
   */
  getTypes: async (): Promise<MotorcycleType[]> => {
    return apiRequest<MotorcycleType[]>('/motorcycles/types');
  },

  /**
   * Get all grades
   */
  getGrades: async () => {
    return apiRequest('/motorcycles/grades');
  },

  /**
   * Get all colors
   */
  getColors: async (): Promise<MotorcycleColer[]> => {
    return apiRequest<MotorcycleColer[]>('/motorcycles/colers');
  },

  /**
   * Get all models
   */
  getModels: async (): Promise<MotorcycleModel[]> => {
    return apiRequest<MotorcycleModel[]>('/motorcycles/models');
  },

  /**
   * Create brand
   */
  createBrand: async (data: { brand_name: string }): Promise<MotorcycleBrand> => {
    return apiRequest<MotorcycleBrand>('/motorcycles/brands', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  /**
   * Update brand
   */
  updateBrand: async (id: number, data: { brand_name: string }): Promise<MotorcycleBrand> => {
    return apiRequest<MotorcycleBrand>(`/motorcycles/brands/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  },

  /**
   * Delete brand
   */
  deleteBrand: async (id: number): Promise<void> => {
    return apiRequest<void>(`/motorcycles/brands/${id}`, {
      method: 'DELETE',
    });
  },

  /**
   * Create type
   */
  createType: async (data: { type_name: string }): Promise<MotorcycleType> => {
    return apiRequest<MotorcycleType>('/motorcycles/types', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  /**
   * Update type
   */
  updateType: async (id: number, data: { type_name: string }): Promise<MotorcycleType> => {
    return apiRequest<MotorcycleType>(`/motorcycles/types/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  },

  /**
   * Delete type
   */
  deleteType: async (id: number): Promise<void> => {
    return apiRequest<void>(`/motorcycles/types/${id}`, {
      method: 'DELETE',
    });
  },

  /**
   * Create model
   */
  createModel: async (data: { model_name: string; brand_id: number }): Promise<MotorcycleModel> => {
    return apiRequest<MotorcycleModel>('/motorcycles/models', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  /**
   * Update model
   */
  updateModel: async (id: number, data: { model_name: string }): Promise<MotorcycleModel> => {
    return apiRequest<MotorcycleModel>(`/motorcycles/models/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  },

  /**
   * Delete model
   */
  deleteModel: async (id: number): Promise<void> => {
    return apiRequest<void>(`/motorcycles/models/${id}`, {
      method: 'DELETE',
    });
  },
};

export default motorcyclesAPI;