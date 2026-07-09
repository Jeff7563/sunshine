import { SlPenaltyRatesUpsertPayload } from '@/regionAPI/sl/sl_penalty_rates/types';
// RegionAPI: Hook layer
// File: sl\sl_penalty_rates\hook.ts

import { useEffect, useState } from 'react';
import { slPenaltyRateAPI } from './api';
import type { SlPenaltyRateRecord, CreatePenaltyRateUpsertPayload } from './types';

export const useSlPenaltyRates = () => {
  const [data, setData] = useState<SlPenaltyRateRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchRates = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await slPenaltyRateAPI.listRates();
      setData(result);
    } catch (err) {
      console.error('Error fetching penalty rates:', err);
      setError('ไม่สามารถดึงข้อมูลอัตราเบี้ยปรับได้');
    } finally {
      setLoading(false);
    }
  };

  const createRate = async (payload: SlPenaltyRatesUpsertPayload) => {
    setError(null);
    await slPenaltyRateAPI.createRate(payload);
    await fetchRates();
  };

  const updateRate = async (id: number, payload: SlPenaltyRatesUpsertPayload) => {
    setError(null);
    await slPenaltyRateAPI.updateRate(id, payload);
    await fetchRates();
  };

  const deleteRate = async (id: number) => {
    setError(null);
    await slPenaltyRateAPI.deleteRate(id);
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
