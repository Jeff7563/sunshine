import api from '@/services/api';
import type { StockRepairItem, RepairStatus } from '../types';

/**
 * 🏍️ STOCK REPAIR API SERVICE
 * จัดการข้อมูลงานซ่อมมอเตอร์ไซค์ผ่าน Axios Instance กลาง
 */
export const stockRepairApi = {
  /**
   * ดึงรายการงานซ่อมทั้งหมด (รองรับการ Filter ตามสถานะ)
   */
  getAll: async (status?: RepairStatus) => {
    const response = await api.get<StockRepairItem[]>('/stock/repairs', {
      params: { status }
    });
    return response.data;
  },

  /**
   * สร้างใบแจ้งซ่อมใหม่
   */
  create: async (data: Partial<StockRepairItem>) => {
    const response = await api.post<StockRepairItem>('/stock/repairs', data);
    return response.data;
  },

  /**
   * อัปเดตข้อมูลงานซ่อม
   */
  update: async (id: number, data: Partial<StockRepairItem>) => {
    const response = await api.put<StockRepairItem>(`/stock/repairs/${id}`, data);
    return response.data;
  },

  /**
   * ลบรายการงานซ่อม
   */
  delete: async (id: number) => {
    const response = await api.delete(`/stock/repairs/${id}`);
    return response.data;
  },

  /**
   * เปลี่ยนสถานะงานซ่อม (เช่น ปิดงาน, กำลังซ่อม)
   */
  updateStatus: async (id: number, status: RepairStatus) => {
    const response = await api.patch<StockRepairItem>(`/stock/repairs/${id}/status`, { status });
    return response.data;
  }
};
