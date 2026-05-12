import api, { USE_MOCK_DATA, mockDelay, type ApiResponse } from '../../services/stockApiBase';
import type { RecallHistoryItem } from '../types';
import { MOCK_RECALL_HISTORY } from '@/mocks/stockData';

/**
 * 🛠️ STOCK RECALL API SERVICE
 * จัดการการดึงข้อมูลและบันทึกรายการเรียกเก็บรถเข้า HQ
 */
export const stockRecallApi = {
  /**
   * ดึงประวัติการเรียกเก็บรถทั้งหมด
   */
  getAll: async (): Promise<RecallHistoryItem[]> => {
    if (USE_MOCK_DATA) {
      await mockDelay(600);
      return MOCK_RECALL_HISTORY as unknown as RecallHistoryItem[];
    }

    const res = await api.get<ApiResponse<RecallHistoryItem[]>>('/stock/recalls');
    return res.data?.data || [];
  },

  /**
   * บันทึกรายการเรียกเก็บรถใหม่
   */
  create: async (data: Omit<RecallHistoryItem, 'id'>): Promise<RecallHistoryItem> => {
    if (USE_MOCK_DATA) {
      await mockDelay(800);
      return { ...data, id: Date.now() } as RecallHistoryItem;
    }

    const res = await api.post<ApiResponse<RecallHistoryItem>>('/stock/recalls', data);
    if (!res.data?.data) throw new Error('บันทึกข้อมูลไม่สำเร็จ');
    return res.data.data;
  },

  /**
   * อัปเดตข้อมูลรายการเรียกเก็บรถ
   */
  update: async (id: number | string, data: Partial<RecallHistoryItem>): Promise<RecallHistoryItem> => {
    if (USE_MOCK_DATA) {
      await mockDelay(600);
      return { ...data, id } as RecallHistoryItem;
    }

    const res = await api.put<ApiResponse<RecallHistoryItem>>(`/stock/recalls/${id}`, data);
    if (!res.data?.data) throw new Error('อัปเดตข้อมูลไม่สำเร็จ');
    return res.data.data;
  },

  /**
   * ลบรายการเรียกเก็บรถ
   */
  delete: async (id: number | string): Promise<void> => {
    if (USE_MOCK_DATA) {
      await mockDelay(500);
      return;
    }

    await api.delete(`/stock/recalls/${id}`);
  }
};

export default stockRecallApi;
