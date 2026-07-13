import { useState, useCallback } from 'react';
import { Alert } from '@/utils/alerts/sweetalert';
import { useAuth } from '@/regionAPI/auth/useAuth';
import type { StockCostItem, StockCostFormData, CostVehicleFormData } from './types';
import { stStockCostAPI } from './api';
import { useStStockVehicle } from '../st_stock_vehicle/queries';

export const useStStockCost = () => {
  const auth = useAuth();
  const account = auth ? auth.account : null;

  const [items, setItems] = useState<StockCostItem[]>([]);
  const [pagination, setPagination] = useState({
    total: 0,
    totalPages: 0,
    currentPage: 1,
    pageSize: 10,
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { updateCost } = useStStockVehicle();

  const fetchItems = useCallback(async (status?: string, page = 1, limit = 10) => {
    setLoading(true);
    setError(null);
    try {
      const allData = await stStockCostAPI.getAll();

      let filtered = [...allData];
      if (status && status !== 'all') {
        filtered = filtered.filter(i => i.status === status);
      }

      const startIndex = (page - 1) * limit;
      const paginatedData = filtered.slice(startIndex, startIndex + limit);

      setItems(paginatedData);
      setPagination({
        total: filtered.length,
        totalPages: Math.ceil(filtered.length / limit),
        currentPage: page,
        pageSize: limit,
      });
    } catch (err: any) {
      setError(err.message || 'ไม่สามารถโหลดข้อมูลได้');
      Alert.error('เกิดข้อผิดพลาด', 'ไม่สามารถโหลดข้อมูลต้นทุนได้');
    } finally {
      setLoading(false);
    }
  }, []);

  const clearError = useCallback(() => setError(null), []);

  const addItem = useCallback(async (data: StockCostFormData, vehicleList: CostVehicleFormData[]) => {
    setLoading(true);
    try {
      const payload = { ...data, vehicles: vehicleList };
      const newItem = await stStockCostAPI.create(payload);

      newItem.vehicles.forEach(v => {
        const itemVat = Math.round(v.cost_price * (data.vat_rate / 100) * 100) / 100;
        updateCost(v.chassis_no, {
          cost_price: v.cost_price,
          vat_amount: itemVat,
          total_cost: v.cost_price + itemVat,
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

  const updateItem = useCallback(async (id: number, data: StockCostFormData, vehicleList: CostVehicleFormData[]) => {
    setLoading(true);
    try {
      const payload = { ...data, vehicles: vehicleList };
      const updated = await stStockCostAPI.update(id, payload);

      updated.vehicles.forEach(v => {
        const itemVat = Math.round(v.cost_price * (data.vat_rate / 100) * 100) / 100;
        updateCost(v.chassis_no, {
          cost_price: v.cost_price,
          vat_amount: itemVat,
          total_cost: v.cost_price + itemVat,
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

  const requestCancel = useCallback(async (id: number, reason: string) => {
    setLoading(true);
    try {
      const all = await stStockCostAPI.getAll();
      const current = all.find(i => i.id === id);
      if (!current) throw new Error('ไม่พบข้อมูลต้นทุน');

      const payload = {
        ...current,
        status: 'cancelled',
        cancel_reason: reason,
        cancelled_by: account?.acc_user || 'system',
        cancelled_date: new Date().toISOString(),
      };

      await stStockCostAPI.update(id, payload as any);
      await fetchItems(undefined, pagination.currentPage, pagination.pageSize);
      Alert.success('ยกเลิกเอกสารต้นทุนเรียบร้อย');
    } catch (err: any) {
      Alert.error('ไม่สามารถยกเลิกได้', err.message);
    } finally {
      setLoading(false);
    }
  }, [account, fetchItems, pagination.currentPage, pagination.pageSize]);

  const deleteItem = useCallback(async (id: number) => {
    try {
      await stStockCostAPI.delete(id);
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
    requestCancel,
  };
};

/** @deprecated Use useStStockCost */
export const useStockCost = useStStockCost;
