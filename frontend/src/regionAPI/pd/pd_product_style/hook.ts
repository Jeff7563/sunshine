import { ProductStyleRecord } from '@/regionAPI/pd/pd_product_style/types';
import { useEffect, useState } from 'react';
import { pdProductStyleAPI } from './api';
import type { PdProductStyleItemRecord, ProductStyleUpsertPayload } from './types';

export const usePdProductStyle = () => {
  const [data, setData] = useState<ProductStyleRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchItems = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await pdProductStyleAPI.listStyles();
      setData(result);
      return result;
    } catch (err) {
      console.error('Error fetching data:', err);
      setError('ไม่สามารถดึงข้อมูลรูปแบบสินค้าได้');
      return [];
    } finally {
      setLoading(false);
    }
  };

  const createStyle = async (payload: ProductStyleUpsertPayload) => {
    setError(null);
    try {
      const result = await pdProductStyleAPI.createStyle(payload);
      await fetchItems();
      return result;
    } catch (err) {
      console.error('Error creating style:', err);
      setError('ไม่สามารถเพิ่มข้อมูลได้');
      throw err;
    }
  };

  const updateStyle = async (id: number, payload: ProductStyleUpsertPayload) => {
    setError(null);
    try {
      await pdProductStyleAPI.updateStyle(id, payload);
      await fetchItems();
    } catch (err) {
      console.error('Error updating style:', err);
      setError('ไม่สามารถแก้ไขข้อมูลได้');
      throw err;
    }
  };

  const deleteStyle = async (id: number) => {
    setError(null);
    try {
      await pdProductStyleAPI.deleteStyle(id);
      await fetchItems();
    } catch (err) {
      console.error('Error deleting style:', err);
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
    createStyle,
    updateStyle,
    deleteStyle,
  };
};
