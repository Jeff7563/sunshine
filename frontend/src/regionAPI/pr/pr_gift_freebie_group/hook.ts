import { useCallback, useEffect, useState } from 'react';
import type { FreebieGroupFormData, FreebieGroupItem } from './types';

let nextId = 1;

const toItem = (form: FreebieGroupFormData, id: number): FreebieGroupItem => ({
  id,
  group_id: id,
  group_code: form.group_code,
  group_name: form.group_name,
  group_remark: form.group_remark,
  is_active: form.is_active,
  isActive: form.is_active,
});

export const usePrGiftFreebieGroup = () => {
  const [data, setData] = useState<FreebieGroupItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchItems = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setData([]);
    } catch (err) {
      console.error('Failed to load freebie groups:', err);
      setError('ไม่สามารถดึงข้อมูลกลุ่มของแถมได้');
    } finally {
      setLoading(false);
    }
  }, []);

  const createItem = async (payload: FreebieGroupFormData) => {
    const id = nextId++;
    setData((prev) => [...prev, toItem(payload, id)]);
  };

  const updateItem = async (id: number, payload: FreebieGroupFormData) => {
    setData((prev) => prev.map((item) => (item.group_id === id ? toItem(payload, id) : item)));
  };

  const deleteItem = async (id: number) => {
    setData((prev) => prev.filter((item) => item.group_id !== id));
  };

  useEffect(() => {
    void fetchItems();
  }, [fetchItems]);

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

export { usePrGiftFreebieGroup as useFreebieGroup };
