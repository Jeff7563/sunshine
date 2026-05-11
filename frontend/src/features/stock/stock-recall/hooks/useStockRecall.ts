import { useState, useCallback } from 'react';
import { useLocalStorage } from '@/hooks/useLocalStorage';
import type { RecallHistoryItem, RecallVehicle } from '../types';

const RECALL_STORAGE_KEY = 'sunshine_stock_recalls_v4';

const MOCK_HISTORY: RecallHistoryItem[] = [
  { id: 1, recall_no: 'RCL-240427-001', recall_date: '2024-04-27', from_branch_name: 'สาขาเชียงใหม่', created_by: 'ADMIN', total_vehicles: 5, status: 'completed' },
  { id: 2, recall_no: 'RCL-240426-045', recall_date: '2024-04-26', from_branch_name: 'สาขาขอนแก่น', created_by: 'JEFF', total_vehicles: 2, status: 'completed' },
  { id: 3, recall_no: 'RCL-240425-012', recall_date: '2024-04-25', from_branch_name: 'สาขากรุงเทพฯ', created_by: 'MOD', total_vehicles: 1, status: 'cancelled' },
];

/**
 * 🎣 USE STOCK RECALL HOOK
 * Hook สำหรับจัดการข้อมูลการเรียกเก็บรถเข้า HQ (Recall)
 */
export const useStockRecall = () => {
  const [items, setItems] = useLocalStorage<RecallHistoryItem[]>(RECALL_STORAGE_KEY, MOCK_HISTORY);
  const [loading, setLoading] = useState(false);

  const addItem = useCallback(async (item: Omit<RecallHistoryItem, 'id'>) => {
    setLoading(true);
    const newItem = { ...item, id: Date.now() };
    setItems(prev => [newItem, ...prev]);
    setLoading(false);
    return newItem;
  }, [setItems]);

  const updateItem = useCallback(async (id: number, data: Partial<RecallHistoryItem>) => {
    setLoading(true);
    setItems(prev => prev.map(item => item.id === id ? { ...item, ...data } : item));
    setLoading(false);
  }, [setItems]);

  const deleteItem = useCallback(async (id: number) => {
    setLoading(true);
    setItems(prev => prev.filter(item => item.id !== id));
    setLoading(false);
  }, [setItems]);

  const requestCancel = useCallback(async (recallNo: string, reason: string, cancelledBy: string) => {
    setLoading(true);
    setItems(prev => prev.map(item => 
      item.recall_no === recallNo 
        ? { 
            ...item, 
            status: 'cancelled' as const, 
            remark: reason, 
            cancelled_by: cancelledBy, 
            cancelled_date: new Date().toISOString() 
          } 
        : item
    ));
    setLoading(false);
  }, [setItems]);

  const clearHistory = useCallback(async () => {
    setLoading(true);
    setItems([]);
    setLoading(false);
  }, [setItems]);

  return {
    items,
    loading,
    addItem,
    updateItem,
    deleteItem,
    requestCancel,
    clearHistory
  };
};
