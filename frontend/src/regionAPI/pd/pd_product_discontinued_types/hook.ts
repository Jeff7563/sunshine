// RegionAPI: Hook layer
// File: pd\pd_product_discontinued_types\hook.ts
// Purpose: Wrap API calls with React state (data/loading/error) and CRUD helper methods.

import { useEffect, useState } from 'react';
import { pdProductDiscontinuedTypesAPI } from './api';
import type { PdProductDiscontinuedTypesRecord, PdProductDiscontinuedTypesUpsertPayload } from './types';

export const usePdProductDiscontinuedTypes = () => {
  const [data, setData] = useState<PdProductDiscontinuedTypesRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchDiscontinuedTypes = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await pdProductDiscontinuedTypesAPI.listDiscontinuedTypes();
      setData(result);
    } catch (err) {
      console.error('Error fetching discontinued types:', err);
      setError('ไม่สามารถดึงข้อมูลประเภทสินค้าที่เลิกผลิตได้');
    } finally {
      setLoading(false);
    }
  };

  const createDiscontinuedType = async (payload: PdProductDiscontinuedTypesUpsertPayload) => {
    setError(null);
    await pdProductDiscontinuedTypesAPI.createDiscontinuedType(payload);
    await fetchDiscontinuedTypes();
  };

  const updateDiscontinuedType = async (id: number, payload: PdProductDiscontinuedTypesUpsertPayload) => {
    setError(null);
    await pdProductDiscontinuedTypesAPI.updateDiscontinuedType(id, payload);
    await fetchDiscontinuedTypes();
  };

  const deleteDiscontinuedType = async (id: number) => {
    setError(null);
    await pdProductDiscontinuedTypesAPI.deleteDiscontinuedType(id);
    await fetchDiscontinuedTypes();
  };

  useEffect(() => {
    fetchDiscontinuedTypes();
  }, []);

  return {
    data,
    loading,
    error,
    refetch: fetchDiscontinuedTypes,
    createDiscontinuedType,
    updateDiscontinuedType,
    deleteDiscontinuedType,
  };
};
