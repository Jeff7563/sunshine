import api, { USE_MOCK_DATA, mockDelay, type ApiResponse } from '../../services/stockApiBase';
import type { StockTransferItem, TransferStatus } from '../types';
import { STOCK_TRANSFER_MOCK_DATA } from '../mocks/transfer.mocks';

/**
 * Mapping Layer: แปลงข้อมูลจาก Backend ให้เป็นรูปแบบที่ Frontend ต้องการ
 */
const mapFromBackend = (item: any): StockTransferItem => ({
  id: item.id || item.TransferId,
  transfer_no: item.transfer_no || item.TransferNo,
  transfer_date: item.transfer_date || item.TransferDate,
  transfer_type: item.transfer_type || item.TransferType,
  from_branch_id: item.from_branch_id,
  from_branch_name: item.from_branch_name,
  to_branch_id: item.to_branch_id,
  to_branch_name: item.to_branch_name,
  from_warehouse_id: item.from_warehouse_id,
  from_warehouse_name: item.from_warehouse_name,
  to_warehouse_id: item.to_warehouse_id,
  to_warehouse_name: item.to_warehouse_name,
  status: item.status,
  transfer_staff_id: item.transfer_staff_id || item.TransferStaffId,
  created_by: item.created_by,
  created_date: item.created_date || item.CreatedDate,
  vehicles: Array.isArray(item.vehicles) ? item.vehicles : [],
});

/**
 * 🏍️ STOCK TRANSFER API SERVICE
 * จัดการการโอนย้ายมอเตอร์ไซค์ทั้งหมด พร้อมระบบ Hybrid Mocking
 */
export const stockTransferApi = {
  /**
   * ดึงรายการโอนย้ายทั้งหมด
   */
  getAll: async (status?: TransferStatus): Promise<StockTransferItem[]> => {
    if (USE_MOCK_DATA) {
      await mockDelay();
      if (status) {
        return STOCK_TRANSFER_MOCK_DATA.filter(i => i.status === status);
      }
      return STOCK_TRANSFER_MOCK_DATA;
    }

    const response = await api.get<ApiResponse<any[]>>('/stock/transfers', {
      params: { status }
    });
    const rows = response.data?.data || [];
    return rows.map(mapFromBackend);
  },

  /**
   * ดึงรายการที่รอการอนุมัติ (Pending Approvals)
   */
  getPendingApprovals: async (): Promise<StockTransferItem[]> => {
    if (USE_MOCK_DATA) {
      await mockDelay();
      return STOCK_TRANSFER_MOCK_DATA.filter(i => i.status === 'pending');
    }

    const response = await api.get<ApiResponse<any[]>>('/stock/transfers/pending-approvals');
    const rows = response.data?.data || [];
    return rows.map(mapFromBackend);
  },

  /**
   * สร้างใบโอนย้ายใหม่
   */
  create: async (data: Partial<StockTransferItem>): Promise<StockTransferItem> => {
    if (USE_MOCK_DATA) {
      await mockDelay();
      const newItem: StockTransferItem = {
        ...data as StockTransferItem,
        id: Math.floor(Math.random() * 1000),
        transfer_no: `TRF-${new Date().getFullYear()}-NEW`
      };
      return newItem;
    }

    const response = await api.post<ApiResponse<any>>('/stock/transfers', data);
    const row = response.data?.data;
    if (!row) throw new Error('ไม่สามารถสร้างใบโอนย้ายได้');
    return mapFromBackend(row);
  },

  /**
   * อัปเดตข้อมูลใบโอนย้าย
   */
  update: async (id: number, data: Partial<StockTransferItem>): Promise<StockTransferItem> => {
    if (USE_MOCK_DATA) {
      await mockDelay();
      return { ...data, id } as StockTransferItem;
    }

    const response = await api.put<ApiResponse<any>>(`/stock/transfers/${id}`, data);
    const row = response.data?.data;
    if (!row) throw new Error('ไม่สามารถอัปเดตข้อมูลได้');
    return mapFromBackend(row);
  },

  /**
   * ยืนยันการอนุมัติใบโอนย้าย
   */
  approve: async (id: number, approvalData: { approved_by: string, vehicles: any[] }): Promise<any> => {
    if (USE_MOCK_DATA) {
      await mockDelay();
      return { success: true };
    }

    const response = await api.post(`/stock/transfers/${id}/approve`, approvalData);
    return response.data;
  },

  /**
   * ยืนยันการรับรถมอเตอร์ไซค์ (Receiving)
   */
  receive: async (id: number, receivingData: { receiver_staff_id: string, receive_date: string }): Promise<any> => {
    if (USE_MOCK_DATA) {
      await mockDelay();
      return { success: true };
    }

    const response = await api.post(`/stock/transfers/${id}/receive`, receivingData);
    return response.data;
  },

  /**
   * ยกเลิกใบโอนย้าย
   */
  delete: async (id: number): Promise<void> => {
    if (USE_MOCK_DATA) {
      await mockDelay();
      return;
    }

    await api.delete(`/stock/transfers/${id}`);
  },
};

export default stockTransferApi;
