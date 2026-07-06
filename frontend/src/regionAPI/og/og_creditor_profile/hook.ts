import { useEffect, useState } from 'react';
import { ogCreditorProfileAPI } from './api';
import type { CreditorProfile, CreditorProfileFormData } from './types';

export const useOgCreditorProfile = () => {
  const [data, setData] = useState<CreditorProfile[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchItems = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await ogCreditorProfileAPI.getAll();
      setData(result);
      return result;
    } catch (err) {
      console.error('Error fetching data:', err);
      setError('ไม่สามารถดึงข้อมูลโปรไฟล์เจ้าหนี้ได้');
      return [];
    } finally {
      setLoading(false);
    }
  };

  const createItem = async (payload: CreditorProfileFormData) => {
    setError(null);
    try {
      const result = await ogCreditorProfileAPI.create(payload);
      await fetchItems();
      return result;
    } catch (err) {
      console.error('Error creating item:', err);
      setError('ไม่สามารถเพิ่มข้อมูลได้');
      throw err;
    }
  };

  const updateItem = async (id: number, payload: CreditorProfileFormData) => {
    setError(null);
    try {
      await ogCreditorProfileAPI.update(id, payload);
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
      await ogCreditorProfileAPI.delete(id);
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
