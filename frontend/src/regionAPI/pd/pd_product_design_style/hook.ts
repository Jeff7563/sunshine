import { useEffect, useState } from 'react';
import { pdProductDesignStyleAPI } from './api';
import type { PdProductDesignStyleRecord, PdProductDesignStyleUpsertPayload } from './types';

export const usePdProductDesignStyle = () => {
  const [data, setData] = useState<PdProductDesignStyleRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchItems = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await pdProductDesignStyleAPI.listDesignStyles();
      setData(result);
      return result;
    } catch (err) {
      console.error('Error fetching data:', err);
      setError('ไม่สามารถดึงข้อมูลดีไซน์สไตล์ได้');
      return [];
    } finally {
      setLoading(false);
    }
  };

  const createDesignStyle = async (payload: PdProductDesignStyleUpsertPayload) => {
    setError(null);
    try {
      const result = await pdProductDesignStyleAPI.createDesignStyle(payload);
      await fetchItems();
      return result;
    } catch (err) {
      console.error('Error creating designstyle:', err);
      setError('ไม่สามารถเพิ่มข้อมูลได้');
      throw err;
    }
  };

  const updateDesignStyle = async (id: number, payload: PdProductDesignStyleUpsertPayload) => {
    setError(null);
    try {
      await pdProductDesignStyleAPI.updateDesignStyle(id, payload);
      await fetchItems();
    } catch (err) {
      console.error('Error updating designstyle:', err);
      setError('ไม่สามารถแก้ไขข้อมูลได้');
      throw err;
    }
  };

  const deleteDesignStyle = async (id: number) => {
    setError(null);
    try {
      await pdProductDesignStyleAPI.deleteDesignStyle(id);
      await fetchItems();
    } catch (err) {
      console.error('Error deleting designstyle:', err);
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
    createDesignStyle,
    updateDesignStyle,
    deleteDesignStyle,
  };
};
