import { useEffect, useState } from 'react';
import { pdProductDiscontinuedTypesAPI } from './api';
import type { PdProductDiscontinuedTypesRecord, PdProductDiscontinuedTypesUpsertPayload } from './types';

export const usePdProductDiscontinuedTypes = () => {
  const [data, setData] = useState<PdProductDiscontinuedTypesRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchItems = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await pdProductDiscontinuedTypesAPI.listDiscontinuedTypes();
      setData(result);
      return result;
    } catch (err) {
      console.error('Error fetching data:', err);
      setError('ไม่สามารถดึงข้อมูลประเภทสินค้าที่เลิกผลิตได้');
      return [];
    } finally {
      setLoading(false);
    }
  };

  const createDiscontinuedType = async (payload: PdProductDiscontinuedTypesUpsertPayload) => {
    setError(null);
    try {
      const result = await pdProductDiscontinuedTypesAPI.createDiscontinuedType(payload);
      await fetchItems();
      return result;
    } catch (err) {
      console.error('Error creating discontinuedtype:', err);
      setError('ไม่สามารถเพิ่มข้อมูลได้');
      throw err;
    }
  };

  const updateDiscontinuedType = async (id: number, payload: PdProductDiscontinuedTypesUpsertPayload) => {
    setError(null);
    try {
      await pdProductDiscontinuedTypesAPI.updateDiscontinuedType(id, payload);
      await fetchItems();
    } catch (err) {
      console.error('Error updating discontinuedtype:', err);
      setError('ไม่สามารถแก้ไขข้อมูลได้');
      throw err;
    }
  };

  const deleteDiscontinuedType = async (id: number) => {
    setError(null);
    try {
      await pdProductDiscontinuedTypesAPI.deleteDiscontinuedType(id);
      await fetchItems();
    } catch (err) {
      console.error('Error deleting discontinuedtype:', err);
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
    createDiscontinuedType,
    updateDiscontinuedType,
    deleteDiscontinuedType,
  };
};
