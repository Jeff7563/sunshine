// RegionAPI: API layer
// File: qrmc/price/api.ts

import { requestJson } from '../../shared';
import { unwrapRow, unwrapRows, type ApiResponse } from '../../og/shared';
import { uploadCsv } from '../shared';
import type { MotorcyclePrice } from './types';

export const priceAPI = {
  listAll: async (): Promise<MotorcyclePrice[]> => {
    const res = await requestJson<ApiResponse<MotorcyclePrice[]> | MotorcyclePrice[]>(
      '/api/qrmc/prices',
      { method: 'GET' },
      'ไม่สามารถดึงข้อมูลราคาได้'
    );
    return unwrapRows(res);
  },

  getById: async (id: number): Promise<MotorcyclePrice | undefined> => {
    const res = await requestJson<ApiResponse<MotorcyclePrice> | MotorcyclePrice>(
      `/api/qrmc/prices/${id}`,
      { method: 'GET' },
      'ไม่พบข้อมูลราคา'
    );
    return unwrapRow(res);
  },

  update: async (id: number, data: Partial<MotorcyclePrice>): Promise<MotorcyclePrice | undefined> => {
    const res = await requestJson<ApiResponse<MotorcyclePrice> | MotorcyclePrice>(
      `/api/qrmc/prices/${id}`,
      { method: 'PUT', body: JSON.stringify(data) },
      'ไม่สามารถแก้ไขราคาได้'
    );
    return unwrapRow(res);
  },

  remove: async (id: number): Promise<void> => {
    await requestJson<void>(`/api/qrmc/prices/${id}`, { method: 'DELETE' }, 'ไม่สามารถลบราคาได้');
  },

  importCSV: async (file: File): Promise<{ message: string; count: number }> => {
    const res = await uploadCsv<{ message: string; count: number }>(
      '/api/qrmc/prices/import',
      file,
      'นำเข้าราคาไม่สำเร็จ'
    );
    return res ?? { message: '', count: 0 };
  },
};
