import api from '@/services/api';
import type { StockTransferItem, TransferStatus } from '../types';

/**
 * 🏍️ STOCK TRANSFER API SERVICE
 * จัดการการโอนย้ายมอเตอร์ไซค์ทั้งหมดผ่าน Axios Instance กลาง
 */
export const stockTransferApi = {
  /**
   * ดึงรายการโอนย้ายทั้งหมด (รองรับการ Filter ตามสถานะ)
   */
  getAll: async (status?: TransferStatus) => {
    const response = await api.get<StockTransferItem[]>('/stock/transfers', {
      params: { status }
    });
    return response.data;
  },

  /**
   * ดึงรายการที่รอการอนุมัติ (Pending Approvals)
   */
  getPendingApprovals: async () => {
    const response = await api.get<StockTransferItem[]>('/stock/transfers/pending-approvals');
    return response.data;
  },

  /**
   * สร้างใบโอนย้ายใหม่ (ทั้งโอนข้ามสาขา และ โอนภายในคลัง)
   */
  create: async (data: Partial<StockTransferItem>) => {
    const response = await api.post<StockTransferItem>('/stock/transfers', data);
    return response.data;
  },

  /**
   * อัปเดตข้อมูลใบโอนย้าย
   */
  update: async (id: number, data: Partial<StockTransferItem>) => {
    const response = await api.put<StockTransferItem>(`/stock/transfers/${id}`, data);
    return response.data;
  },

  /**
   * ยืนยันการอนุมัติใบโอนย้าย
   */
  approve: async (id: number, approvalData: { approved_by: string, vehicles: any[] }) => {
    const response = await api.post(`/stock/transfers/${id}/approve`, approvalData);
    return response.data;
  },

  /**
   * ยืนยันการรับรถมอเตอร์ไซค์ (Receiving)
   */
  receive: async (id: number, receivingData: { receiver_staff_id: string, receive_date: string }) => {
    const response = await api.post(`/stock/transfers/${id}/receive`, receivingData);
    return response.data;
  },

  /**
   * ยกเลิกใบโอนย้าย
   */
  delete: async (id: number) => {
    const response = await api.delete(`/stock/transfers/${id}`);
    return response.data;
  },
};
