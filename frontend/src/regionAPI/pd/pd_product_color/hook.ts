import { useEffect, useState } from 'react';
import { pdProductColorAPI } from './api';
import type { PdProductColorRecord, PdProductColorUpsertPayload } from './types';

export const usePdProductColor = () => {
  const [data, setData] = useState<PdProductColorRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchItems = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await pdProductColorAPI.listColors();
      setData(result);
      return result;
    } catch (err) {
      console.error('Error fetching data:', err);
      setError('ไม่สามารถดึงข้อมูลสีได้');
      return [];
    } finally {
      setLoading(false);
    }
  };

  const createColor = async (payload: PdProductColorUpsertPayload) => {
    setError(null);
    try {
      const result = await pdProductColorAPI.createColor(payload);
      await fetchItems();
      return result;
    } catch (err) {
      console.error('Error creating color:', err);
      setError('ไม่สามารถเพิ่มข้อมูลได้');
      throw err;
    }
  };

  const updateColor = async (id: number, payload: PdProductColorUpsertPayload) => {
    setError(null);
    try {
      await pdProductColorAPI.updateColor(id, payload);
      await fetchItems();
    } catch (err) {
      console.error('Error updating color:', err);
      setError('ไม่สามารถแก้ไขข้อมูลได้');
      throw err;
    }
  };

  const deleteColor = async (id: number) => {
    setError(null);
    try {
      await pdProductColorAPI.deleteColor(id);
      await fetchItems();
    } catch (err) {
      console.error('Error deleting color:', err);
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
    createColor,
    updateColor,
    deleteColor,
  };
};
