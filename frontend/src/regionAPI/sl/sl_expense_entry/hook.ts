import { useEffect, useState } from 'react';
import { slExpenseEntryAPI } from './api';
import type { SlExpenseEntryRecord, SlExpenseEntryFormData } from './types';

export const useSlExpenseEntry = () => {
  const [data, setData] = useState<SlExpenseEntryRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchItems = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await slExpenseEntryAPI.getAll();
      setData(result);
      return result;
    } catch (err) {
      console.error('Error fetching data:', err);
      setError('ไม่สามารถดึงข้อมูลรายการค่าใช้จ่ายได้');
      return [];
    } finally {
      setLoading(false);
    }
  };

  const createItem = async (payload: SlExpenseEntryFormData) => {
    setError(null);
    try {
      const result = await slExpenseEntryAPI.create(payload);
      await fetchItems();
      return result;
    } catch (err) {
      console.error('Error creating item:', err);
      setError('ไม่สามารถเพิ่มข้อมูลได้');
      throw err;
    }
  };

  const updateItem = async (id: number, payload: SlExpenseEntryFormData) => {
    setError(null);
    try {
      await slExpenseEntryAPI.update(id, payload);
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
      await slExpenseEntryAPI.delete(id);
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

export { useSlExpenseEntry as useExpenseEntry };
