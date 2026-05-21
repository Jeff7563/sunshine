import { useState, useCallback } from 'react';
import { useLocalStorage } from '../../../../hooks/useLocalStorage';
import { useAuth } from '@/features/auth/hooks/useAuth';
<<<<<<< HEAD:frontend/src/features/stock/stock-cost/hooks/useStockCost.ts
import type { StockCostItem, StockCostFormData, CostVehicleFormData, CostVehicleItem } from '../types';

let nextVehicleId = 100;

import { MOCK_COST_ITEMS } from '@/mocks/stockData';
import { useVehicleMaster } from '../../hooks/useVehicleMaster';
=======
import type { StockCostItem, StockCostFormData, CostVehicleFormData } from '../types';
import { stockCostApi } from '../services/costApi';
import { useVehicleMaster } from '../../../hooks/useVehicleMaster';
>>>>>>> 44f17c4e4a49ce39adba1ae11a3165b483a92c4b:frontend/src/features/stock/pd/stock-cost/hooks/useStockCost.ts

export const useStockCost = () => {
  const { account } = useAuth()!;
  const [storedItems, setStoredItems] = useLocalStorage<StockCostItem[]>('stock-costs-v2', MOCK_COST_ITEMS);
  
  // 📑 Pagination State
  const [pagination, setPagination] = useState({
    data: [] as StockCostItem[],
    total: 0,
    totalPages: 0,
    currentPage: 1,
    pageSize: 10
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { updateCost } = useVehicleMaster();

  /**
   * 📡 Fetch Items (Simulated Server-side Pagination)
   */
  const fetchItems = useCallback(async (status?: string, page = 1, limit = 10) => {
    setLoading(true);
    setError(null);
    try {
      await new Promise(resolve => setTimeout(resolve, 600));

      let filtered = [...storedItems];
      if (status && status !== 'all') {
        filtered = filtered.filter(i => i.status === status);
      }

      const startIndex = (page - 1) * limit;
      const paginatedData = filtered.slice(startIndex, startIndex + limit);

      setPagination({
        data: paginatedData,
        total: filtered.length,
        totalPages: Math.ceil(filtered.length / limit),
        currentPage: page,
        pageSize: limit
      });
    } catch (err) {
      setError('ไม่สามารถโหลดข้อมูลได้');
    } finally {
      setLoading(false);
    }
  }, [storedItems]);

  const clearError = useCallback(() => setError(null), []);

  const addItem = useCallback(async (data: StockCostFormData, vehicleList: CostVehicleFormData[]) => {
    setLoading(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 800));
      const vehicles: CostVehicleItem[] = vehicleList.map((v) => ({ ...v, id: Date.now() + nextVehicleId++ }));
      const amountBeforeTax = vehicles.reduce((s, v) => s + v.cost_price * v.quantity, 0);
      const vatAmount = Math.round(amountBeforeTax * (data.vat_rate / 100) * 100) / 100;

      vehicles.forEach(v => {
        const itemVat = Math.round(v.cost_price * (data.vat_rate / 100) * 100) / 100;
        updateCost(v.chassis_no, { cost_price: v.cost_price, vat_amount: itemVat, total_cost: v.cost_price + itemVat });
      });

      const newItem: StockCostItem = {
        ...data,
        id: Math.max(...storedItems.map((i) => i.id), 0) + 1,
        vehicles,
        amount_before_tax: amountBeforeTax,
        vat_amount: vatAmount,
        total_amount_inc_tax: amountBeforeTax + vatAmount,
        created_by: account?.acc_user || 'system',
        created_date: new Date().toISOString(),
      };
      setStoredItems((prev) => [...prev, newItem]);
      Alert.success('บันทึกต้นทุนเรียบร้อย');
      return newItem;
    } catch (err) {
      Alert.error('บันทึกต้นทุนไม่สำเร็จ');
      throw err;
    } finally {
      setLoading(false);
    }
  }, [storedItems, setStoredItems, updateCost, account]);

  const updateItem = useCallback(async (id: number, data: StockCostFormData, vehicleList: CostVehicleFormData[]) => {
    setLoading(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 700));
      setStoredItems((prev) => prev.map((item) => {
        if (item.id !== id) return item;
        const vehicles: CostVehicleItem[] = vehicleList.map((v, idx) => ({ ...v, id: item.vehicles[idx]?.id ?? (Date.now() + nextVehicleId++) }));
        const amountBeforeTax = vehicles.reduce((s, v) => s + v.cost_price * v.quantity, 0);
        const vatAmount = Math.round(amountBeforeTax * (data.vat_rate / 100) * 100) / 100;
        vehicles.forEach(v => {
          const itemVat = Math.round(v.cost_price * (data.vat_rate / 100) * 100) / 100;
          updateCost(v.chassis_no, { cost_price: v.cost_price, vat_amount: itemVat, total_cost: v.cost_price + itemVat });
        });
        return { ...item, ...data, vehicles, amount_before_tax: amountBeforeTax, vat_amount: vatAmount, total_amount_inc_tax: amountBeforeTax + vatAmount };
      }));
      Alert.success('แก้ไขข้อมูลสำเร็จ');
    } catch (err) {
      Alert.error('ไม่สามารถแก้ไขได้');
    } finally {
      setLoading(false);
    }
  }, [setStoredItems, updateCost]);

  const requestCancel = useCallback(async (id: number, reason: string) => {
    setLoading(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 600));
      setStoredItems((prev) => prev.map((item) => {
        if (item.id !== id) return item;
        return { 
          ...item, 
          status: 'cancelled', 
          cancel_reason: reason, 
          cancelled_by: account?.acc_user || 'system',
          cancelled_date: new Date().toISOString()
        };
      }));
      Alert.success('ยกเลิกเอกสารต้นทุนเรียบร้อย');
    } catch (err) {
      Alert.error('ไม่สามารถยกเลิกได้');
    } finally {
      setLoading(false);
    }
  }, [setStoredItems, account]);

  const deleteItem = useCallback((id: number) => {
    setStoredItems((prev) => prev.filter((item) => item.id !== id));
    Alert.success('ลบรายการต้นทุนสำเร็จ');
  }, [setStoredItems]);

  return { 
    items: pagination.data, 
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
