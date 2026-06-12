// RegionAPI: Hook layer
// File: pd\pd_product_color\hook.ts
// Purpose: Wrap API calls with React state (data/loading/error) and CRUD helper methods.

import { useEffect, useState } from 'react';
import { pdProductColorAPI } from './api';
import type { PdProductColorRecord, PdProductColorUpsertPayload } from './types';

export const usePdProductColor = () => {
  const [data, setData] = useState<PdProductColorRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchColors = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await pdProductColorAPI.listColors();
      setData(result);
    } catch (err) {
      console.error('Error fetching colors:', err);
      setError('ไม่สามารถดึงข้อมูลสีได้');
    } finally {
      setLoading(false);
    }
  };

  const createColor = async (payload: PdProductColorUpsertPayload) => {
    setError(null);
    const result = await pdProductColorAPI.createColor(payload);
    await fetchColors();
    return result;
  };

  const updateColor = async (id: number, payload: PdProductColorUpsertPayload) => {
    setError(null);
    const result = await pdProductColorAPI.updateColor(id, payload);
    await fetchColors();
    return result;
  };

  const deleteColor = async (id: number) => {
    setError(null);
    await pdProductColorAPI.deleteColor(id);
    await fetchColors();
  };

  useEffect(() => {
    fetchColors();
  }, []);

  return {
    data,
    loading,
    error,
    refetch: fetchColors,
    createColor,
    updateColor,
    deleteColor,
  };
};
