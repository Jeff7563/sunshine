import { useEffect, useState } from 'react';
import { ctmComplimentaryItemAPI } from './api';
import type { CtmComplimentaryItemRecord, CtmComplimentaryItemUpsertPayload } from './types';

export const useCtmComplimentaryItem = () => {
  const [data, setData] = useState<CtmComplimentaryItemRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchItems = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await ctmComplimentaryItemAPI.listComplimentaryItems();
      setData(result);
      return result;
    } catch (err) {
      console.error('Error fetching data:', err);
      setError('Failed to fetch data');
      return [];
    } finally {
      setLoading(false);
    }
  };

  const createItem = async (payload: CtmComplimentaryItemUpsertPayload) => {
    setError(null);
    try {
      const result = await ctmComplimentaryItemAPI.createComplimentaryItem(payload);
      await fetchItems();
      return result;
    } catch (err) {
      console.error('Error creating item:', err);
      setError('ไม่สามารถเพิ่มข้อมูลได้');
      throw err;
    }
  };

  const updateItem = async (id: number, payload: CtmComplimentaryItemUpsertPayload) => {
    setError(null);
    try {
      await ctmComplimentaryItemAPI.updateComplimentaryItem(id, payload);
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
      await ctmComplimentaryItemAPI.deleteComplimentaryItem(id);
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
