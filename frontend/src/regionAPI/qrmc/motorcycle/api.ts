// RegionAPI: API layer
// File: qrmc/motorcycle/api.ts
// Purpose: Call /api/qrmc/motorcycles endpoints and return typed data.

import { requestJson } from '../../shared';
import { unwrapRow, unwrapRows, type ApiResponse } from '../../og/shared';
import { uploadCsv } from '../shared';
import type {
  ApproveStatus,
  Motorcycle,
  MotorcycleListParams,
  PaginatedMotorcycles,
} from './types';

const buildQuery = (params: MotorcycleListParams): string => {
  const q = new URLSearchParams();
  q.set('page', String(params.page));
  q.set('limit', String(params.limit ?? 50));
  if (params.search) q.set('search', params.search);
  if (params.sortBy) q.set('sort_by', params.sortBy);
  if (params.sortDir) q.set('sort_dir', params.sortDir);
  if (params.duplicatesOnly) q.set('duplicates', '1');
  if (params.status_motorcycle_approve) q.set('status_motorcycle_approve', params.status_motorcycle_approve);
  if (params.brand) q.set('brand', params.brand);
  if (params.grade) q.set('grade', params.grade);
  if (params.model) q.set('model', params.model);
  if (params.color) q.set('color', params.color);
  return q.toString();
};

export const motorcycleAPI = {
  listPaged: async (params: MotorcycleListParams): Promise<PaginatedMotorcycles> => {
    const res = await requestJson<ApiResponse<PaginatedMotorcycles> | PaginatedMotorcycles>(
      `/api/qrmc/motorcycles?${buildQuery(params)}`,
      { method: 'GET' },
      'ไม่สามารถดึงข้อมูลรถจักรยานยนต์ได้'
    );
    const data = unwrapRow(res);
    return (
      data ?? { data: [], total: 0, page: params.page, limit: params.limit ?? 50, total_pages: 0 }
    );
  },

  listAll: async (): Promise<Motorcycle[]> => {
    const res = await requestJson<ApiResponse<Motorcycle[]> | Motorcycle[]>(
      '/api/qrmc/motorcycles/all',
      { method: 'GET' },
      'ไม่สามารถดึงข้อมูลรถจักรยานยนต์ได้'
    );
    return unwrapRows(res);
  },

  getApproveStatuses: async (): Promise<ApproveStatus[]> => {
    const res = await requestJson<ApiResponse<ApproveStatus[]> | ApproveStatus[]>(
      '/api/qrmc/motorcycles/approve-statuses',
      { method: 'GET' },
      'ไม่สามารถดึงสถานะการอนุมัติได้'
    );
    return unwrapRows(res);
  },

  getById: async (id: number): Promise<Motorcycle | undefined> => {
    const res = await requestJson<ApiResponse<Motorcycle> | Motorcycle>(
      `/api/qrmc/motorcycles/${id}`,
      { method: 'GET' },
      'ไม่พบข้อมูลรถจักรยานยนต์'
    );
    return unwrapRow(res);
  },

  // หน้า public ที่ลูกค้าสแกน QR (ไม่ต้อง login)
  getByIdPublic: async (id: number): Promise<Motorcycle | undefined> => {
    const res = await requestJson<ApiResponse<Motorcycle> | Motorcycle>(
      `/api/qrmc/public/motorcycles/${id}`,
      { method: 'GET' },
      'ไม่พบข้อมูลรถจักรยานยนต์'
    );
    return unwrapRow(res);
  },

  update: async (id: number, data: Partial<Motorcycle>): Promise<Motorcycle | undefined> => {
    const res = await requestJson<ApiResponse<Motorcycle> | Motorcycle>(
      `/api/qrmc/motorcycles/${id}`,
      { method: 'PUT', body: JSON.stringify(data) },
      'ไม่สามารถแก้ไขข้อมูลรถได้'
    );
    return unwrapRow(res);
  },

  updateStatus: async (id: number, status: string): Promise<Motorcycle | undefined> => {
    const res = await requestJson<ApiResponse<Motorcycle> | Motorcycle>(
      `/api/qrmc/motorcycles/${id}/status`,
      { method: 'PUT', body: JSON.stringify({ status_motorcycle_approve: status }) },
      'ไม่สามารถอัปเดตสถานะได้'
    );
    return unwrapRow(res);
  },

  remove: async (id: number): Promise<void> => {
    await requestJson<void>(
      `/api/qrmc/motorcycles/${id}`,
      { method: 'DELETE' },
      'ไม่สามารถลบข้อมูลรถได้'
    );
  },

  importCSV: async (file: File): Promise<{ message: string; count: number; duplicates?: unknown[] }> => {
    const res = await uploadCsv<{ message: string; count: number; duplicates?: unknown[] }>(
      '/api/qrmc/motorcycles/import',
      file,
      'นำเข้าข้อมูลรถไม่สำเร็จ'
    );
    return res ?? { message: '', count: 0 };
  },
};
