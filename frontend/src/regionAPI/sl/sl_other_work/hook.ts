import { useEffect, useState } from 'react';
import { slOtherWorkAPI } from './api';
import type { SlOtherWorkRecord, SlOtherWorkFormData } from './types';

export const useSlOtherWork = () => {
  const [data, setData] = useState<SlOtherWorkRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchItems = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await slOtherWorkAPI.getAll();
      setData(result);
      return result;
    } catch (err) {
      console.error('Error fetching data:', err);
      setError('ไม่สามารถดึงข้อมูลงานอื่นๆ ได้');
      return [];
    } finally {
      setLoading(false);
    }
  };

  const createItem = async (payload: SlOtherWorkFormData) => {
    setError(null);
    try {
      const result = await slOtherWorkAPI.create(payload);
      await fetchItems();
      return result;
    } catch (err) {
      console.error('Error creating item:', err);
      setError('ไม่สามารถเพิ่มข้อมูลได้');
      throw err;
    }
  };

  const updateItem = async (id: number, payload: SlOtherWorkFormData) => {
    setError(null);
    try {
      await slOtherWorkAPI.update(id, payload);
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
      await slOtherWorkAPI.delete(id);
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

export { useSlOtherWork as useOtherWork };
