import { useEffect, useState } from 'react';
import { stSetWarehousesAPI } from './api';
import type { StSetWarehouseRecord, StSetWarehouseUpsertPayload } from './types';

export const useStSetWarehouses = () => {
  const [data, setData] = useState<StSetWarehouseRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await stSetWarehousesAPI.list();
      setData(result);
    } catch (err) {
      console.error('Error fetching set warehouses:', err);
      setError('ไม่สามารถดึงข้อมูลชุดคลังสินค้าได้');
    } finally {
      setLoading(false);
    }
  };

  const createData = async (payload: StSetWarehouseUpsertPayload) => {
    setError(null);
    await stSetWarehousesAPI.create(payload);
    await fetchData();
  };

  const updateData = async (id: number, payload: StSetWarehouseUpsertPayload) => {
    setError(null);
    await stSetWarehousesAPI.update(id, payload);
    await fetchData();
  };

  const deleteData = async (id: number) => {
    setError(null);
    await stSetWarehousesAPI.delete(id);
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
