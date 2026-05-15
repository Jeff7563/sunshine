import api, { USE_MOCK_DATA, mockDelay, type ApiResponse } from '../../services/stockApiBase';
import type { RecallHistoryItem } from '../types';
import { MOCK_RECALL_HISTORY as INITIAL_MOCK_DATA } from '@/mocks/stockData';

// 🧠 Persistence Helper: จัดการข้อมูล Recall ใน localStorage
const STORAGE_KEY = 'sunshine_stock_recalls_persistent_v1';

const getPersistentMockData = (): RecallHistoryItem[] => {
  if (typeof window === 'undefined') return INITIAL_MOCK_DATA as unknown as RecallHistoryItem[];
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved) return JSON.parse(saved);
  // ถ้ายังไม่มี ให้ตั้งต้นด้วยข้อมูล Initial
  localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_MOCK_DATA));
  return INITIAL_MOCK_DATA as unknown as RecallHistoryItem[];
};

const savePersistentMockData = (data: RecallHistoryItem[]) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
};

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
      return getPersistentMockData();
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
      const mockData = getPersistentMockData();
      const newItem: RecallHistoryItem = { 
        ...data as RecallHistoryItem, 
        id: Date.now() 
      };
      
      const updatedData = [newItem, ...mockData];
      savePersistentMockData(updatedData);
      return newItem;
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
      const mockData = getPersistentMockData();
      const index = mockData.findIndex(i => i.id === id);
      if (index === -1) throw new Error('ไม่พบข้อมูลรายการ');

      const updatedItem = { ...mockData[index], ...data } as RecallHistoryItem;
      mockData[index] = updatedItem;
      savePersistentMockData(mockData);
      return updatedItem;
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
      const mockData = getPersistentMockData();
      const updatedData = mockData.filter(i => i.id !== id);
      savePersistentMockData(updatedData);
      return;
    }

    await api.delete(`/stock/recalls/${id}`);
  },

  /**
   * ล้างประวัติทั้งหมด (System-Wide Stock Factory Reset)
   * ⚠️ ลบข้อมูล Transaction ของระบบสต็อกทั้งหมด (Master, Receive, Transfer, Cost, Repair, Recall)
   */
  clearAll: async (): Promise<void> => {
    if (USE_MOCK_DATA) {
      await mockDelay(1000);
      const stockKeys = [
        'sunshine_master_vehicles',
        'STOCK_RECEIVE_V4',
        'sunshine_stock_transfers_persistent_v1',
        'STOCK_COST_V4',
        'STOCK_REPAIR_V4',
        STORAGE_KEY // sunshine_stock_recalls_persistent_v1
      ];
      
      stockKeys.forEach(key => {
        localStorage.setItem(key, JSON.stringify([]));
      });
      return;
    }
    // API endpoint for clearing all stock history if exists
    await api.post('/stock/clear-all-transactions');
  }
};

export default stockRecallApi;
