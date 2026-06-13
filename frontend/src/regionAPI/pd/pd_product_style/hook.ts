// RegionAPI: Hook layer
// File: pd\pd_product_style\hook.ts
// Purpose: Wrap API calls with React state (data/loading/error) and CRUD helper methods.

import { useEffect, useState } from 'react';
import { pdProductStyleAPI } from './api';
import type { PdProductStyleRecord, PdProductStyleUpsertPayload } from './types';

export const usePdProductStyle = () => {
  const [data, setData] = useState<PdProductStyleRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchStyles = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await pdProductStyleAPI.listStyles();
      setData(result);
    } catch (err) {
      console.error('Error fetching product styles:', err);
      setError('ไม่สามารถดึงข้อมูลรูปแบบสินค้าได้');
    } finally {
      setLoading(false);
    }
  };

  const createStyle = async (payload: PdProductStyleUpsertPayload) => {
    setError(null);
    await pdProductStyleAPI.createStyle(payload);
    await fetchStyles();
  };

  const updateStyle = async (id: number, payload: PdProductStyleUpsertPayload) => {
    setError(null);
    await pdProductStyleAPI.updateStyle(id, payload);
    await fetchStyles();
  };

  const deleteStyle = async (id: number) => {
    setError(null);
    await pdProductStyleAPI.deleteStyle(id);
    await fetchStyles();
  };

  useEffect(() => {
    fetchStyles();
  }, []);

  return {
    data,
    loading,
    error,
    refetch: fetchStyles,
    createStyle,
    updateStyle,
    deleteStyle,
  };
};
