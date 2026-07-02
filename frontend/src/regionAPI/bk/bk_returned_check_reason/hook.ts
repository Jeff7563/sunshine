import { useEffect, useState } from 'react';
import { bkReturnedCheckReasonAPI } from './api';
import type { BkReturnedCheckReason, BkReturnedCheckReasonFormData } from './types';

export const useBkReturnedCheckReason = () => {
  const [data, setData] = useState<BkReturnedCheckReason[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchItems = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await bkReturnedCheckReasonAPI.getAll();
      setData(result);
      return result;
    } catch (err) {
      console.error('Error fetching data:', err);
      setError('ไม่สามารถดึงข้อมูลเหตุผลเช็คคืนได้');
      return [];
    } finally {
      setLoading(false);
    }
  };

  const createItem = async (payload: BkReturnedCheckReasonFormData) => {
    setError(null);
    try {
      const result = await bkReturnedCheckReasonAPI.create(payload);
      await fetchItems();
      return result;
    } catch (err) {
      console.error('Error creating item:', err);
      setError('ไม่สามารถเพิ่มข้อมูลได้');
      throw err;
    }
  };

  const updateItem = async (id: number, payload: BkReturnedCheckReasonFormData) => {
    setError(null);
    try {
      await bkReturnedCheckReasonAPI.update(id, payload);
      await fetchItems();
    } catch (err) {
      console.error('Error updating item:', err);
      setError('ไม่สามารถแก้ไขข้อมูลได้');
      throw err;
    }
  };

  const deleteItem = async (id: number) => {
    setError(null);
    try {
      await bkReturnedCheckReasonAPI.delete(id);
      await fetchItems();
    } catch (err) {
      console.error('Error deleting item:', err);
      setError('ไม่สามารถลบข้อมูลได้');
      throw err;
    }
  };

  useEffect(() => {
    void fetchItems();
  }, []);

  return {
    data,
    loading,
    error,
    refetch: fetchItems,
    createItem,
    updateItem,
    deleteItem,
  };
};

export { useBkReturnedCheckReason as useSetupReturnedCheckReason };
