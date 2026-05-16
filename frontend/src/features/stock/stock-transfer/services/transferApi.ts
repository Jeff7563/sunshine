import api from '@/services/api';
import type { StockTransferItem, TransferStatus } from '../types';
import { 
  MOCK_TRANSFER_ITEMS as INITIAL_MOCK_DATA,
  MOCK_BRANCHES,
  MOCK_WAREHOUSES 
} from '@/mocks';

// 🧠 Persistence Helper: จัดการข้อมูล Mock ใน localStorage
const STORAGE_KEY = 'sunshine_stock_transfers_persistent_v1';

const getPersistentMockData = (): StockTransferItem[] => {
  if (typeof window === 'undefined') return INITIAL_MOCK_DATA;
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved) return JSON.parse(saved);
  // ถ้ายังไม่มี ให้ตั้งต้นด้วยข้อมูล Initial และเซฟลงเครื่องเลย
  localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_MOCK_DATA));
  return INITIAL_MOCK_DATA;
};

const savePersistentMockData = (data: StockTransferItem[]) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
};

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
  create: async (data: Partial<StockTransferItem>): Promise<StockTransferItem> => {
    if (USE_MOCK_DATA) {
      await mockDelay();
      const mockData = getPersistentMockData();
      
      // 🏷️ Look up names from Parameters mocks to ensure consistency
      const fromBranch = MOCK_BRANCHES.find(b => b.branch_id === data.from_branch_id);
      const toBranch = MOCK_BRANCHES.find(b => b.branch_id === data.to_branch_id);
      const fromWarehouse = MOCK_WAREHOUSES.find(w => w.id === data.from_warehouse_id);
      const toWarehouse = MOCK_WAREHOUSES.find(w => w.id === data.to_warehouse_id);

      const newItem: StockTransferItem = {
        ...data as StockTransferItem,
        id: Math.floor(Math.random() * 10000),
        transfer_no: `TRF-${new Date().getFullYear()}-${String(mockData.length + 1).padStart(4, '0')}`,
        from_branch_name: fromBranch?.branch_name || data.from_branch_name || 'ไม่ระบุ',
        to_branch_name: toBranch?.branch_name || data.to_branch_name || 'ไม่ระบุ',
        from_warehouse_name: fromWarehouse?.warehouse_name || data.from_warehouse_name || 'ไม่ระบุ',
        to_warehouse_name: toWarehouse?.warehouse_name || data.to_warehouse_name || 'ไม่ระบุ',
      };
      
      const updatedData = [newItem, ...mockData];
      savePersistentMockData(updatedData);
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
