// RegionAPI: Hook layer
// File: pd\pd_product_brand\hook.ts
// Purpose: Wrap API calls with React state (data/loading/error) and CRUD helper methods.

import { useEffect, useState } from 'react';
import { pdProductBrandAPI } from './api';
import type { PdProductBrandRecord, PdProductBrandUpsertPayload } from './types';

export const usePdProductBrand = () => {
  const [data, setData] = useState<PdProductBrandRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchBrands = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await pdProductBrandAPI.listBrands();
      setData(result);
    } catch (err) {
      console.error('Error fetching product brands:', err);
      setError('ไม่สามารถดึงข้อมูลยี่ห้อสินค้าได้');
    } finally {
      setLoading(false);
    }
  };

  const createBrand = async (payload: PdProductBrandUpsertPayload) => {
    setError(null);
    const result = await pdProductBrandAPI.createBrand(payload);
    await fetchBrands();
    return result;
  };

  const updateBrand = async (id: number, payload: PdProductBrandUpsertPayload) => {
    setError(null);
    const result = await pdProductBrandAPI.updateBrand(id, payload);
    await fetchBrands();
    return result;
  };

  const deleteBrand = async (id: number) => {
    setError(null);
    await pdProductBrandAPI.deleteBrand(id);
    await fetchBrands();
  };

  useEffect(() => {
    fetchBrands();
  }, []);

  return {
    data,
    loading,
    error,
    refetch: fetchBrands,
    createBrand,
    updateBrand,
    deleteBrand,
  };
};
