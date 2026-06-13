// RegionAPI: Hook layer
// File: pd\pd_product_model\hook.ts
// Purpose: Wrap API calls with React state (data/loading/error) and CRUD helper methods.

import { useEffect, useState } from 'react';
import { pdProductModelAPI } from './api';
import type { PdProductModelRecord, PdProductModelUpsertPayload } from './types';

export const usePdProductModel = (brandId?: number) => {
  const [data, setData] = useState<PdProductModelRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchModels = async (filterBrandId: number | undefined = brandId) => {
    setLoading(true);
    setError(null);
    try {
      const result = await pdProductModelAPI.listModels(filterBrandId);
      setData(result);
    } catch (err) {
      console.error('Error fetching product models:', err);
      setError('ไม่สามารถดึงข้อมูลรุ่นสินค้าได้');
    } finally {
      setLoading(false);
    }
  };

  const createModel = async (payload: PdProductModelUpsertPayload) => {
    setError(null);
    const result = await pdProductModelAPI.createModel(payload);
    await fetchModels();
    return result;
  };

  const updateModel = async (id: number, payload: PdProductModelUpsertPayload) => {
    setError(null);
    const result = await pdProductModelAPI.updateModel(id, payload);
    await fetchModels();
    return result;
  };

  const deleteModel = async (id: number) => {
    setError(null);
    await pdProductModelAPI.deleteModel(id);
    await fetchModels();
  };

  useEffect(() => {
    fetchModels();
  }, [brandId]);

  return {
    data,
    loading,
    error,
    refetch: fetchModels,
    createModel,
    updateModel,
    deleteModel,
  };
};
