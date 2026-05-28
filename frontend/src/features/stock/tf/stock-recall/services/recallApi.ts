import api, { type ApiResponse } from '../../../services/stockApiBase';
import type { RecallHistoryItem } from '../types';

/**
 * 📦 STOCK RECALL API SERVICE
 * จัดการการส่งคืนของกลับสำนักงานใหญ่ (HQ)
 */
export const stockRecallApi = {
  /**
   * ดึงรายการเรียกคืนทั้งหมด
   */
  getAll: async (): Promise<RecallHistoryItem[]> => {
    const res = await api.get<ApiResponse<RecallHistoryItem[]>>('/stock/recalls');
    return res.data?.data || [];
  },

  /**
   * สร้างใบเรียกคืนสินค้าใหม่
   */
  create: async (data: Omit<RecallHistoryItem, 'id'>): Promise<RecallHistoryItem> => {
    const res = await api.post<ApiResponse<RecallHistoryItem>>('/stock/recalls', data);
    if (!res.data?.data) throw new Error('บันทึกข้อมูลการเรียกคืนไม่สำเร็จ');
    return res.data.data;
  },

  /**
   * อัปเดตข้อมูลใบเรียกคืน
   */
  update: async (id: number | string, data: Partial<RecallHistoryItem>): Promise<RecallHistoryItem> => {
    const res = await api.put<ApiResponse<RecallHistoryItem>>(`/stock/recalls/${id}`, data);
    if (!res.data?.data) throw new Error('บันทึกข้อมูลการเรียกคืนไม่สำเร็จ');
    return res.data.data;
  },

  /**
   * ลบใบเรียกคืนสินค้า
   */
  delete: async (id: number | string): Promise<void> => {
    await api.delete(`/stock/recalls/${id}`);
  },

  /**
   * ล้างประวัติสต็อกระบบทั้งหมด (HQ Clear All)
   */
  clearAll: async (): Promise<void> => {
    await api.post('/stock/clear-all-transactions');
  }
};

export default stockRecallApi;
