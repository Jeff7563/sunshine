import { useState, useCallback, useEffect } from 'react';
import type { BranchItem, BranchFormData } from '../types';
import { branchApi } from '../services/branchApi';

interface BranchApiResponse {
  branch_id: number;
  branch_code: string;
  branch_name: string;
  address: string;
  is_active: boolean;
}

export const useStockBranch = () => {
  const [items, setItems] = useState<BranchItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchItems = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await branchApi.getAll();
      const mapped: BranchItem[] = (Array.isArray(data) ? data : []).map(
        (item: BranchApiResponse) => ({
          id: item.branch_id,
          branch_id: item.branch_id,
          branch_code: item.branch_code ?? '',
          branch_name: item.branch_name ?? '',
          address: item.address ?? '',
          is_active: item.is_active ?? true,
        })
      );
      setItems(mapped);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'ไม่สามารถโหลดข้อมูลสาขาได้');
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
