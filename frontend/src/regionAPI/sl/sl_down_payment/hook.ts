import { useEffect, useState } from 'react';
import { slDownPaymentAPI } from './api';
import type { SlDownPaymentRecord, SlDownPaymentUpsertPayload } from './types';

export const useSlDownPayment = () => {
  const [data, setData] = useState<SlDownPaymentRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await slDownPaymentAPI.list();
      setData(result);
    } catch (err) {
      console.error('Error fetching down payments:', err);
      setError('ไม่สามารถดึงข้อมูลเงินดาวน์ได้');
    } finally {
      setLoading(false);
    }
  };

  const createData = async (payload: SlDownPaymentUpsertPayload) => {
    setError(null);
    await slDownPaymentAPI.create(payload);
    await fetchData();
  };

  const updateData = async (id: number, payload: SlDownPaymentUpsertPayload) => {
    setError(null);
    await slDownPaymentAPI.update(id, payload);
    await fetchData();
  };

  const deleteData = async (id: number) => {
    setError(null);
    await slDownPaymentAPI.delete(id);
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
