<<<<<<< HEAD:frontend/src/features/stock/stock-recall/hooks/useStockRecall.ts
import { useState, useCallback } from 'react';
import { useLocalStorage } from '@/hooks/useLocalStorage';
import type { RecallHistoryItem, RecallVehicle } from '../types';

import { MOCK_RECALL_HISTORY } from '@/mocks/stockData';

const RECALL_STORAGE_KEY = 'sunshine_stock_recalls_v4';
=======
import { useState, useCallback, useEffect } from 'react';
import { Alert } from '@/utils/sweetalert';
import { useAuth } from '@/features/auth/hooks/useAuth';
import type { RecallHistoryItem } from '../types';
import { stockRecallApi } from '../services/recallApi';
import { createAuditEntry } from '../../../utils/auditLogger';
>>>>>>> 44f17c4e4a49ce39adba1ae11a3165b483a92c4b:frontend/src/features/stock/tf/stock-recall/hooks/useStockRecall.ts

/**
 * 🎣 USE STOCK RECALL HOOK
 * Hook สำหรับจัดการข้อมูลการเรียกเก็บรถเข้า HQ (Recall)
 */
export const useStockRecall = () => {
  const [items, setItems] = useLocalStorage<RecallHistoryItem[]>(RECALL_STORAGE_KEY, MOCK_RECALL_HISTORY);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const clearError = useCallback(() => setError(null), []);

  const addItem = useCallback(async (item: Omit<RecallHistoryItem, 'id'>) => {
    setLoading(true);
    setError(null);
    try {
      await new Promise(resolve => setTimeout(resolve, 800));
      const newItem = { ...item, id: Date.now() };
      setItems(prev => [newItem, ...prev]);
      Alert.success('สร้างรายการเรียกคืนสำเร็จ');
      return newItem;
    } catch (err) {
      setError('ไม่สามารถบันทึกได้');
      Alert.error('ข้อผิดพลาด', 'ไม่สามารถบันทึกรายการเรียกคืนได้');
      throw err;
    } finally {
      setLoading(false);
    }
  }, [setItems]);

  const updateItem = useCallback(async (id: number, data: Partial<RecallHistoryItem>) => {
    setLoading(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 600));
      setItems(prev => prev.map(item => item.id === id ? { ...item, ...data } : item));
      Alert.success('แก้ไขข้อมูลสำเร็จ');
    } catch (err) {
      Alert.error('ไม่สามารถแก้ไขได้');
    } finally {
      setLoading(false);
    }
  }, [setItems]);

  const deleteItem = useCallback(async (id: number) => {
    setLoading(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 500));
      setItems(prev => prev.filter(item => item.id !== id));
      Alert.success('ลบรายการสำเร็จ');
    } catch (err) {
      Alert.error('ไม่สามารถลบได้');
    } finally {
      setLoading(false);
    }
  }, [setItems]);

  const requestCancel = useCallback(async (recallNo: string, reason: string, cancelledBy: string) => {
    setLoading(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 700));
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
      Alert.success('ยกเลิกรายการเรียกคืนเรียบร้อย');
    } catch (err) {
      Alert.error('ไม่สามารถยกเลิกได้');
    } finally {
      setLoading(false);
    }
  }, [setItems]);

  const clearHistory = useCallback(async () => {
    setLoading(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 1000));
      setItems([]);
      Alert.success('ล้างประวัติเรียบร้อย');
    } catch (err) {
      Alert.error('ไม่สามารถล้างข้อมูลได้');
    } finally {
      setLoading(false);
    }
  }, [setItems]);

  return {
    items,
    loading,
    error,
    clearError,
    addItem,
    updateItem,
    deleteItem,
    requestCancel,
    clearHistory
  };
};
