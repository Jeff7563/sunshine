// RegionAPI: Hook layer
// File: ctm\ctm_party_type\hook.ts
// Purpose: Wrap API calls with React state (data/loading/error) and CRUD helper methods.

import { useEffect, useState } from 'react';
import { ctmPartyTypeAPI } from './api';
import type { CtmPartyTypeRecord, CtmPartyTypeUpsertPayload } from './types';

export const useCtmPartyType = () => {
  const [data, setData] = useState<CtmPartyTypeRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchItems = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await ctmPartyTypeAPI.listPartyTypes();
      setData(result);
    } catch (err) {
      console.error('Error fetching party types:', err);
      setError('Failed to fetch data');
    } finally {
      setLoading(false);
    }
  };

  const createItem = async (formData: CtmPartyTypeUpsertPayload) => {
    setError(null);
    try {
      await ctmPartyTypeAPI.createPartyType(formData);
      await fetchItems();
    } catch (err) {
      console.error('Error creating party type:', err);
      throw err;
    }
  };

  const updateItem = async (id: number, formData: CtmPartyTypeUpsertPayload) => {
    setError(null);
    try {
      await ctmPartyTypeAPI.updatePartyType(id, formData);
      await fetchItems();
    } catch (err) {
      console.error('Error updating party type:', err);
      throw err;
    }
  };

  const deleteItem = async (id: number) => {
    setError(null);
    try {
      await ctmPartyTypeAPI.deletePartyType(id);
      await fetchItems();
    } catch (err) {
      console.error('Error deleting party type:', err);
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
