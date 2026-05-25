// RegionAPI: Hook layer
// File: ctm\ctm_nationality\hook.ts
// Purpose: Wrap API calls with React state (data/loading/error) and CRUD helper methods.

import { useEffect, useState } from 'react';
import { ctmNationalityAPI } from './api';
import type { CtmNationalityRecord, CtmNationalityUpsertPayload } from './types';

export const useCtmNationality = () => {
  const [data, setData] = useState<CtmNationalityRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchItems = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await ctmNationalityAPI.listNationalities();
      setData(result);
    } catch (err) {
      console.error('Error fetching customer nationalities:', err);
      setError('Failed to fetch data');
    } finally {
      setLoading(false);
    }
  };

  const createItem = async (formData: CtmNationalityUpsertPayload) => {
    setError(null);
    try {
      await ctmNationalityAPI.createNationality(formData);
      await fetchItems();
    } catch (err) {
      console.error('Error creating customer nationalities:', err);
      throw err;
    }
  };

  const updateItem = async (id: number, formData: CtmNationalityUpsertPayload) => {
    setError(null);
    try {
      await ctmNationalityAPI.updateNationality(id, formData);
      await fetchItems();
    } catch (err) {
      console.error('Error updating customer nationalities:', err);
      throw err;
    }
  };

  const deleteItem = async (id: number) => {
    setError(null);
    try {
      await ctmNationalityAPI.deleteNationality(id);
      await fetchItems();
    } catch (err) {
      console.error('Error deleting customer nationalities:', err);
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
