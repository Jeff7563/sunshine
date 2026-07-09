import { ProductSubTypesUpsertPayload } from '@/regionAPI/pd/pd_product_sub_types/types';
import { ProductSubTypesRecord } from '@/regionAPI/pd/pd_product_sub_types/types';
import { useEffect, useState } from 'react';
import { pdProductSubTypesAPI } from './api';
import type { ProductSubTypeRecord, ProductSubTypeUpsertPayload } from './types';

export const usePdProductSubTypes = () => {
  const [data, setData] = useState<ProductSubTypesRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchItems = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await pdProductSubTypesAPI.listSubTypes();
      setData(result);
      return result;
    } catch (err) {
      console.error('Error fetching data:', err);
      setError('ไม่สามารถดึงข้อมูลประเภทสินค้าย่อยได้');
      return [];
    } finally {
      setLoading(false);
    }
  };

  const createSubType = async (payload: ProductSubTypesUpsertPayload) => {
    setError(null);
    try {
      const result = await pdProductSubTypesAPI.createSubType(payload);
      await fetchItems();
      return result;
    } catch (err) {
      console.error('Error creating subtype:', err);
      setError('ไม่สามารถเพิ่มข้อมูลได้');
      throw err;
    }
  };

  const updateSubType = async (id: number, payload: ProductSubTypesUpsertPayload) => {
    setError(null);
    try {
      await pdProductSubTypesAPI.updateSubType(id, payload);
      await fetchItems();
    } catch (err) {
      console.error('Error updating subtype:', err);
      setError('ไม่สามารถแก้ไขข้อมูลได้');
      throw err;
    }
  };

  const deleteSubType = async (id: number) => {
    setError(null);
    try {
      await pdProductSubTypesAPI.deleteSubType(id);
      await fetchItems();
    } catch (err) {
      console.error('Error deleting subtype:', err);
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
    createSubType,
    updateSubType,
    deleteSubType,
  };
};
