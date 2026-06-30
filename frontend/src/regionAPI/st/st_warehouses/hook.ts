import { useEffect, useState } from 'react';
import { stWarehousesAPI } from './api';
import type { StWarehouseRecord, StWarehouseUpsertPayload } from './types';

export const useStWarehouses = () => {
  const [data, setData] = useState<StWarehouseRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await stWarehousesAPI.list();
      setData(result);
    } catch (err) {
      console.error('Error fetching warehouses:', err);
      setError('ไม่สามารถดึงข้อมูลคลังสินค้าได้');
    } finally {
      setLoading(false);
    }
  };

  const createData = async (payload: StWarehouseUpsertPayload) => {
    setError(null);
    await stWarehousesAPI.create(payload);
    await fetchData();
  };

  const updateData = async (id: number, payload: StWarehouseUpsertPayload) => {
    setError(null);
    await stWarehousesAPI.update(id, payload);
    await fetchData();
  };

  const deleteData = async (id: number) => {
    setError(null);
    await stWarehousesAPI.delete(id);
    await fetchData();
  };

  useEffect(() => {
    fetchData();
  }, []);

  return {
    data,
    loading,
    error,
    refetch: fetchData,
    createData,
    updateData,
    deleteData,
  };
};

/**
 * Alias ของ useStWarehouses ที่คืน data เป็น `items`
 * ใช้แทน legacy hook เดิม (features/.../warehouse/hooks/useSetupWarehouse)
 */
export const useSetupWarehouse = () => {
  const { data, loading, error, refetch } = useStWarehouses();
  return { items: data, loading, error, refetch };
};
