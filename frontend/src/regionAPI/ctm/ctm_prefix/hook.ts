// RegionAPI: Hook layer
// File: ctm\ctm_prefix\hook.ts
// Purpose: Wrap API calls with React state (data/loading/error) and CRUD helper methods.

import { useEffect, useState } from 'react';
import { ctmPrefixAPI } from './api';
import type { CtmPrefixRecord, CtmPrefixUpsertPayload } from './types';

export const useCtmPrefix = () => {
  const [data, setData] = useState<CtmPrefixRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchPrefixes = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await ctmPrefixAPI.listPrefixes();
      setData(result);
    } catch (err) {
      console.error('Error fetching customer prefixes:', err);
      setError('ไม่สามารถดึงข้อมูลคำนำหน้าชื่อได้');
    } finally {
      setLoading(false);
    }
  };

  const createPrefix = async (formData: CtmPrefixUpsertPayload) => {
    setError(null);
    try {
      await ctmPrefixAPI.createPrefix(formData);
      await fetchPrefixes();
    } catch (err) {
      console.error('Error creating customer prefix:', err);
      throw err;
    }
  };

  const updatePrefix = async (id: number, formData: CtmPrefixUpsertPayload) => {
    setError(null);
    try {
      await ctmPrefixAPI.updatePrefix(id, formData);
      await fetchPrefixes();
    } catch (err) {
      console.error('Error updating customer prefix:', err);
      throw err;
    }
  };

  const deletePrefix = async (id: number) => {
    setError(null);
    try {
      await ctmPrefixAPI.deletePrefix(id);
      await fetchPrefixes();
    } catch (err) {
      console.error('Error deleting customer prefix:', err);
      throw err;
    }
  };

  useEffect(() => {
    fetchPrefixes();
  }, []);

  return {
    data,
    loading,
    error,
    refetch: fetchPrefixes,
    createPrefix,
    updatePrefix,
    deletePrefix,
  };
};
