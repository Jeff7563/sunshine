// RegionAPI: Hook layer
// File: ctm\ctm_occupation_group\hook.ts
// Purpose: Wrap API calls with React state (data/loading/error) and CRUD helper methods.

import { useEffect, useState } from 'react';
import { ctmOccupationGroupAPI } from './api';
import type {
  CtmOccupationGroupRecord,
  CtmOccupationGroupUpsertPayload,
} from './types';

export const useCtmOccupationGroup = () => {
  const [data, setData] = useState<CtmOccupationGroupRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchItems = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await ctmOccupationGroupAPI.listOccupationGroups();
      setData(result);
    } catch (err) {
      console.error('Error fetching customer occupation groups:', err);
      setError('Failed to fetch data');
    } finally {
      setLoading(false);
    }
  };

  const createItem = async (
    formData: CtmOccupationGroupUpsertPayload,
  ): Promise<CtmOccupationGroupRecord> => {
    setError(null);
    try {
      const created = await ctmOccupationGroupAPI.createOccupationGroup(formData);
      await fetchItems();
      return created;
    } catch (err) {
      console.error('Error creating customer occupation group:', err);
      throw err;
    }
  };

  const updateItem = async (
    id: number,
    formData: CtmOccupationGroupUpsertPayload,
  ) => {
    setError(null);
    try {
      await ctmOccupationGroupAPI.updateOccupationGroup(id, formData);
      await fetchItems();
    } catch (err) {
      console.error('Error updating customer occupation group:', err);
      throw err;
    }
  };

  const deleteItem = async (id: number) => {
    setError(null);
    try {
      await ctmOccupationGroupAPI.deleteOccupationGroup(id);
      await fetchItems();
    } catch (err) {
      console.error('Error deleting customer occupation group:', err);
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
