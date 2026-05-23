import { useState, useCallback } from 'react';
import { Alert } from '@/utils/sweetalert';
import { useAuth } from '@/features/auth/hooks/useAuth';
import type { StockCostItem, StockCostFormData, CostVehicleFormData } from '../types';
import { stockCostApi } from '../services/costApi';
import { useVehicleMaster } from '../../../hooks/useVehicleMaster';

/**
 * 🎣 USE STOCK COST HOOK
 * จัดการข้อมูลต้นทุนรถมอเตอร์ไซค์ เชื่อมต่อกับ API Service
 */
export const useStockCost = () => {
  const auth = useAuth();
  const account = auth ? auth.account : null;
  
  // 📑 Main State
  const [items, setItems] = useState<StockCostItem[]>([]);
  const [pagination, setPagination] = useState({
    total: 0,
    totalPages: 0,
    currentPage: 1,
    pageSize: 10
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { updateCost } = useVehicleMaster();

  /**
   * 📡 Fetch Items จาก API
   */
  const fetchItems = useCallback(async (status?: string, page = 1, limit = 10) => {
    setLoading(true);
    setError(null);
    try {
      const allData = await stockCostApi.getAll();
      
      let filtered = [...allData];
      if (status && status !== 'all') {
        filtered = filtered.filter(i => i.status === status);
      }

      // ✂️ Simulate Pagination
      const startIndex = (page - 1) * limit;
      const paginatedData = filtered.slice(startIndex, startIndex + limit);

      setItems(paginatedData);
      setPagination({
        total: filtered.length,
        totalPages: Math.ceil(filtered.length / limit),
        currentPage: page,
        pageSize: limit
      });
    } catch (err: any) {
      setError(err.message || 'ไม่สามารถโหลดข้อมูลได้');
      Alert.error('เกิดข้อผิดพลาด', 'ไม่สามารถโหลดข้อมูลต้นทุนได้');
    } finally {
      setLoading(false);
    }
  }, []);

  const clearError = useCallback(() => setError(null), []);

  /**
   * ➕ บันทึกรายการต้นทุนใหม่
   */
  const addItem = useCallback(async (data: StockCostFormData, vehicleList: CostVehicleFormData[]) => {
    setLoading(true);
    try {
      const payload = {
        ...data,
        vehicles: vehicleList
      };

      const newItem = await stockCostApi.create(payload);

      // 🔗 Sync with Master Vehicle (Update Cost Data)
      newItem.vehicles.forEach(v => {
        const itemVat = Math.round(v.cost_price * (data.vat_rate / 100) * 100) / 100;
        updateCost(v.chassis_no, { 
          cost_price: v.cost_price, 
          vat_amount: itemVat, 
          total_cost: v.cost_price + itemVat 
        });
      });

      await fetchItems(undefined, pagination.currentPage, pagination.pageSize);
      Alert.success('บันทึกต้นทุนเรียบร้อย');
      return newItem;
    } catch (err: any) {
      Alert.error('ไม่สามารถบันทึกได้', err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [fetchItems, pagination.currentPage, pagination.pageSize, updateCost]);

  /**
   * 📝 อัปเดตข้อมูลต้นทุน
   */
  const updateItem = useCallback(async (id: number, data: StockCostFormData, vehicleList: CostVehicleFormData[]) => {
    setLoading(true);
    try {
      const payload = {
        ...data,
        vehicles: vehicleList
      };
      
      const updated = await stockCostApi.update(id, payload);
      
      // 🔗 Sync with Master Vehicle
      updated.vehicles.forEach(v => {
        const itemVat = Math.round(v.cost_price * (data.vat_rate / 100) * 100) / 100;
        updateCost(v.chassis_no, { 
          cost_price: v.cost_price, 
          vat_amount: itemVat, 
          total_cost: v.cost_price + itemVat 
        });
      });

      await fetchItems(undefined, pagination.currentPage, pagination.pageSize);
      Alert.success('แก้ไขข้อมูลสำเร็จ');
      return updated;
    } catch (err: any) {
      Alert.error('ไม่สามารถอัปเดตได้', err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [fetchItems, pagination.currentPage, pagination.pageSize, updateCost]);

  /**
   * 🚫 ยกเลิกรายการต้นทุน
   */
  const requestCancel = useCallback(async (id: number, reason: string) => {
    setLoading(true);
    try {
      // ดึงข้อมูลปัจจุบันมาก่อนเพื่อรักษาข้อมูลเดิมขณะส่ง Cancel
      const all = await stockCostApi.getAll();
      const current = all.find(i => i.id === id);
      if (!current) throw new Error('ไม่พบข้อมูลต้นทุน');

      const payload = {
        ...current,
        status: 'cancelled',
        cancel_reason: reason,
        cancelled_by: account?.acc_user || 'system',
        cancelled_date: new Date().toISOString()
      };

      await stockCostApi.update(id, payload as any);
      await fetchItems(undefined, pagination.currentPage, pagination.pageSize);
      Alert.success('ยกเลิกเอกสารต้นทุนเรียบร้อย');
    } catch (err: any) {
      Alert.error('ไม่สามารถยกเลิกได้', err.message);
    } finally {
      setLoading(false);
    }
  }, [account, fetchItems, pagination.currentPage, pagination.pageSize]);

  /**
   * 🗑️ ลบรายการต้นทุน
   */
  const deleteItem = useCallback(async (id: number) => {
    try {
      await stockCostApi.delete(id);
      await fetchItems(undefined, pagination.currentPage, pagination.pageSize);
      Alert.success('ลบรายการต้นทุนสำเร็จ');
    } catch (err: any) {
      Alert.error('ไม่สามารถลบได้', err.message);
    }
  }, [fetchItems, pagination.currentPage, pagination.pageSize]);

  return { 
    items, 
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
