// RegionAPI: Hook layer
// File: pd\pd_product_size\hook.ts
// Purpose: Wrap API calls with React state (data/loading/error) and CRUD helper methods.

import { useEffect, useState } from 'react';
import { pdProductSizeAPI } from './api';
import type { PdProductSizeRecord, PdProductSizeUpsertPayload } from './types';

export const usePdProductSize = () => {
  const [data, setData] = useState<PdProductSizeRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchSizes = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await pdProductSizeAPI.listSizes();
      setData(result);
    } catch (err) {
      console.error('Error fetching sizes:', err);
      setError('ไม่สามารถดึงข้อมูลขนาดได้');
    } finally {
      setLoading(false);
    }
  };

  const createSize = async (payload: PdProductSizeUpsertPayload): Promise<PdProductSizeRecord> => {
    setError(null);
    const result = await pdProductSizeAPI.createSize(payload);
    await fetchSizes();
    return result;
  };

  const updateSize = async (id: number, payload: PdProductSizeUpsertPayload) => {
    setError(null);
    await pdProductSizeAPI.updateSize(id, payload);
    await fetchSizes();
  };

  const deleteSize = async (id: number) => {
    setError(null);
    await pdProductSizeAPI.deleteSize(id);
    await fetchSizes();
  };

  useEffect(() => {
    fetchSizes();
  }, []);

  return {
    data,
    loading,
    error,
    refetch: fetchSizes,
    createSize,
    updateSize,
    deleteSize,
  };
};
