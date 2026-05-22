// RegionAPI: Hook layer
// File: pd\pd_product_status\hook.ts
// Purpose: Wrap API calls with React state (data/loading/error) and CRUD helper methods.

import { useEffect, useState } from 'react';
import { pdProductStatusAPI } from './api';
import type { PdProductStatusRecord, PdProductStatusUpsertPayload } from './types';

export const usePdProductStatus = () => {
  const [data, setData] = useState<PdProductStatusRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchStatuses = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await pdProductStatusAPI.listStatuses();
      setData(result);
    } catch (err) {
      console.error('Error fetching statuses:', err);
      setError('ไม่สามารถดึงข้อมูลสถานะได้');
    } finally {
      setLoading(false);
    }
  };

  const createStatus = async (payload: PdProductStatusUpsertPayload) => {
    setError(null);
    await pdProductStatusAPI.createStatus(payload);
    await fetchStatuses();
  };

  const updateStatus = async (id: number, payload: PdProductStatusUpsertPayload) => {
    setError(null);
    await pdProductStatusAPI.updateStatus(id, payload);
    await fetchStatuses();
  };

  const deleteStatus = async (id: number) => {
    setError(null);
    await pdProductStatusAPI.deleteStatus(id);
    await fetchStatuses();
  };

  useEffect(() => {
    fetchStatuses();
  }, []);

  return {
    data,
    loading,
    error,
    refetch: fetchStatuses,
    createStatus,
    updateStatus,
    deleteStatus,
  };
};
