// RegionAPI: Hook layer
// File: ctm\ctm_age_range\hook.ts
// Purpose: Wrap API calls with React state (data/loading/error) and CRUD helper methods.

import { useEffect, useState } from 'react';
import { ctmAgeRangeAPI } from './api';
import type { CtmAgeRangeRecord, CtmAgeRangeUpsertPayload } from './types';

export const useCtmAgeRange = () => {
  const [data, setData] = useState<CtmAgeRangeRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchItems = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await ctmAgeRangeAPI.listAgeRanges();
      setData(result);
    } catch (err) {
      console.error('Error fetching customer age ranges:', err);
      setError('Failed to fetch data');
    } finally {
      setLoading(false);
    }
  };

  const createItem = async (formData: CtmAgeRangeUpsertPayload) => {
    setError(null);
    try {
      await ctmAgeRangeAPI.createAgeRange(formData);
      await fetchItems();
    } catch (err) {
      console.error('Error creating customer age ranges:', err);
      throw err;
    }
  };

  const updateItem = async (id: number, formData: CtmAgeRangeUpsertPayload) => {
    setError(null);
    try {
      await ctmAgeRangeAPI.updateAgeRange(id, formData);
      await fetchItems();
    } catch (err) {
      console.error('Error updating customer age ranges:', err);
      throw err;
    }
  };

  const deleteItem = async (id: number) => {
    setError(null);
    try {
      await ctmAgeRangeAPI.deleteAgeRange(id);
      await fetchItems();
    } catch (err) {
      console.error('Error deleting customer age ranges:', err);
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
