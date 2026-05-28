import { useState, useCallback, useEffect } from 'react';
import { stockRepairApi } from '../services/repairApi';
import { useAuth } from '@/features/auth/hooks/useAuth';
import type { StockRepairItem, StockRepairFormData, RepairLineFormData, RepairStatus, AuthAccount } from '../types';

/**
 * 🎣 USE STOCK REPAIR HOOK
 * จัดการข้อมูลงานซ่อมมอเตอร์ไซค์
 */
export const useStockRepair = () => {
  const auth = useAuth();
  const account = auth?.account as AuthAccount;
  
  // 📑 Pagination State
  const [pagination, setPagination] = useState({
    data: [] as StockRepairItem[],
    total: 0,
    totalPages: 0,
    currentPage: 1,
    pageSize: 10
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastStatus, setLastStatus] = useState<RepairStatus | undefined>(undefined);
  const [allItems, setAllItems] = useState<StockRepairItem[]>([]);

  /**
   * 📡 Fetch Items (Simulated Server-side Pagination)
   */
  const fetchItems = useCallback(async (status?: RepairStatus, page = 1, limit = 10) => {
    setLoading(true);
    setError(null);
    setLastStatus(status);
    try {
      // Simulate Network Delay
      await new Promise(resolve => setTimeout(resolve, 600));

      let allData = await stockRepairApi.getAll();
      setAllItems(allData);
      
      // Apply status filter if provided
      if (status) {
        allData = allData.filter((item: StockRepairItem) => item.current_status === status);
      }
      
      // ✂️ Simulate Server-side Slicing
      const startIndex = (page - 1) * limit;
      const endIndex = startIndex + limit;
      const paginatedData = allData.slice(startIndex, endIndex);

      setPagination({
        data: paginatedData,
        total: allData.length,
        totalPages: Math.ceil(allData.length / limit),
        currentPage: page,
        pageSize: limit
      });
    } catch (err: any) {
      console.error('[useStockRepair] Fetch Error:', err);
      setError('ไม่สามารถดึงข้อมูลได้ กรุณาลองใหม่อีกครั้ง');
    } finally {
      setLoading(false);
    }
  }, []);

  const clearError = useCallback(() => setError(null), []);

  useEffect(() => {
    fetchItems();
  }, [fetchItems]);

  const addItem = useCallback(async (data: StockRepairFormData, lines: RepairLineFormData[]) => {
    try {
      const vatRate = data.vat_rate || 7;
      const repair_items = lines.map((l, idx) => {
        const subtotal = l.quantity * l.unit_cost;
        const item_vat = subtotal * (vatRate / 100);
        return { id: Date.now() + idx, ...l, item_vat, total_inc_vat: subtotal + item_vat };
      });

      const payload = {
        ...data,
        current_status: data.current_status || 'pending',
        repair_items,
        created_by: account?.acc_user || 'system',
        created_date: new Date().toISOString()
      };

      const newItem = await stockRepairApi.create(payload);
      
      // Refresh current page
      await fetchItems(lastStatus, pagination.currentPage, pagination.pageSize);
      return newItem;
    } catch (err: any) {
      setError(err.message || 'Failed to create repair');
      throw err;
    }
  }, [account, fetchItems, pagination.currentPage, pagination.pageSize, lastStatus]);

  const updateItem = useCallback(async (id: number, data: StockRepairFormData, lines: RepairLineFormData[]) => {
    try {
      const vatRate = data.vat_rate || 7;
      const repair_items = lines.map((l, idx) => {
        const subtotal = l.quantity * l.unit_cost;
        const item_vat = subtotal * (vatRate / 100);
        return { id: Date.now() + idx, ...l, item_vat, total_inc_vat: subtotal + item_vat };
      });

      const payload = { ...data, repair_items };
      const updated = await stockRepairApi.update(id, payload);
      
      // Refresh current page
      await fetchItems(lastStatus, pagination.currentPage, pagination.pageSize);
      return updated;
    } catch (err: any) {
      setError(err.message || 'Failed to update repair');
      throw err;
    }
  }, [fetchItems, pagination.currentPage, pagination.pageSize, lastStatus]);

  const requestCancel = useCallback(async (id: number, reason: string) => {
    try {
      const payload = { 
        current_status: 'cancelled' as RepairStatus, 
        cancel_reason: reason,
        cancelled_by: account?.acc_user || 'system',
        cancelled_date: new Date().toISOString()
      };

      await stockRepairApi.update(id, payload);
      await fetchItems(lastStatus, pagination.currentPage, pagination.pageSize);
    } catch (err: any) {
      setError(err.message || 'Failed to cancel repair');
      throw err;
    }
  }, [account, fetchItems, pagination.currentPage, pagination.pageSize, lastStatus]);

  const deleteItem = useCallback(async (id: number) => {
    try {
      await stockRepairApi.delete(id);
      await fetchItems(lastStatus, pagination.currentPage, pagination.pageSize);
    } catch (err: any) {
      setError(err.message || 'Failed to delete repair');
      throw err;
    }
  }, [fetchItems, pagination.currentPage, pagination.pageSize, lastStatus]);

  return { 
    items: pagination.data,
    allItems,
    pagination,
    loading, 
    error,
    clearError,
    fetchItems,
    addItem, 
    updateItem, 
    deleteItem, 
    requestCancel 
  };
};
