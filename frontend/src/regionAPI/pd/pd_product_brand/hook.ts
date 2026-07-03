import { useEffect, useState } from 'react';
import { pdProductBrandAPI } from './api';
import type { PdProductBrandRecord, PdProductBrandUpsertPayload } from './types';

export const usePdProductBrand = () => {
  const [data, setData] = useState<PdProductBrandRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchItems = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await pdProductBrandAPI.listBrands();
      setData(result);
      return result;
    } catch (err) {
      console.error('Error fetching data:', err);
      setError('ไม่สามารถดึงข้อมูลยี่ห้อสินค้าได้');
      return [];
    } finally {
      setLoading(false);
    }
  };

  const createBrand = async (payload: PdProductBrandUpsertPayload) => {
    setError(null);
    try {
      const result = await pdProductBrandAPI.createBrand(payload);
      await fetchItems();
      return result;
    } catch (err) {
      console.error('Error creating brand:', err);
      setError('ไม่สามารถเพิ่มข้อมูลได้');
      throw err;
    }
  };

  const updateBrand = async (id: number, payload: PdProductBrandUpsertPayload) => {
    setError(null);
    try {
      await pdProductBrandAPI.updateBrand(id, payload);
      await fetchItems();
    } catch (err) {
      console.error('Error updating brand:', err);
      setError('ไม่สามารถแก้ไขข้อมูลได้');
      throw err;
    }
  };

  const deleteBrand = async (id: number) => {
    setError(null);
    try {
      await pdProductBrandAPI.deleteBrand(id);
      await fetchItems();
    } catch (err) {
      console.error('Error deleting brand:', err);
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
    createBrand,
    updateBrand,
    deleteBrand,
  };
};
