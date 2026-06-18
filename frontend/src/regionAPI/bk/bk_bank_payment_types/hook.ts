// RegionAPI: Hook layer
// File: bk\bk_bank_payment_types\hook.ts
// Purpose: Wrap API calls with React state (data/loading/error).

import { useEffect, useState } from 'react';
import { bkBankPaymentTypeAPI } from './api';
import type { BkBankPaymentTypeRecord } from './types';

export const useBkBankPaymentType = () => {
  const [data, setData] = useState<BkBankPaymentTypeRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchBkBankPaymentType = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await bkBankPaymentTypeAPI.listBkBankPaymentType();
      setData(result);
    } catch (err) {
      console.error('Error fetching bk bank payment type:', err);
      setError('ไม่สามารถดึงข้อมูลประเภทการชำระเงินได้');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBkBankPaymentType();
  }, []);

  return {
    data,
    loading,
    error,
    refetch: fetchBkBankPaymentType,
  };
};
