// RegionAPI: Hook layer
// File: ctm\ctm_income_range\hook.ts
// Purpose: Wrap API calls with React state (data/loading/error) and CRUD helper methods.

import { useEffect, useState } from 'react';
import { ctmIncomeRangeAPI } from './api';
import type { CtmIncomeRangeRecord, CtmIncomeRangeUpsertPayload } from './types';

export const useCtmIncomeRange = () => {
  const [data, setData] = useState<CtmIncomeRangeRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchItems = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await ctmIncomeRangeAPI.listIncomeRanges();
      setData(result);
    } catch (err) {
      console.error('Error fetching customer income ranges:', err);
      setError('Failed to fetch data');
    } finally {
      setLoading(false);
    }
  };

  const createItem = async (formData: CtmIncomeRangeUpsertPayload) => {
    setError(null);
    try {
      await ctmIncomeRangeAPI.createIncomeRange(formData);
      await fetchItems();
    } catch (err) {
      console.error('Error creating customer income ranges:', err);
      throw err;
    }
  };

  const updateItem = async (id: number, formData: CtmIncomeRangeUpsertPayload) => {
    setError(null);
    try {
      await ctmIncomeRangeAPI.updateIncomeRange(id, formData);
      await fetchItems();
    } catch (err) {
      console.error('Error updating customer income ranges:', err);
      throw err;
    }
  };

  const deleteItem = async (id: number) => {
    setError(null);
    try {
      await ctmIncomeRangeAPI.deleteIncomeRange(id);
      await fetchItems();
    } catch (err) {
      console.error('Error deleting customer income ranges:', err);
      throw err;
    }
  };

  useEffect(() => {
    fetchItems();
  }, []);

  return {
    data,
    loading,
    error,
    refetch: fetchItems,
    createItem,
    updateItem,
    deleteItem,
  };
};
