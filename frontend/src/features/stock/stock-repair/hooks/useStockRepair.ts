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
  const [items, setItems] = useState<StockRepairItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  /**
   * ดึงข้อมูลงานซ่อมทั้งหมด
   */
  const fetchItems = useCallback(async (status?: RepairStatus) => {
    setLoading(true);
    try {
      const data = await stockRepairApi.getAll(status);
      setItems(data);
      setError(null);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to fetch repairs';
      setError(msg);
      // Fallback: ดึงจาก localStorage ถ้าช่วง Dev ยังไม่มี Backend
      const saved = localStorage.getItem('stock-repairs-v2');
      if (saved) setItems(JSON.parse(saved));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchItems();
  }, [fetchItems]);

  /**
   * บันทึกใบแจ้งซ่อมใหม่
   */
  const addItem = useCallback(async (data: StockRepairFormData, lines: RepairLineFormData[]) => {
    try {
      const vatRate = data.vat_rate || 7;
      const repair_items = lines.map((l, idx) => {
        const subtotal = l.quantity * l.unit_cost;
        const item_vat = subtotal * (vatRate / 100);
        return {
          id: Date.now() + idx,
          ...l,
          item_vat,
          total_inc_vat: subtotal + item_vat
        };
      });

      const payload = {
        ...data,
        current_status: data.current_status || 'pending',
        repair_items,
        created_by: account?.acc_user || 'system',
        created_date: new Date().toISOString()
      };

      let newItem;
      try {
        newItem = await stockRepairApi.create(payload);
      } catch (err) {
        // ⚠️ FALLBACK: ถ้า Backend ยังไม่มี Route นี้ (404) ให้จำลองการบันทึกสำเร็จลง LocalStorage
        const error = err as { message?: string; response?: { status?: number } };
        if (error.message?.includes('404') || error.response?.status === 404) {
          console.warn('Backend route not found (404). Falling back to LocalStorage simulation.');
          newItem = { ...payload, id: Date.now() };
        } else {
          throw err;
        }
      }

      setItems((prev) => {
        const next = [...prev, newItem];
        localStorage.setItem('stock-repairs-v2', JSON.stringify(next));
        return next;
      });
      return newItem;
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to create repair';
      setError(msg);
      throw err;
    }
  }, [account]);

  /**
   * อัปเดตข้อมูลใบแจ้งซ่อม
   */
  const updateItem = useCallback(async (id: number, data: StockRepairFormData, lines: RepairLineFormData[]) => {
    try {
      const vatRate = data.vat_rate || 7;
      const repair_items = lines.map((l, idx) => {
        const subtotal = l.quantity * l.unit_cost;
        const item_vat = subtotal * (vatRate / 100);
        return {
          id: Date.now() + idx,
          ...l,
          item_vat,
          total_inc_vat: subtotal + item_vat
        };
      });

      const payload = { ...data, repair_items };
      let updatedItem;
      
      try {
        updatedItem = await stockRepairApi.update(id, payload);
      } catch (err) {
        // ⚠️ FALLBACK: ถ้า Backend ยังไม่มี Route นี้ (404)
        const error = err as { message?: string; response?: { status?: number } };
        if (error.message?.includes('404') || error.response?.status === 404) {
          updatedItem = { ...payload, id } as StockRepairItem;
        } else {
          throw err;
        }
      }

      setItems((prev) => {
        const next = prev.map((item) => (item.id === id ? updatedItem : item));
        localStorage.setItem('stock-repairs-v2', JSON.stringify(next));
        return next;
      });
      return updatedItem;
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to update repair';
      setError(msg);
      throw err;
    }
  }, []);

  /**
   * ขอยกเลิกงานซ่อม
   */
  const requestCancel = useCallback(async (id: number, reason: string) => {
    try {
      const payload = { 
        current_status: 'cancelled' as RepairStatus, 
        cancel_reason: reason,
        cancelled_by: account?.acc_user || 'system',
        cancelled_date: new Date().toISOString()
      };

      let updated;
      try {
        updated = await stockRepairApi.update(id, payload);
      } catch (err) {
        // ⚠️ FALLBACK: 404
        const error = err as { message?: string; response?: { status?: number } };
        if (error.message?.includes('404') || error.response?.status === 404) {
          const original = items.find(i => i.id === id);
          updated = { ...original, ...payload } as StockRepairItem;
        } else {
          throw err;
        }
      }

      setItems((prev) => {
        const next = prev.map((item) => (item.id === id ? updated : item));
        localStorage.setItem('stock-repairs-v2', JSON.stringify(next));
        return next;
      });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to cancel repair';
      setError(msg);
      throw err;
    }
  }, [account, items]);

  /**
   * ลบรายการงานซ่อม
   */
  const deleteItem = useCallback(async (id: number) => {
    try {
      try {
        await stockRepairApi.delete(id);
      } catch (err) {
        // ⚠️ FALLBACK: 404
        const error = err as { message?: string; response?: { status?: number } };
        if (error.message?.includes('404') || error.response?.status === 404) {
          console.warn('Backend delete route not found (404). Performing local delete.');
        } else {
          throw err;
        }
      }

      setItems((prev) => {
        const next = prev.filter((item) => item.id !== id);
        localStorage.setItem('stock-repairs-v2', JSON.stringify(next));
        return next;
      });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to delete repair';
      setError(msg);
      throw err;
    }
  }, []);

  return { 
    items, 
    setItems, 
    loading, 
    error,
    fetchItems,
    addItem, 
    updateItem, 
    deleteItem, 
    requestCancel 
  };
};
