import { useState, useCallback, useEffect } from 'react';
import type { WarehouseItem, WarehouseFormData } from '../types';
import { warehouseApi } from '../services/warehouseApi';

const MOCK_WAREHOUSES: WarehouseItem[] = [
  {
    id: 1,
    warehouse_id: 1,
    warehouse_code: 'WH-001',
    warehouse_name: 'คลังหลัก',
    branch_id: 1,
    branch_name: 'สาขาเมืองเชียงใหม่',
    location: 'ชั้น 1',
    is_active: true,
  },
  {
    id: 2,
    warehouse_id: 2,
    warehouse_code: 'WH-002',
    warehouse_name: 'คลังรอง',
    branch_id: 1,
    branch_name: 'สาขาเมืองเชียงใหม่',
    location: 'ชั้น 2',
    is_active: true,
  },
  {
    id: 3,
    warehouse_id: 3,
    warehouse_code: 'WH-003',
    warehouse_name: 'คลังสาขา 2',
    branch_id: 2,
    branch_name: 'สาขาเมืองกรุงเทพฯ',
    location: 'ชั้น 1',
    is_active: true,
  },
  {
    id: 4,
    warehouse_id: 4,
    warehouse_code: 'WH-004',
    warehouse_name: 'คลังสาขา 3',
    branch_id: 3,
    branch_name: 'สาขาเมืองขอนแก่น',
    location: 'ชั้น 1',
    is_active: true,
  },
];

export const useStockWarehouse = () => {
  const [items, setItems] = useState<WarehouseItem[]>(MOCK_WAREHOUSES);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchItems = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await warehouseApi.getAll();
      setItems(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'ไม่สามารถโหลดข้อมูลได้');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchItems();
  }, [fetchItems]);

  const addItem = useCallback(async (data: WarehouseFormData): Promise<boolean> => {
    setError(null);
    try {
      await warehouseApi.create(data);
      await fetchItems();
      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'ไม่สามารถเพิ่มข้อมูลได้');
      return false;
    }
  }, [fetchItems]);

  const updateItem = useCallback(async (id: number, data: WarehouseFormData): Promise<boolean> => {
    setError(null);
    try {
      await warehouseApi.update(id, data);
      await fetchItems();
      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'ไม่สามารถแก้ไขข้อมูลได้');
      return false;
    }
  }, [fetchItems]);

  const deleteItem = useCallback(async (id: number): Promise<boolean> => {
    setError(null);
    try {
      await warehouseApi.delete(id);
      await fetchItems();
      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'ไม่สามารถลบข้อมูลได้');
      return false;
    }
  }, [fetchItems]);

  return { items, loading, error, addItem, updateItem, deleteItem, refetch: fetchItems };
};
