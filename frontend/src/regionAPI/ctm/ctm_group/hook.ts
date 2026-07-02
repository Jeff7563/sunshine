import { useEffect, useState } from 'react';
import { ctmGroupAPI } from './api';
import type { CtmGroupRecord, CtmGroupUpsertPayload } from './types';

export const useCtmGroup = () => {
  const [data, setData] = useState<CtmGroupRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchItems = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await ctmGroupAPI.listGroups();
      setData(result);
      return result;
    } catch (err) {
      console.error('Error fetching data:', err);
      setError('ไม่สามารถดึงข้อมูลกลุ่มลูกค้าได้');
      return [];
    } finally {
      setLoading(false);
    }
  };

  const createGroup = async (payload: CtmGroupUpsertPayload) => {
    setError(null);
    try {
      const result = await ctmGroupAPI.createGroup(payload);
      await fetchItems();
      return result;
    } catch (err) {
      console.error('Error creating group:', err);
      setError('ไม่สามารถเพิ่มข้อมูลได้');
      throw err;
    }
  };

  const updateGroup = async (id: number, payload: CtmGroupUpsertPayload) => {
    setError(null);
    try {
      await ctmGroupAPI.updateGroup(id, payload);
      await fetchItems();
    } catch (err) {
      console.error('Error updating group:', err);
      setError('ไม่สามารถแก้ไขข้อมูลได้');
      throw err;
    }
  };

  const deleteGroup = async (id: number) => {
    setError(null);
    try {
      await ctmGroupAPI.deleteGroup(id);
      await fetchItems();
    } catch (err) {
      console.error('Error deleting group:', err);
      setError('ไม่สามารถลบข้อมูลได้');
      throw err;
    }
  };

  useEffect(() => {
    void fetchItems();
  }, []);

  return {
    data,
    loading,
    error,
    refetch: fetchItems,
    createGroup,
    updateGroup,
    deleteGroup,
  };
};
