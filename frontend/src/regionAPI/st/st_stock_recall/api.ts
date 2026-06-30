import api, { type StStockApiResponse } from '../st_stock_shared/api';
import type { RecallHistoryItem } from './types';

export const stStockRecallAPI = {
  getAll: async (): Promise<RecallHistoryItem[]> => {
    const res = await api.get<StStockApiResponse<RecallHistoryItem[]>>('/stock/recalls');
    return res.data?.data || [];
  },

  create: async (data: Omit<RecallHistoryItem, 'id'>): Promise<RecallHistoryItem> => {
    const res = await api.post<StStockApiResponse<RecallHistoryItem>>('/stock/recalls', data);
    if (!res.data?.data) throw new Error('บันทึกข้อมูลการเรียกคืนไม่สำเร็จ');
    return res.data.data;
  },

  update: async (id: number | string, data: Partial<RecallHistoryItem>): Promise<RecallHistoryItem> => {
    const res = await api.put<StStockApiResponse<RecallHistoryItem>>(`/stock/recalls/${id}`, data);
    if (!res.data?.data) throw new Error('บันทึกข้อมูลการเรียกคืนไม่สำเร็จ');
    return res.data.data;
  },

  delete: async (id: number | string): Promise<void> => {
    await api.delete(`/stock/recalls/${id}`);
  },

  clearAll: async (): Promise<void> => {
    await api.post('/stock/clear-all-transactions');
  },
};
