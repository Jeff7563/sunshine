import { useEffect, useState } from 'react';
import { pdProductTypeAPI } from './api';
import type { PdProductTypeRecord, PdProductTypeUpsertPayload } from './types';

export const usePdProductType = () => {
  const [data, setData] = useState<PdProductTypeRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchItems = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await pdProductTypeAPI.listProductTypes();
      setData(result);
      return result;
    } catch (err) {
      console.error('Error fetching data:', err);
      setError('ไม่สามารถดึงข้อมูลประเภทสินค้าได้');
      return [];
    } finally {
      setLoading(false);
    }
  };

  const createProductType = async (payload: PdProductTypeUpsertPayload) => {
    setError(null);
    try {
      const result = await pdProductTypeAPI.createProductType(payload);
      await fetchItems();
      return result;
    } catch (err) {
      console.error('Error creating producttype:', err);
      setError('ไม่สามารถเพิ่มข้อมูลได้');
      throw err;
    }
  };

  const updateProductType = async (id: number, payload: PdProductTypeUpsertPayload) => {
    setError(null);
    try {
      await pdProductTypeAPI.updateProductType(id, payload);
      await fetchItems();
    } catch (err) {
      console.error('Error updating producttype:', err);
      setError('ไม่สามารถแก้ไขข้อมูลได้');
      throw err;
    }
  };

  const deleteProductType = async (id: number) => {
    setError(null);
    try {
      await pdProductTypeAPI.deleteProductType(id);
      await fetchItems();
    } catch (err) {
      console.error('Error deleting producttype:', err);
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
    createProductType,
    updateProductType,
    deleteProductType,
  };
};
