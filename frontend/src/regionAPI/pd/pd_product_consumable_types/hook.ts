// RegionAPI: Hook layer
// File: pd\pd_product_consumable_types\hook.ts
// Purpose: Wrap API calls with React state (data/loading/error) and CRUD helper methods.

import { useEffect, useState } from 'react';
import { pdProductConsumableTypesAPI } from './api';
import type { PdProductConsumableTypesRecord, PdProductConsumableTypesUpsertPayload } from './types';

export const usePdProductConsumableTypes = () => {
  const [data, setData] = useState<PdProductConsumableTypesRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchConsumables = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await pdProductConsumableTypesAPI.listConsumables();
      setData(result);
    } catch (err) {
      console.error('Error fetching consumable types:', err);
      setError('ไม่สามารถดึงข้อมูลประเภทวัสดุสิ้นเปลืองได้');
    } finally {
      setLoading(false);
    }
  };

  const createConsumable = async (payload: PdProductConsumableTypesUpsertPayload) => {
    setError(null);
    await pdProductConsumableTypesAPI.createConsumable(payload);
    await fetchConsumables();
  };

  const updateConsumable = async (id: number, payload: PdProductConsumableTypesUpsertPayload) => {
    setError(null);
    await pdProductConsumableTypesAPI.updateConsumable(id, payload);
    await fetchConsumables();
  };

  const deleteConsumable = async (id: number) => {
    setError(null);
    await pdProductConsumableTypesAPI.deleteConsumable(id);
    await fetchConsumables();
  };

  useEffect(() => {
    fetchConsumables();
  }, []);

  return {
    data,
    loading,
    error,
    refetch: fetchConsumables,
    createConsumable,
    updateConsumable,
    deleteConsumable,
  };
};
