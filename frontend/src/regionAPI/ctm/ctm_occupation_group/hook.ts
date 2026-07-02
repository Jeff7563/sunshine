import { useEffect, useState } from 'react';
import { ctmOccupationGroupAPI } from './api';
import type { CtmOccupationGroupRecord, CtmOccupationGroupUpsertPayload } from './types';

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
      return result;
    } catch (err) {
      console.error('Error fetching data:', err);
      setError('Failed to fetch data');
      return [];
    } finally {
      setLoading(false);
    }
  };

  const createItem = async (payload: CtmOccupationGroupUpsertPayload) => {
    setError(null);
    try {
      const result = await ctmOccupationGroupAPI.createOccupationGroup(payload);
      await fetchItems();
      return result;
    } catch (err) {
      console.error('Error creating item:', err);
      setError('ไม่สามารถเพิ่มข้อมูลได้');
      throw err;
    }
  };

  const updateItem = async (id: number, payload: CtmOccupationGroupUpsertPayload) => {
    setError(null);
    try {
      await ctmOccupationGroupAPI.updateOccupationGroup(id, payload);
      await fetchItems();
    } catch (err) {
      console.error('Error updating item:', err);
      setError('ไม่สามารถแก้ไขข้อมูลได้');
      throw err;
    }
  };

  const deleteItem = async (id: number) => {
    setError(null);
    try {
      await ctmOccupationGroupAPI.deleteOccupationGroup(id);
      await fetchItems();
    } catch (err) {
      console.error('Error deleting item:', err);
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
    createItem,
    updateItem,
    deleteItem,
  };
};
