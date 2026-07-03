import { useEffect, useState } from 'react';
import { pdProductSizeAPI } from './api';
import type { PdProductSizeRecord, PdProductSizeUpsertPayload } from './types';

export const usePdProductSize = () => {
  const [data, setData] = useState<PdProductSizeRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchItems = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await pdProductSizeAPI.listSizes();
      setData(result);
      return result;
    } catch (err) {
      console.error('Error fetching data:', err);
      setError('ไม่สามารถดึงข้อมูลขนาดได้');
      return [];
    } finally {
      setLoading(false);
    }
  };

  const createSize = async (payload: PdProductSizeUpsertPayload) => {
    setError(null);
    try {
      const result = await pdProductSizeAPI.createSize(payload);
      await fetchItems();
      return result;
    } catch (err) {
      console.error('Error creating size:', err);
      setError('ไม่สามารถเพิ่มข้อมูลได้');
      throw err;
    }
  };

  const updateSize = async (id: number, payload: PdProductSizeUpsertPayload) => {
    setError(null);
    try {
      await pdProductSizeAPI.updateSize(id, payload);
      await fetchItems();
    } catch (err) {
      console.error('Error updating size:', err);
      setError('ไม่สามารถแก้ไขข้อมูลได้');
      throw err;
    }
  };

  const deleteSize = async (id: number) => {
    setError(null);
    try {
      await pdProductSizeAPI.deleteSize(id);
      await fetchItems();
    } catch (err) {
      console.error('Error deleting size:', err);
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
    createSize,
    updateSize,
    deleteSize,
  };
};
