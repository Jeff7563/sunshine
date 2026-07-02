import { useCallback, useEffect, useState } from 'react';
import type { FreebieTypeFormData, FreebieTypeItem } from './types';

let nextId = 1;

const toItem = (form: FreebieTypeFormData, id: number): FreebieTypeItem => ({
  id,
  type_id: id,
  type_code: form.type_code,
  type_name: form.type_name,
  type_remark: form.type_remark,
  is_active: form.is_active,
  isActive: form.is_active,
});

export const usePrGiftFreebieType = () => {
  const [data, setData] = useState<FreebieTypeItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchItems = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setData([]);
    } catch (err) {
      console.error('Failed to load freebie types:', err);
      setError('ไม่สามารถดึงข้อมูลประเภทของแถมได้');
    } finally {
      setLoading(false);
    }
  }, []);

  const createItem = async (payload: FreebieTypeFormData) => {
    const id = nextId++;
    setData((prev) => [...prev, toItem(payload, id)]);
  };

  const updateItem = async (id: number, payload: FreebieTypeFormData) => {
    setData((prev) => prev.map((item) => (item.type_id === id ? toItem(payload, id) : item)));
  };

  const deleteItem = async (id: number) => {
    setData((prev) => prev.filter((item) => item.type_id !== id));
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

export { usePrGiftFreebieType as useFreebieType };
