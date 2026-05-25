// RegionAPI: Hook layer
// File: ctm\ctm_career\hook.ts
// Purpose: Wrap API calls with React state (data/loading/error) and CRUD helper methods.

import { useEffect, useState } from 'react';
import { ctmCareerAPI } from './api';
import type { CtmCareerRecord, CtmCareerUpsertPayload } from './types';

export const useCtmCareer = () => {
  const [data, setData] = useState<CtmCareerRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchItems = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await ctmCareerAPI.listCareers();
      setData(result);
    } catch (err) {
      console.error('Error fetching customer careers:', err);
      setError('Failed to fetch data');
    } finally {
      setLoading(false);
    }
  };

  const createItem = async (formData: CtmCareerUpsertPayload) => {
    setError(null);
    try {
      await ctmCareerAPI.createCareer(formData);
      await fetchItems();
    } catch (err) {
      console.error('Error creating customer careers:', err);
      throw err;
    }
  };

  const updateItem = async (id: number, formData: CtmCareerUpsertPayload) => {
    setError(null);
    try {
      await ctmCareerAPI.updateCareer(id, formData);
      await fetchItems();
    } catch (err) {
      console.error('Error updating customer careers:', err);
      throw err;
    }
  };

  const deleteItem = async (id: number) => {
    setError(null);
    try {
      await ctmCareerAPI.deleteCareer(id);
      await fetchItems();
    } catch (err) {
      console.error('Error deleting customer careers:', err);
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
