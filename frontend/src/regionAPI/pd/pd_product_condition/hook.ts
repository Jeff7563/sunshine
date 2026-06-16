// RegionAPI: Hook layer
// File: pd\pd_product_condition\hook.ts
// Purpose: Wrap API calls with React state (data/loading/error) and CRUD helper methods.

import { useEffect, useState } from 'react';
import { pdProductConditionAPI } from './api';
import type { PdProductConditionRecord, PdProductConditionUpsertPayload } from './types';

export const usePdProductCondition = () => {
  const [data, setData] = useState<PdProductConditionRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchConditions = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await pdProductConditionAPI.listConditions();
      setData(result);
    } catch (err) {
      console.error('Error fetching conditions:', err);
      setError('ไม่สามารถดึงข้อมูลสภาพได้');
    } finally {
      setLoading(false);
    }
  };

  const createCondition = async (payload: PdProductConditionUpsertPayload): Promise<PdProductConditionRecord> => {
    setError(null);
    const result = await pdProductConditionAPI.createCondition(payload);
    await fetchConditions();
    return result;
  };

  const updateCondition = async (id: number, payload: PdProductConditionUpsertPayload) => {
    setError(null);
    await pdProductConditionAPI.updateCondition(id, payload);
    await fetchConditions();
  };

  const deleteCondition = async (id: number) => {
    setError(null);
    await pdProductConditionAPI.deleteCondition(id);
    await fetchConditions();
  };

  useEffect(() => {
    fetchConditions();
  }, []);

  return {
    data,
    loading,
    error,
    refetch: fetchConditions,
    createCondition,
    updateCondition,
    deleteCondition,
  };
};
