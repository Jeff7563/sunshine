// RegionAPI: Hook layer
// File: pd\pd_product_submodel\hook.ts
// Purpose: Wrap API calls with React state (data/loading/error) and CRUD helper methods.

import { useEffect, useState } from 'react';
import { pdProductSubmodelAPI } from './api';
import type { PdProductSubmodelRecord, PdProductSubmodelUpsertPayload } from './types';

export const usePdProductSubmodel = (modelId?: number) => {
  const [data, setData] = useState<PdProductSubmodelRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchSubmodels = async (filterModelId: number | undefined = modelId) => {
    setLoading(true);
    setError(null);
    try {
      const result = await pdProductSubmodelAPI.listSubmodels(filterModelId);
      setData(result);
    } catch (err) {
      console.error('Error fetching product submodels:', err);
      setError('ไม่สามารถดึงข้อมูลรุ่นย่อยสินค้าได้');
    } finally {
      setLoading(false);
    }
  };

  const createSubmodel = async (payload: PdProductSubmodelUpsertPayload) => {
    setError(null);
    await pdProductSubmodelAPI.createSubmodel(payload);
    await fetchSubmodels();
  };

  const updateSubmodel = async (id: number, payload: PdProductSubmodelUpsertPayload) => {
    setError(null);
    await pdProductSubmodelAPI.updateSubmodel(id, payload);
    await fetchSubmodels();
  };

  const deleteSubmodel = async (id: number) => {
    setError(null);
    await pdProductSubmodelAPI.deleteSubmodel(id);
    await fetchSubmodels();
  };

  useEffect(() => {
    fetchSubmodels();
  }, [modelId]);

  return {
    data,
    loading,
    error,
    refetch: fetchSubmodels,
    createSubmodel,
    updateSubmodel,
    deleteSubmodel,
  };
};
