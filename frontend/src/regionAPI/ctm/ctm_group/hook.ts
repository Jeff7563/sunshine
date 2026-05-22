// RegionAPI: Hook layer
// File: ctm\ctm_group\hook.ts
// Purpose: Wrap API calls with React state (data/loading/error) and CRUD helper methods.

import { useEffect, useState } from 'react';
import { ctmGroupAPI } from './api';
import type { CtmGroupRecord, CtmGroupUpsertPayload } from './types';

export const useCtmGroup = () => {
  const [data, setData] = useState<CtmGroupRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchGroups = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await ctmGroupAPI.listGroups();
      setData(result);
    } catch (err) {
      console.error('Error fetching customer groups:', err);
      setError('ไม่สามารถดึงข้อมูลกลุ่มลูกค้าได้');
    } finally {
      setLoading(false);
    }
  };

  const createGroup = async (formData: CtmGroupUpsertPayload) => {
    setError(null);
    try {
      await ctmGroupAPI.createGroup(formData);
      await fetchGroups();
    } catch (err) {
      console.error('Error creating customer group:', err);
      throw err;
    }
  };

  const updateGroup = async (id: number, formData: CtmGroupUpsertPayload) => {
    setError(null);
    try {
      await ctmGroupAPI.updateGroup(id, formData);
      await fetchGroups();
    } catch (err) {
      console.error('Error updating customer group:', err);
      throw err;
    }
  };

  const deleteGroup = async (id: number) => {
    setError(null);
    try {
      await ctmGroupAPI.deleteGroup(id);
      await fetchGroups();
    } catch (err) {
      console.error('Error deleting customer group:', err);
      throw err;
    }
  };

  useEffect(() => {
    fetchGroups();
  }, []);

  return {
    data,
    loading,
    error,
    refetch: fetchGroups,
    createGroup,
    updateGroup,
    deleteGroup,
  };
};
