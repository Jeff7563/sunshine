import { useState } from 'react';
import { bkPaymentAPI } from './api';
import type { BkPaymentFormData, BkPaymentRecord } from './types';

export const useBkPayment = () => {
  const [data, setData] = useState<BkPaymentRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const refetch = async () => {
    setLoading(true);
    setError(null);
    try {
      const rows = await bkPaymentAPI.list();
      setData(rows);
      return rows;
    } catch (err) {
      console.error('Error fetching payments:', err);
      setError('ไม่สามารถดึงข้อมูลการรับชำระได้');
      return [];
    } finally {
      setLoading(false);
    }
  };

  const create = async (form: BkPaymentFormData) => {
    const row = await bkPaymentAPI.create(form);
    await refetch();
    return row;
  };

  const update = async (id: number, form: BkPaymentFormData) => {
    const row = await bkPaymentAPI.update(id, form);
    await refetch();
    return row;
  };

  const remove = async (id: number) => {
    await bkPaymentAPI.delete(id);
    await refetch();
  };

  return { data, loading, error, refetch, create, update, delete: remove };
};
