import { useEffect, useState } from 'react';
import { pdProductConditionAPI } from './api';
import type { PdProductConditionRecord, PdProductConditionUpsertPayload } from './types';

export const usePdProductCondition = () => {
  const [data, setData] = useState<PdProductConditionRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchItems = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await pdProductConditionAPI.listConditions();
      setData(result);
      return result;
    } catch (err) {
      console.error('Error fetching data:', err);
      setError('ไม่สามารถดึงข้อมูลสภาพได้');
      return [];
    } finally {
      setLoading(false);
    }
  };

  const createCondition = async (payload: PdProductConditionUpsertPayload) => {
    setError(null);
    try {
      const result = await pdProductConditionAPI.createCondition(payload);
      await fetchItems();
      return result;
    } catch (err) {
      console.error('Error creating condition:', err);
      setError('ไม่สามารถเพิ่มข้อมูลได้');
      throw err;
    }
  };

  const updateCondition = async (id: number, payload: PdProductConditionUpsertPayload) => {
    setError(null);
    try {
      await pdProductConditionAPI.updateCondition(id, payload);
      await fetchItems();
    } catch (err) {
      console.error('Error updating condition:', err);
      setError('ไม่สามารถแก้ไขข้อมูลได้');
      throw err;
    }
  };

  const deleteCondition = async (id: number) => {
    setError(null);
    try {
      await pdProductConditionAPI.deleteCondition(id);
      await fetchItems();
    } catch (err) {
      console.error('Error deleting condition:', err);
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
    createCondition,
    updateCondition,
    deleteCondition,
  };
};
