// RegionAPI: Hook layer
// File: pd\pd_product_setup_transmission\hook.ts
// Purpose: Wrap API calls with React state (data/loading/error) and CRUD helper methods.

import { useEffect, useState } from 'react';
import { pdProductTransmissionAPI } from './api';
import type {
  PdProductTransmissionRecord,
  PdProductTransmissionUpsertPayload,
} from './types';

export const usePdProductTransmission = () => {
  const [data, setData] = useState<PdProductTransmissionRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchTransmissions = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await pdProductTransmissionAPI.listTransmissions();
      setData(result);
    } catch (err) {
      console.error('Error fetching transmissions:', err);
      setError('ไม่สามารถดึงข้อมูล transmission ได้');
    } finally {
      setLoading(false);
    }
  };

  const createTransmission = async (
    payload: PdProductTransmissionUpsertPayload,
  ) => {
    setError(null);
    await pdProductTransmissionAPI.createTransmission(payload);
    await fetchTransmissions();
  };

  const updateTransmission = async (
    id: number,
    payload: PdProductTransmissionUpsertPayload,
  ) => {
    setError(null);
    await pdProductTransmissionAPI.updateTransmission(id, payload);
    await fetchTransmissions();
  };

  const deleteTransmission = async (id: number) => {
    setError(null);
    await pdProductTransmissionAPI.deleteTransmission(id);
    await fetchTransmissions();
  };

  useEffect(() => {
    fetchTransmissions();
  }, []);

  return {
    data,
    loading,
    error,
    refetch: fetchTransmissions,
    createTransmission,
    updateTransmission,
    deleteTransmission,
  };
};
