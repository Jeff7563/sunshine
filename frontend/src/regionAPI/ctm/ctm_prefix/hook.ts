import { useEffect, useState } from 'react';
import { ctmPrefixAPI } from './api';
import type { CtmPrefixRecord, CtmPrefixUpsertPayload } from './types';

export const useCtmPrefix = () => {
  const [data, setData] = useState<CtmPrefixRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchItems = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await ctmPrefixAPI.listPrefixes();
      setData(result);
      return result;
    } catch (err) {
      console.error('Error fetching data:', err);
      setError('ไม่สามารถดึงข้อมูลคำนำหน้าชื่อได้');
      return [];
    } finally {
      setLoading(false);
    }
  };

  const createPrefix = async (payload: CtmPrefixUpsertPayload) => {
    setError(null);
    try {
      const result = await ctmPrefixAPI.createPrefix(payload);
      await fetchItems();
      return result;
    } catch (err) {
      console.error('Error creating prefix:', err);
      setError('ไม่สามารถเพิ่มข้อมูลได้');
      throw err;
    }
  };

  const updatePrefix = async (id: number, payload: CtmPrefixUpsertPayload) => {
    setError(null);
    try {
      await ctmPrefixAPI.updatePrefix(id, payload);
      await fetchItems();
    } catch (err) {
      console.error('Error updating prefix:', err);
      setError('ไม่สามารถแก้ไขข้อมูลได้');
      throw err;
    }
  };

  const deletePrefix = async (id: number) => {
    setError(null);
    try {
      await ctmPrefixAPI.deletePrefix(id);
      await fetchItems();
    } catch (err) {
      console.error('Error deleting prefix:', err);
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
    createPrefix,
    updatePrefix,
    deletePrefix,
  };
};
