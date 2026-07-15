import { useCallback, useEffect, useState } from 'react';
import type { AccessoryTypeFormData, AccessoryTypeItem } from './types';

let nextId = 1;

const toItem = (form: AccessoryTypeFormData, id: number): AccessoryTypeItem => ({
  id,
  type_id: id,
  type_code: form.type_code,
  type_name: form.type_name,
  type_group: form.type_group,
  type_remark: form.type_remark,
  is_active: form.is_active,
  isActive: form.is_active,
});

export const usePrGiftAccessoryType = () => {
  const [data, setData] = useState<AccessoryTypeItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchItems = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      // Replace with actual API call when backend is ready
      setData([]);
    } catch (err) {
      console.error('Failed to load accessory types:', err);
      setError('ไม่สามารถดึงข้อมูลประเภทอุปกรณ์ได้');
    } finally {
      setLoading(false);
    }
  }, []);

  const createItem = async (payload: AccessoryTypeFormData) => {
    const id = nextId++;
    setData((prev) => [...prev, toItem(payload, id)]);
  };

  const updateItem = async (id: number, payload: AccessoryTypeFormData) => {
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

export { usePrGiftAccessoryType as useAccessoryType };
