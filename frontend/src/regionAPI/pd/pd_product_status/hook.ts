import { useEffect, useState } from 'react';
import { pdProductStatusAPI } from './api';
import type { PdProductStatusRecord, PdProductStatusUpsertPayload } from './types';

export const usePdProductStatus = () => {
  const [data, setData] = useState<PdProductStatusRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchItems = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await pdProductStatusAPI.listStatuses();
      setData(result);
      return result;
    } catch (err) {
      console.error('Error fetching data:', err);
      setError('ไม่สามารถดึงข้อมูลสถานะได้');
      return [];
    } finally {
      setLoading(false);
    }
  };

  const createStatus = async (payload: PdProductStatusUpsertPayload) => {
    setError(null);
    try {
      const result = await pdProductStatusAPI.createStatus(payload);
      await fetchItems();
      return result;
    } catch (err) {
      console.error('Error creating status:', err);
      setError('ไม่สามารถเพิ่มข้อมูลได้');
      throw err;
    }
  };

  const updateStatus = async (id: number, payload: PdProductStatusUpsertPayload) => {
    setError(null);
    try {
      await pdProductStatusAPI.updateStatus(id, payload);
      await fetchItems();
    } catch (err) {
      console.error('Error updating status:', err);
      setError('ไม่สามารถแก้ไขข้อมูลได้');
      throw err;
    }
  };

  const deleteStatus = async (id: number) => {
    setError(null);
    try {
      await pdProductStatusAPI.deleteStatus(id);
      await fetchItems();
    } catch (err) {
      console.error('Error deleting status:', err);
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
    createStatus,
    updateStatus,
    deleteStatus,
  };
};
