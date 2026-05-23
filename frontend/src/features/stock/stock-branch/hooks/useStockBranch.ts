import { useState, useCallback, useEffect } from 'react';
import type { BranchItem, BranchFormData } from '../types';
import { branchApi } from '../services/branchApi';

const MOCK_BRANCHES: BranchItem[] = [
  {
    id: 1,
    branch_id: 1,
    branch_code: 'BR-001',
    branch_name: 'สาขาเมืองเชียงใหม่',
    address: '123 ถนนเชียงใหม่ เมืองเชียงใหม่',
    is_active: true,
  },
  {
    id: 2,
    branch_id: 2,
    branch_code: 'BR-002',
    branch_name: 'สาขาเมืองกรุงเทพฯ',
    address: '456 ถนนพระราม 4 เขตปทุมวัน',
    is_active: true,
  },
  {
    id: 3,
    branch_id: 3,
    branch_code: 'BR-003',
    branch_name: 'สาขาเมืองขอนแก่น',
    address: '789 ถนนข้าวสาร เมืองขอนแก่น',
    is_active: true,
  },
];

export const useStockBranch = () => {
  const [items, setItems] = useState<BranchItem[]>(MOCK_BRANCHES);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchItems = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await branchApi.getAll();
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

  const addItem = useCallback(async (data: BranchFormData): Promise<boolean> => {
    setError(null);
    try {
      await branchApi.create(data);
      await fetchItems();
      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'ไม่สามารถเพิ่มข้อมูลได้');
      return false;
    }
  }, [fetchItems]);

  const updateItem = useCallback(async (id: number, data: BranchFormData): Promise<boolean> => {
    setError(null);
    try {
      await branchApi.update(id, data);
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
      await branchApi.delete(id);
      await fetchItems();
      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'ไม่สามารถลบข้อมูลได้');
      return false;
    }
  }, [fetchItems]);

  return { items, loading, error, addItem, updateItem, deleteItem, refetch: fetchItems };
};
