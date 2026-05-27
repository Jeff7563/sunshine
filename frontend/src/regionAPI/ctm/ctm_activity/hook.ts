// RegionAPI: Hook layer
// File: ctm\ctm_activity\hook.ts
// Purpose: Wrap API calls with React state (data/loading/error) and CRUD helper methods.

import { useEffect, useState } from 'react';
import { ctmActivityAPI } from './api';
import type { CtmActivityRecord, CtmActivityUpsertPayload } from './types';

export const useCtmActivity = () => {
  const [data, setData] = useState<CtmActivityRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchItems = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await ctmActivityAPI.listActivities();
      setData(result);
    } catch (err) {
      console.error('Error fetching customer activities:', err);
      setError('Failed to fetch data');
    } finally {
      setLoading(false);
    }
  };

  const createItem = async (formData: CtmActivityUpsertPayload) => {
    setError(null);
    try {
      await ctmActivityAPI.createActivity(formData);
      await fetchItems();
    } catch (err) {
      console.error('Error creating customer activities:', err);
      throw err;
    }
  };

  const updateItem = async (id: number, formData: CtmActivityUpsertPayload) => {
    setError(null);
    try {
      await ctmActivityAPI.updateActivity(id, formData);
      await fetchItems();
    } catch (err) {
      console.error('Error updating customer activities:', err);
      throw err;
    }
  };

  const deleteItem = async (id: number) => {
    setError(null);
    try {
      await ctmActivityAPI.deleteActivity(id);
      await fetchItems();
    } catch (err) {
      console.error('Error deleting customer activities:', err);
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
