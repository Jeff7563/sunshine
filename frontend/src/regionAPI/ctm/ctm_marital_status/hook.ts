import { useEffect, useState } from 'react';
import { ctmMaritalStatusAPI } from './api';
import type { CtmMaritalStatusRecord, CtmMaritalStatusUpsertPayload } from './types';

export const useCtmMaritalStatus = () => {
  const [data, setData] = useState<CtmMaritalStatusRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchItems = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await ctmMaritalStatusAPI.listMaritalStatuses();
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

  const createItem = async (payload: CtmMaritalStatusUpsertPayload) => {
    setError(null);
    try {
      const result = await ctmMaritalStatusAPI.createMaritalStatus(payload);
      await fetchItems();
      return result;
    } catch (err) {
      console.error('Error creating item:', err);
      setError('ไม่สามารถเพิ่มข้อมูลได้');
      throw err;
    }
  };

  const updateItem = async (id: number, payload: CtmMaritalStatusUpsertPayload) => {
    setError(null);
    try {
      await ctmMaritalStatusAPI.updateMaritalStatus(id, payload);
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
      await ctmMaritalStatusAPI.deleteMaritalStatus(id);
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
