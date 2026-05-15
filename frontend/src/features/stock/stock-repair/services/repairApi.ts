import api, { USE_MOCK_DATA, mockDelay } from '../../services/stockApiBase';
import type { StockRepairItem, RepairStatus } from '../types';
import { STOCK_REPAIR_MOCK_DATA } from '../mocks/repair.mocks';

const STORAGE_KEY = 'STOCK_REPAIR_V4';

// Helper to get items from local storage
const getStoredItems = (): StockRepairItem[] => {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (stored) {
    try {
      return JSON.parse(stored);
    } catch (e) {
      return STOCK_REPAIR_MOCK_DATA;
    }
  }
  return STOCK_REPAIR_MOCK_DATA; // 🏷️ ถ้าไม่มีในเครื่อง ให้เอาข้อมูลตั้งต้นมาโชว์ครับนาย
};

// Helper to save items to local storage
const saveItems = (items: StockRepairItem[]) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
};

/**
 * 🛠️ STOCK REPAIR API SERVICE
 * จัดการข้อมูลงานซ่อมมอเตอร์ไซค์ผ่าน LocalStorage (Mock) หรือ API จริง
 */
export const stockRepairApi = {
  /**
   * ดึงรายการงานซ่อมทั้งหมด
   */
  getAll: async (status?: RepairStatus): Promise<StockRepairItem[]> => {
    if (USE_MOCK_DATA) {
      await mockDelay();
      const items = getStoredItems();
      if (status) {
        return items.filter(i => i.current_status === status);
      }
      return items;
    }

    const response = await api.get<StockRepairItem[]>('/stock/repairs', {
      params: { status }
    });
    return response.data;
  },

  /**
   * สร้างใบแจ้งซ่อมใหม่
   */
  create: async (data: Partial<StockRepairItem>): Promise<StockRepairItem> => {
    if (USE_MOCK_DATA) {
      await mockDelay();
      const items = getStoredItems();
      const newItem = {
        ...data,
        id: Date.now(),
      } as StockRepairItem;
      
      saveItems([newItem, ...items]);
      return newItem;
    }

    const response = await api.post<StockRepairItem>('/stock/repairs', data);
    return response.data;
  },

  /**
   * อัปเดตข้อมูลงานซ่อม
   */
  update: async (id: number, data: Partial<StockRepairItem>): Promise<StockRepairItem> => {
    if (USE_MOCK_DATA) {
      await mockDelay();
      const items = getStoredItems();
      const index = items.findIndex(i => i.id === id);
      if (index === -1) throw new Error('ไม่พบข้อมูลงานซ่อม');

      const updatedItem = { ...items[index], ...data } as StockRepairItem;
      const newItems = [...items];
      newItems[index] = updatedItem;
      
      saveItems(newItems);
      return updatedItem;
    }

    const response = await api.put<StockRepairItem>(`/stock/repairs/${id}`, data);
    return response.data;
  },

  /**
   * ลบรายการงานซ่อม
   */
  delete: async (id: number): Promise<void> => {
    if (USE_MOCK_DATA) {
      await mockDelay();
      const items = getStoredItems();
      const newItems = items.filter(i => i.id !== id);
      saveItems(newItems);
      return;
    }

    await api.delete(`/stock/repairs/${id}`);
  },

  /**
   * เปลี่ยนสถานะงานซ่อม
   */
  updateStatus: async (id: number, status: RepairStatus): Promise<StockRepairItem> => {
    return stockRepairApi.update(id, { current_status: status });
  }
};
