import { useEffect, useState } from 'react';
import { slRejectionReasonAPI } from './api';
import type { SlRejectionReasonRecord, SlRejectionReasonFormData } from './types';

export const useSlRejectionReason = () => {
  const [data, setData] = useState<SlRejectionReasonRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchItems = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await slRejectionReasonAPI.getAll();
      setData(result);
      return result;
    } catch (err) {
      console.error('Error fetching data:', err);
      setError('ไม่สามารถดึงข้อมูลเหตุผลการปฏิเสธได้');
      return [];
    } finally {
      setLoading(false);
    }
  };

  const createItem = async (payload: SlRejectionReasonFormData) => {
    setError(null);
    try {
      const result = await slRejectionReasonAPI.create(payload);
      await fetchItems();
      return result;
    } catch (err) {
      console.error('Error creating item:', err);
      setError('ไม่สามารถเพิ่มข้อมูลได้');
      throw err;
    }
  };

  const updateItem = async (id: number, payload: SlRejectionReasonFormData) => {
    setError(null);
    try {
      await slRejectionReasonAPI.update(id, payload);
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
      await slRejectionReasonAPI.delete(id);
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

export { useSlRejectionReason as useRejectionReason };
