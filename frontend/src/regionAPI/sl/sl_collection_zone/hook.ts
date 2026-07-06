import { useEffect, useState } from 'react';
import { slCollectionZoneAPI } from './api';
import type { SlCollectionZoneRecord, SlCollectionZoneFormData } from './types';

export const useSlCollectionZone = () => {
  const [data, setData] = useState<SlCollectionZoneRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchItems = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await slCollectionZoneAPI.getAll();
      setData(result);
      return result;
    } catch (err) {
      console.error('Error fetching data:', err);
      setError('ไม่สามารถดึงข้อมูลเขตบริหารหนี้ได้');
      return [];
    } finally {
      setLoading(false);
    }
  };

  const createItem = async (payload: SlCollectionZoneFormData) => {
    setError(null);
    try {
      const result = await slCollectionZoneAPI.create(payload);
      await fetchItems();
      return result;
    } catch (err) {
      console.error('Error creating item:', err);
      setError('ไม่สามารถเพิ่มข้อมูลได้');
      throw err;
    }
  };

  const updateItem = async (id: number, payload: SlCollectionZoneFormData) => {
    setError(null);
    try {
      await slCollectionZoneAPI.update(id, payload);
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
      await slCollectionZoneAPI.delete(id);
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

export { useSlCollectionZone as useCollectionZone };
