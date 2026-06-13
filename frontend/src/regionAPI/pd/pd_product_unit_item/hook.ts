// RegionAPI: Hook layer
// File: pd\pd_product_unit_item\hook.ts
// Purpose: Wrap API calls with React state (data/loading/error) and CRUD helper methods.

import { useEffect, useState } from 'react';
import { pdProductUnitItemAPI } from './api';
import type { PdProductUnitItemRecord, PdProductUnitItemUpsertPayload } from './types';

export const usePdProductUnitItem = () => {
  const [data, setData] = useState<PdProductUnitItemRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchUnitItems = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await pdProductUnitItemAPI.listUnitItems();
      setData(result);
    } catch (err) {
      console.error('Error fetching unit items:', err);
      setError('ไม่สามารถดึงข้อมูลหน่วยนับได้');
    } finally {
      setLoading(false);
    }
  };

  const createUnitItem = async (payload: PdProductUnitItemUpsertPayload) => {
    setError(null);
    await pdProductUnitItemAPI.createUnitItem(payload);
    await fetchUnitItems();
  };

  const updateUnitItem = async (id: number, payload: PdProductUnitItemUpsertPayload) => {
    setError(null);
    await pdProductUnitItemAPI.updateUnitItem(id, payload);
    await fetchUnitItems();
  };

  const deleteUnitItem = async (id: number) => {
    setError(null);
    await pdProductUnitItemAPI.deleteUnitItem(id);
    await fetchUnitItems();
  };

  useEffect(() => {
    fetchUnitItems();
  }, []);

  return {
    data,
    loading,
    error,
    refetch: fetchUnitItems,
    createUnitItem,
    updateUnitItem,
    deleteUnitItem,
  };
};
