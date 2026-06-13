// RegionAPI: Hook layer
// File: pd\pd_product_sub_types\hook.ts
// Purpose: Wrap API calls with React state (data/loading/error) and CRUD helper methods.

import { useEffect, useState } from 'react';
import { pdProductSubTypesAPI } from './api';
import type { PdProductSubTypesRecord, PdProductSubTypesUpsertPayload } from './types';

export const usePdProductSubTypes = () => {
  const [data, setData] = useState<PdProductSubTypesRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchSubTypes = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await pdProductSubTypesAPI.listSubTypes();
      setData(result);
    } catch (err) {
      console.error('Error fetching sub types:', err);
      setError('ไม่สามารถดึงข้อมูลประเภทสินค้าย่อยได้');
    } finally {
      setLoading(false);
    }
  };

  const createSubType = async (payload: PdProductSubTypesUpsertPayload) => {
    setError(null);
    await pdProductSubTypesAPI.createSubType(payload);
    await fetchSubTypes();
  };

  const updateSubType = async (id: number, payload: PdProductSubTypesUpsertPayload) => {
    setError(null);
    await pdProductSubTypesAPI.updateSubType(id, payload);
    await fetchSubTypes();
  };

  const deleteSubType = async (id: number) => {
    setError(null);
    await pdProductSubTypesAPI.deleteSubType(id);
    await fetchSubTypes();
  };

  useEffect(() => {
    fetchSubTypes();
  }, []);

  return {
    data,
    loading,
    error,
    refetch: fetchSubTypes,
    createSubType,
    updateSubType,
    deleteSubType,
  };
};
