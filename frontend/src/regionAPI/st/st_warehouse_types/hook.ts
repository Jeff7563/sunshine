import { useEffect, useState } from 'react';
import { stWarehouseTypesAPI } from './api';
import type { StWarehouseTypeRecord, StWarehouseTypeUpsertPayload } from './types';

export const useStWarehouseTypes = () => {
  const [data, setData] = useState<StWarehouseTypeRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await stWarehouseTypesAPI.list();
      setData(result);
    } catch (err) {
      console.error('Error fetching warehouse types:', err);
      setError('ไม่สามารถดึงข้อมูลประเภทคลังได้');
    } finally {
      setLoading(false);
    }
  };

  const createData = async (payload: StWarehouseTypeUpsertPayload) => {
    setError(null);
    await stWarehouseTypesAPI.create(payload);
    await fetchData();
  };

  const updateData = async (id: number, payload: StWarehouseTypeUpsertPayload) => {
    setError(null);
    await stWarehouseTypesAPI.update(id, payload);
    await fetchData();
  };

  const deleteData = async (id: number) => {
    setError(null);
    await stWarehouseTypesAPI.delete(id);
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
