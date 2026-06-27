// RegionAPI: Hook layer
// File: ctm\ctm_education\hook.ts
// Purpose: Wrap API calls with React state (data/loading/error) and CRUD helper methods.

import { useEffect, useState } from 'react';
import { ctmEducationAPI } from './api';
import type { CtmEducationRecord, CtmEducationUpsertPayload } from './types';

export const useCtmEducation = () => {
  const [data, setData] = useState<CtmEducationRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchItems = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await ctmEducationAPI.listEducations();
      setData(result);
    } catch (err) {
      console.error('Error fetching customer educations:', err);
      setError('Failed to fetch data');
    } finally {
      setLoading(false);
    }
  };

  const createItem = async (formData: CtmEducationUpsertPayload) => {
    setError(null);
    try {
      await ctmEducationAPI.createEducation(formData);
      await fetchItems();
    } catch (err) {
      console.error('Error creating customer education:', err);
      throw err;
    }
  };

  const updateItem = async (id: number, formData: CtmEducationUpsertPayload) => {
    setError(null);
    try {
      await ctmEducationAPI.updateEducation(id, formData);
      await fetchItems();
    } catch (err) {
      console.error('Error updating customer education:', err);
      throw err;
    }
  };

  const deleteItem = async (id: number) => {
    setError(null);
    try {
      await ctmEducationAPI.deleteEducation(id);
      await fetchItems();
    } catch (err) {
      console.error('Error deleting customer education:', err);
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
