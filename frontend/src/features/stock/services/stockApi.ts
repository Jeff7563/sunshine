// Stock Feature API Service
import type {
  Branch,
  Warehouse,
  StockItem,
  BranchFormData,
  WarehouseFormData,
  StockItemFormData,
} from '../types';

const getBackendURL = (): string => {
  return (import.meta as any).env.VITE_BACKEND_URL || 'http://10.10.10.68:3008';
};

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

const apiRequest = async <T = any>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> => {
  const backendURL = getBackendURL();
  const url = `${backendURL}${endpoint}`;

  const response = await fetch(url, {
    ...options,
    headers: {
      ...getHeaders(),
      ...options.headers,
    },
  });

  if (response.status === 401) {
    localStorage.removeItem('token');
    localStorage.removeItem('currentUser');
    window.location.href = '/login';
    throw new Error('Unauthorized');
  }

  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: 'An error occurred' }));
    throw new Error(error.error || 'An error occurred');
  }

  return await response.json();
};

export const stockAPI = {
  // Branches
  getBranches: async (): Promise<Branch[]> => {
    return apiRequest<Branch[]>('/stock/branches');
  },

  getBranchById: async (id: number): Promise<Branch> => {
    return apiRequest<Branch>(`/stock/branches/${id}`);
  },

  createBranch: async (data: BranchFormData): Promise<Branch> => {
    return apiRequest<Branch>('/stock/branches', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  updateBranch: async (id: number, data: Partial<BranchFormData>): Promise<Branch> => {
    return apiRequest<Branch>(`/stock/branches/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  },

  deleteBranch: async (id: number): Promise<void> => {
    return apiRequest<void>(`/stock/branches/${id}`, {
      method: 'DELETE',
    });
  },

  // Warehouses
  getWarehouses: async (): Promise<Warehouse[]> => {
    return apiRequest<Warehouse[]>('/stock/warehouses');
  },

  getWarehouseById: async (id: number): Promise<Warehouse> => {
    return apiRequest<Warehouse>(`/stock/warehouses/${id}`);
  },

  createWarehouse: async (data: WarehouseFormData): Promise<Warehouse> => {
    return apiRequest<Warehouse>('/stock/warehouses', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  updateWarehouse: async (id: number, data: Partial<WarehouseFormData>): Promise<Warehouse> => {
    return apiRequest<Warehouse>(`/stock/warehouses/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  },

  deleteWarehouse: async (id: number): Promise<void> => {
    return apiRequest<void>(`/stock/warehouses/${id}`, {
      method: 'DELETE',
    });
  },

  // Stock Items
  getItems: async (): Promise<StockItem[]> => {
    return apiRequest<StockItem[]>('/stock/items');
  },

  getItemById: async (id: number): Promise<StockItem> => {
    return apiRequest<StockItem>(`/stock/items/${id}`);
  },

  createItem: async (data: StockItemFormData): Promise<StockItem> => {
    return apiRequest<StockItem>('/stock/items', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  updateItem: async (id: number, data: Partial<StockItemFormData>): Promise<StockItem> => {
    return apiRequest<StockItem>(`/stock/items/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  },

  deleteItem: async (id: number): Promise<void> => {
    return apiRequest<void>(`/stock/items/${id}`, {
      method: 'DELETE',
    });
  },
};

export default stockAPI;
