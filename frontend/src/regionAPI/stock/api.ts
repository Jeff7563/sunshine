/**
 * @deprecated This module is deprecated. Please use the new `st` module (e.g., `st_warehouses`, etc.) instead.
 */
import { requestJson } from '../shared';

interface ApiResponse<T> {
  status?: string;
  data?: T;
  message?: string | null;
}

const unwrapData = <T>(res: ApiResponse<T> | T): T => {
  return ((res as ApiResponse<T>)?.data ?? res) as T;
};

export const stockBranchRegionAPI = {
  list: async <T = Record<string, unknown>>(): Promise<T[]> => {
    const res = await requestJson<ApiResponse<T[]> | T[]>(
      '/api/stock/branches',
      { method: 'GET' },
      'Failed to fetch branches'
    );
    return unwrapData(res) ?? [];
  },

  create: async <T = Record<string, unknown>>(payload: unknown): Promise<T> => {
    const res = await requestJson<ApiResponse<T> | T>(
      '/api/stock/branches',
      {
        method: 'POST',
        body: JSON.stringify(payload),
      },
      'Failed to create branch'
    );
    return unwrapData(res);
  },

  update: async <T = Record<string, unknown>>(id: number, payload: unknown): Promise<T> => {
    const res = await requestJson<ApiResponse<T> | T>(
      `/api/stock/branches/${id}`,
      {
        method: 'PUT',
        body: JSON.stringify(payload),
      },
      'Failed to update branch'
    );
    return unwrapData(res);
  },

  delete: async (id: number): Promise<void> => {
    await requestJson<unknown>(
      `/api/stock/branches/${id}`,
      { method: 'DELETE' },
      'Failed to delete branch'
    );
  },
};

export const parameterBranchRegionAPI = {
  list: async <T = Record<string, unknown>>(): Promise<T[]> => {
    const res = await requestJson<ApiResponse<T[]> | T[]>(
      '/api/parameters/branches',
      { method: 'GET' },
      'Failed to fetch parameter branches'
    );
    return unwrapData(res) ?? [];
  },

  create: async <T = Record<string, unknown>>(payload: unknown): Promise<T> => {
    const res = await requestJson<ApiResponse<T> | T>(
      '/api/parameters/branches',
      {
        method: 'POST',
        body: JSON.stringify(payload),
      },
      'Failed to create parameter branch'
    );
    return unwrapData(res);
  },

  update: async <T = Record<string, unknown>>(id: number, payload: unknown): Promise<T> => {
    const res = await requestJson<ApiResponse<T> | T>(
      `/api/parameters/branches/${id}`,
      {
        method: 'PUT',
        body: JSON.stringify(payload),
      },
      'Failed to update parameter branch'
    );
    return unwrapData(res);
  },

  delete: async (id: number): Promise<void> => {
    await requestJson<unknown>(
      `/api/parameters/branches/${id}`,
      { method: 'DELETE' },
      'Failed to delete parameter branch'
    );
  },
};

export const stockWarehouseRegionAPI = {
  list: async <T = Record<string, unknown>>(): Promise<T[]> => {
    const res = await requestJson<ApiResponse<T[]> | T[]>(
      '/api/stock/warehouses',
      { method: 'GET' },
      'Failed to fetch warehouses'
    );
    return unwrapData(res) ?? [];
  },

  create: async <T = Record<string, unknown>>(payload: unknown): Promise<T> => {
    const res = await requestJson<ApiResponse<T> | T>(
      '/api/stock/warehouses',
      {
        method: 'POST',
        body: JSON.stringify(payload),
      },
      'Failed to create warehouse'
    );
    return unwrapData(res);
  },

  update: async <T = Record<string, unknown>>(id: number, payload: unknown): Promise<T> => {
    const res = await requestJson<ApiResponse<T> | T>(
      `/api/stock/warehouses/${id}`,
      {
        method: 'PUT',
        body: JSON.stringify(payload),
      },
      'Failed to update warehouse'
    );
    return unwrapData(res);
  },

  delete: async (id: number): Promise<void> => {
    await requestJson<unknown>(
      `/api/stock/warehouses/${id}`,
      { method: 'DELETE' },
      'Failed to delete warehouse'
    );
  },
};
