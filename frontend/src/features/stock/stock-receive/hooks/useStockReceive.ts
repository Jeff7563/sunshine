import { useState, useCallback } from 'react';
import { useLocalStorage } from '../../../../hooks/useLocalStorage';
import { useAuth } from '@/features/auth/hooks/useAuth';
import type { StockReceiveItem, StockReceiveFormData, ReceiveVehicleFormData, ReceiveVehicleItem } from '../types';

let nextVehicleId = 10;

import { MOCK_RECEIVE_ITEMS } from '@/mocks/stockData';
import { useVehicleMaster } from '../../hooks/useVehicleMaster';
import { Alert } from '@/utils/sweetalert';

export const useStockReceive = () => {
  const { account } = useAuth()!;
  const [storedItems, setStoredItems] = useLocalStorage<StockReceiveItem[]>('stock-receives-v4', MOCK_RECEIVE_ITEMS as StockReceiveItem[]);
  
  // 📑 Pagination State
  const [pagination, setPagination] = useState({
    data: [] as StockReceiveItem[],
    total: 0,
    totalPages: 0,
    currentPage: 1,
    pageSize: 10
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { upsertVehicle } = useVehicleMaster();

  /**
   * 📡 Fetch Items (Simulated Server-side Pagination & Filtering)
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

  const addItem = useCallback(async (data: StockReceiveFormData, vehicleList: ReceiveVehicleFormData[]) => {
    setLoading(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 800));
      const now = new Date().toISOString();
      const vehicles: ReceiveVehicleItem[] = vehicleList.map((v) => ({
        ...v,
        id: nextVehicleId++,
        created_by: account?.acc_user || 'system',
        created_date: now,
      }));

      // 🔗 Sync with Master Vehicle
      vehicles.forEach(v => {
        upsertVehicle({
          chassis_no: v.chassis_no,
          engine_no: v.engine_no,
          brand_name: v.brand,
          model_name: v.model_desc,
          sub_model: v.sub_model,
          color_name: v.color,
          engine_size: v.engine_size,
          manufacture_year: v.manufacture_year,
          license_plate: v.license_plate,
          branch_id: data.branch_id,
          stock_status: data.status === 'received' ? 'พร้อมขาย' : 'In Stock',
          receive_id: data.receive_id,
          receive_date: data.receive_date,
          sale_price_vat: v.sale_price_vat,
        });
      });
      const newItem: StockReceiveItem = {
        ...data,
        id: Math.max(...storedItems.map((i) => i.id), 0) + 1,
        branch_name: (data as any).branch_name || 'สาขาสำนักงานใหญ่',
        warehouse_name: (data as any).warehouse_name || 'คลังสินค้าหลัก',
        created_by: account?.acc_user || 'system',
        created_date: now,
        vehicles,
      };

      setStoredItems((prev) => [...prev, newItem]);
      Alert.success('บันทึกการรับรถสำเร็จ');
      return newItem;
    } catch (err) {
      Alert.error('ไม่สามารถบันทึกได้');
      throw err;
    } finally {
      setLoading(false);
    }
  }, [storedItems, setStoredItems, account, upsertVehicle]);

  const updateItem = useCallback(async (id: number, data: StockReceiveFormData, vehicleList: ReceiveVehicleFormData[]) => {
    setLoading(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 800));
      setStoredItems((prev) =>
        prev.map((item) =>
          item.id === id ? { 
            ...item, 
            ...data, 
            branch_name: (data as any).branch_name || item.branch_name,
            warehouse_name: (data as any).warehouse_name || item.warehouse_name,
            vehicles: vehicleList.map(v => ({ ...v, id: nextVehicleId++, created_by: item.created_by, created_date: item.created_date })) as ReceiveVehicleItem[]
          } : item
        )
      );
      Alert.success('แก้ไขข้อมูลสำเร็จ');
    } catch (err) {
      Alert.error('ไม่สามารถอัปเดตได้');
      throw err;
    } finally {
      setLoading(false);
    }
  }, [setStoredItems]);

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
      Alert.success('ยกเลิกเอกสารเรียบร้อย');
    } catch (err) {
      Alert.error('ไม่สามารถยกเลิกได้');
    } finally {
      setLoading(false);
    }
  }, [setStoredItems, account]);

  const updateInvoices = useCallback((receiveId: string, vehiclesWithInvoices: any[]) => {
    setStoredItems((prev) => prev.map((item) => {
      if (item.receive_id !== receiveId) return item;
      const updatedVehicles = item.vehicles.map((v) => {
        const update = vehiclesWithInvoices.find((uv) => uv.id === v.id);
        if (!update) return v;
        return { ...v, ...update, invoice_updated_by: account?.acc_user || 'system', invoice_updated_date: new Date().toISOString() };
      });
      return { ...item, vehicles: updatedVehicles };
    }));
  }, [setStoredItems, account]);

  const deleteItem = useCallback((id: number) => {
    setStoredItems((prev) => prev.filter((item) => item.id !== id));
    Alert.success('ลบรายการสำเร็จ');
  }, [setStoredItems]);

  return { 
    items: pagination.data, 
    allItems: storedItems,
    pagination, 
    loading, 
    error, 
    clearError, 
    fetchItems, 
    addItem, 
    updateItem, 
    updateInvoices, 
    deleteItem, 
    requestCancel 
  };
};
