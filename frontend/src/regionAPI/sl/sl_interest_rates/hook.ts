import { SlInterestRatesUpsertPayload } from '@/regionAPI/sl/sl_interest_rates/types';
// RegionAPI: Hook layer
// File: sl\sl_interest_rates\hook.ts

import { useEffect, useState } from 'react';
import { slInterestRateAPI } from './api';
import type { SlInterestRateRecord, CreateInterestRateUpsertPayload } from './types';

export const useSlInterestRates = () => {
  const [data, setData] = useState<SlInterestRateRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchRates = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await slInterestRateAPI.listRates();
      setData(result);
    } catch (err) {
      console.error('Error fetching interest rates:', err);
      setError('ไม่สามารถดึงข้อมูลอัตราดอกเบี้ยได้');
    } finally {
      setLoading(false);
    }
  };

  const createRate = async (payload: SlInterestRatesUpsertPayload) => {
    setError(null);
    await slInterestRateAPI.createRate(payload);
    await fetchRates();
  };

  const updateRate = async (id: number, payload: SlInterestRatesUpsertPayload) => {
    setError(null);
    await slInterestRateAPI.updateRate(id, payload);
    await fetchRates();
  };

  const deleteRate = async (id: number) => {
    setError(null);
    await slInterestRateAPI.deleteRate(id);
    await fetchRates();
  };

  useEffect(() => {
    fetchRates();
  }, []);

  return {
    data,
    loading,
    error,
    refetch: fetchRates,
    createRate,
    updateRate,
    deleteRate,
  };
};
