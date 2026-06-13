// RegionAPI: Hook layer
// File: pd\pd_product_type\hook.ts
// Purpose: Wrap API calls with React state (data/loading/error) and CRUD helper methods.

import { useEffect, useState } from 'react';
import { pdProductTypeAPI } from './api';
import type { PdProductTypeRecord, PdProductTypeUpsertPayload } from './types';

export const usePdProductType = () => {
  const [data, setData] = useState<PdProductTypeRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchProductTypes = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await pdProductTypeAPI.listProductTypes();
      setData(result);
    } catch (err) {
      console.error('Error fetching product types:', err);
      setError('ไม่สามารถดึงข้อมูลประเภทสินค้าได้');
    } finally {
      setLoading(false);
    }
  };

  const createProductType = async (payload: PdProductTypeUpsertPayload) => {
    setError(null);
    const result = await pdProductTypeAPI.createProductType(payload);
    await fetchProductTypes();
    return result;
  };

  const updateProductType = async (id: number, payload: PdProductTypeUpsertPayload) => {
    setError(null);
    const result = await pdProductTypeAPI.updateProductType(id, payload);
    await fetchProductTypes();
    return result;
  };

  const deleteProductType = async (id: number) => {
    setError(null);
    await pdProductTypeAPI.deleteProductType(id);
    await fetchProductTypes();
  };

  useEffect(() => {
    fetchProductTypes();
  }, []);

  return {
    data,
    loading,
    error,
    refetch: fetchProductTypes,
    createProductType,
    updateProductType,
    deleteProductType,
  };
};
