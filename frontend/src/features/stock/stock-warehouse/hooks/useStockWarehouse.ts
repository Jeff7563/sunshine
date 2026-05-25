import { useState, useCallback, useEffect } from 'react';
import { MOCK_WAREHOUSES } from '@/mocks/stockData';
import type { WarehouseItem, WarehouseFormData } from '../types';
import { warehouseApi } from '../services/warehouseApi';

export const useStockWarehouse = () => {
  // เริ่มต้นด้วยข้อมูลจากคลังกลาง (Fallback)
  const [items, setItems] = useState<WarehouseItem[]>(MOCK_WAREHOUSES as any);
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
