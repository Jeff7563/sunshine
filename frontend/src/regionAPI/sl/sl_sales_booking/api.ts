// RegionAPI: API layer
// File: sales\sales_booking\api.ts
// Purpose: Call backend endpoints, map request/response payloads, and return typed data.

import { requestJson } from '../../shared';
import type {
  SalesBookingItem,
  SalesBookingListParams,
  CreateSalesBookingRequest,
  UpdateSalesBookingRequest,
} from './types';

interface ApiResponse<T> {
  data: T;
  message?: string;
}

const buildQueryString = (params?: SalesBookingListParams): string => {
  const query = new URLSearchParams();
  if (params?.search) query.set('search', params.search);
  if (params?.branch_id !== undefined) query.set('branch_id', String(params.branch_id));
  if (params?.status) query.set('status', params.status);
  if (params?.from_date) query.set('from_date', params.from_date);
  if (params?.to_date) query.set('to_date', params.to_date);
  return query.toString();
};

export const salesBookingAPI = {
  list: async (params?: SalesBookingListParams): Promise<SalesBookingItem[]> => {
    const qs = buildQueryString(params);
    const res = await requestJson<ApiResponse<SalesBookingItem[]> | SalesBookingItem[]>(
      `/api/sales/booking?${qs}`,
      { method: 'GET' },
      'Failed to fetch sales bookings',
    );
    return ((res as ApiResponse<SalesBookingItem[]>).data ?? res) as SalesBookingItem[];
  },

  getById: async (id: number): Promise<SalesBookingItem> => {
    const res = await requestJson<ApiResponse<SalesBookingItem>>(
      `/api/sales/booking/${id}`,
      { method: 'GET' },
      'Failed to fetch sales booking',
    );
    return (res as any).data ?? res;
  },

  create: async (data: CreateSalesBookingRequest): Promise<number> => {
    const res = await requestJson<ApiResponse<number>>(
      '/api/sales/booking',
      { method: 'POST', body: JSON.stringify(data) },
      'Failed to create sales booking',
    );
    return (res as any).data ?? res;
  },

  update: async (id: number, data: UpdateSalesBookingRequest): Promise<boolean> => {
    const res = await requestJson<ApiResponse<boolean>>(
      `/api/sales/booking/${id}`,
      { method: 'PUT', body: JSON.stringify(data) },
      'Failed to update sales booking',
    );
    return (res as any).data ?? res;
  },

  delete: async (id: number): Promise<boolean> => {
    const res = await requestJson<ApiResponse<boolean>>(
      `/api/sales/booking/${id}`,
      { method: 'DELETE' },
      'Failed to delete sales booking',
    );
    return (res as any).data ?? res;
  },

  getNextCode: async (branchCode: string): Promise<string> => {
    const res = await requestJson<ApiResponse<string> | string>(
      `/api/sales/booking/next-code?branch_code=${encodeURIComponent(branchCode)}`,
      { method: 'GET' },
      'Failed to fetch next booking code',
    );
    return ((res as ApiResponse<string>).data ?? res) as string;
  },
};
