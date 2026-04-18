import { useState, useCallback, useEffect } from 'react';
import type { WarehouseItem, WarehouseFormData } from '../types';
import { warehouseApi } from '../services/warehouseApi';

interface WarehouseApiResponse {
  warehouse_id: number;
  warehouse_code: string;
  warehouse_name: string;
  branch_id: number;
  branch?: {
    branch_id: number;
    branch_name: string;
  };
  location: string;
  is_active: boolean;
}

const mockWarehouses: WarehouseItem[] = [
  { id: 1, warehouse_id: 1, warehouse_code: 'SNC01', warehouse_name: 'คลังกลางสำนักงานใหญ่', branch_id: 1, branch_name: 'สาขา 1 (สำนักงานใหญ่)', location: 'อาคาร A ชั้น 1', is_active: true },
  { id: 2, warehouse_id: 2, warehouse_code: 'SNC02', warehouse_name: 'คลังสาขา 2', branch_id: 2, branch_name: 'สาขา 2', location: 'อาคาร B ชั้น 1', is_active: true },
  { id: 3, warehouse_id: 3, warehouse_code: 'SNC03', warehouse_name: 'คลังสาขา 3', branch_id: 3, branch_name: 'สาขา 3', location: 'อาคาร C ชั้น 1', is_active: true },
];

export const useStockWarehouse = () => {
  const [items, setItems] = useState<WarehouseItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchItems = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await warehouseApi.getAll();
      const mapped: WarehouseItem[] = (Array.isArray(data) ? data : []).map(
        (item: WarehouseApiResponse) => ({
          id: item.warehouse_id,
          warehouse_id: item.warehouse_id,
          warehouse_code: item.warehouse_code ?? '',
          warehouse_name: item.warehouse_name ?? '',
          branch_id: item.branch_id,
          branch_name: item.branch?.branch_name ?? '',
          location: item.location ?? '',
          is_active: item.is_active ?? true,
        })
      );
      setItems(mapped);
    } catch (err) {
      console.warn('Warehouse API unavailable, using mock data:', err);
      setItems(mockWarehouses);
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
