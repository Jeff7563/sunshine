import { useState, useCallback, useEffect } from 'react';
import { Alert } from '@/utils/sweetalert';
import { useAuth } from '@/features/auth/hooks/useAuth';
import type { RecallHistoryItem } from '../types';
import { stockRecallApi } from '../services/recallApi';
import { createAuditEntry } from '../../../utils/auditLogger';

/**
 * ๐ฃ USE STOCK RECALL HOOK
 * Hook เธชเธณเธซเธฃเธฑเธเธเธฑเธ”เธเธฒเธฃเธเนเธญเธกเธนเธฅเธเธฒเธฃเน€เธฃเธตเธขเธเน€เธเนเธเธฃเธ–เน€เธเนเธฒ HQ (Recall)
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
      Alert.success('เธชเธฃเนเธฒเธเธฃเธฒเธขเธเธฒเธฃเน€เธฃเธตเธขเธเธเธทเธเธชเธณเน€เธฃเนเธ');
      return newItem;
    } catch (err) {
      setError('เนเธกเนเธชเธฒเธกเธฒเธฃเธ–เธเธฑเธเธ—เธถเธเนเธ”เน');
      Alert.error('เธเนเธญเธเธดเธ”เธเธฅเธฒเธ”', 'เนเธกเนเธชเธฒเธกเธฒเธฃเธ–เธเธฑเธเธ—เธถเธเธฃเธฒเธขเธเธฒเธฃเน€เธฃเธตเธขเธเธเธทเธเนเธ”เน');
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
      Alert.success('เนเธเนเนเธเธเนเธญเธกเธนเธฅเธชเธณเน€เธฃเนเธ');
    } catch (err) {
      Alert.error('เนเธกเนเธชเธฒเธกเธฒเธฃเธ–เนเธเนเนเธเนเธ”เน');
    } finally {
      setLoading(false);
    }
  }, [setItems]);

  const deleteItem = useCallback(async (id: number) => {
    setLoading(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 500));
      setItems(prev => prev.filter(item => item.id !== id));
      Alert.success('เธฅเธเธฃเธฒเธขเธเธฒเธฃเธชเธณเน€เธฃเนเธ');
    } catch (err) {
      Alert.error('เนเธกเนเธชเธฒเธกเธฒเธฃเธ–เธฅเธเนเธ”เน');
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
      Alert.success('เธขเธเน€เธฅเธดเธเธฃเธฒเธขเธเธฒเธฃเน€เธฃเธตเธขเธเธเธทเธเน€เธฃเธตเธขเธเธฃเนเธญเธข');
    } catch (err) {
      Alert.error('เนเธกเนเธชเธฒเธกเธฒเธฃเธ–เธขเธเน€เธฅเธดเธเนเธ”เน');
    } finally {
      setLoading(false);
    }
  }, [setItems]);

  const clearHistory = useCallback(async () => {
    setLoading(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 1000));
      setItems([]);
      Alert.success('เธฅเนเธฒเธเธเธฃเธฐเธงเธฑเธ•เธดเน€เธฃเธตเธขเธเธฃเนเธญเธข');
    } catch (err) {
      Alert.error('เนเธกเนเธชเธฒเธกเธฒเธฃเธ–เธฅเนเธฒเธเธเนเธญเธกเธนเธฅเนเธ”เน');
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
