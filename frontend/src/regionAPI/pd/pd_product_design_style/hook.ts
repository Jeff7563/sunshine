// RegionAPI: Hook layer
// File: pd\pd_product_design_style\hook.ts
// Purpose: Wrap API calls with React state (data/loading/error) and CRUD helper methods.

import { useEffect, useState } from 'react';
import { pdProductDesignStyleAPI } from './api';
import type { PdProductDesignStyleRecord, PdProductDesignStyleUpsertPayload } from './types';

export const usePdProductDesignStyle = () => {
  const [data, setData] = useState<PdProductDesignStyleRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchDesignStyles = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await pdProductDesignStyleAPI.listDesignStyles();
      setData(result);
    } catch (err) {
      console.error('Error fetching design styles:', err);
      setError('ไม่สามารถดึงข้อมูลดีไซน์สไตล์ได้');
    } finally {
      setLoading(false);
    }
  };

  const createDesignStyle = async (payload: PdProductDesignStyleUpsertPayload) => {
    setError(null);
    const result = await pdProductDesignStyleAPI.createDesignStyle(payload);
    await fetchDesignStyles();
    return result;
  };

  const updateDesignStyle = async (id: number, payload: PdProductDesignStyleUpsertPayload) => {
    setError(null);
    const result = await pdProductDesignStyleAPI.updateDesignStyle(id, payload);
    await fetchDesignStyles();
    return result;
  };

  const deleteDesignStyle = async (id: number) => {
    setError(null);
    await pdProductDesignStyleAPI.deleteDesignStyle(id);
    await fetchDesignStyles();
  };

  useEffect(() => {
    fetchDesignStyles();
  }, []);

  return {
    data,
    loading,
    error,
    refetch: fetchDesignStyles,
    createDesignStyle,
    updateDesignStyle,
    deleteDesignStyle,
  };
};
