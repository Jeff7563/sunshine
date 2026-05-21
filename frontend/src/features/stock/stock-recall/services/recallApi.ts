import api, { USE_UI_DATA, uiDelay, type ApiResponse } from '../../services/stockApiBase';
import type { RecallHistoryItem } from '../types';

const INITIAL_UI_DATA: RecallHistoryItem[] = [];

// ?? Persistence Helper: ???????????? Recall ?? localStorage
const STORAGE_KEY = 'sunshine_stock_recalls_persistent_v1';

const getPersistentMockData = (): RecallHistoryItem[] => {
  if (typeof window === 'undefined') return INITIAL_UI_DATA as unknown as RecallHistoryItem[];
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved) return JSON.parse(saved);
  // ??????????? ???????????????????? Initial
  localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_UI_DATA));
  return INITIAL_UI_DATA as unknown as RecallHistoryItem[];
};

const savePersistentMockData = (data: RecallHistoryItem[]) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
};

/**
 * ??? STOCK RECALL API SERVICE
 * ???????????????????????????????????????????????? HQ
 */
export const stockRecallApi = {
  /**
   * ???????????????????????????????
   */
  getAll: async (): Promise<RecallHistoryItem[]> => {
    if (USE_UI_DATA) {
      await uiDelay(600);
      return getPersistentMockData();
    }

    const res = await api.get<ApiResponse<RecallHistoryItem[]>>('/stock/recalls');
    return res.data?.data || [];
  },

  /**
   * ???????????????????????????
   */
  create: async (data: Omit<RecallHistoryItem, 'id'>): Promise<RecallHistoryItem> => {
    if (USE_UI_DATA) {
      await uiDelay(800);
      const uiData = getPersistentMockData();
      const newItem: RecallHistoryItem = { 
        ...data as RecallHistoryItem, 
        id: Date.now() 
      };
      
      const updatedData = [newItem, ...uiData];
      savePersistentMockData(updatedData);
      return newItem;
    }

    const res = await api.post<ApiResponse<RecallHistoryItem>>('/stock/recalls', data);
    if (!res.data?.data) throw new Error('?????????????????????');
    return res.data.data;
  },

  /**
   * ?????????????????????????????
   */
  update: async (id: number | string, data: Partial<RecallHistoryItem>): Promise<RecallHistoryItem> => {
    if (USE_UI_DATA) {
      await uiDelay(600);
      const uiData = getPersistentMockData();
      const index = uiData.findIndex(i => i.id === id);
      if (index === -1) throw new Error('?????????????????');

      const updatedItem = { ...uiData[index], ...data } as RecallHistoryItem;
      uiData[index] = updatedItem;
      savePersistentMockData(uiData);
      return updatedItem;
    }

    const res = await api.put<ApiResponse<RecallHistoryItem>>(`/stock/recalls/${id}`, data);
    if (!res.data?.data) throw new Error('?????????????????????');
    return res.data.data;
  },

  /**
   * ???????????????????
   */
  delete: async (id: number | string): Promise<void> => {
    if (USE_UI_DATA) {
      await uiDelay(500);
      const uiData = getPersistentMockData();
      const updatedData = uiData.filter(i => i.id !== id);
      savePersistentMockData(updatedData);
      return;
    }

    await api.delete(`/stock/recalls/${id}`);
  },

  /**
   * ?????????????????? (System-Wide Stock Factory Reset)
   * ?? ???????? Transaction ??????????????????? (Master, Receive, Transfer, Cost, Repair, Recall)
   */
  clearAll: async (): Promise<void> => {
    if (USE_UI_DATA) {
      await uiDelay(1000);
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
