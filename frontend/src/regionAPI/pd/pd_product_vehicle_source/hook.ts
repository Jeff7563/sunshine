import { ProductVehicleSourceRecord } from '@/regionAPI/pd/pd_product_vehicle_source/types';
// RegionAPI: Hook layer
// File: pd\pd_product_vehicle_source\hook.ts
// Purpose: Wrap API calls with React state (data/loading/error) and CRUD helper methods.

import { useEffect, useState } from 'react';
import { pdVehicleSourceAPI } from './api';
import type { PdVehicleSourceItemRecord, PdVehicleSourceUpsertPayload } from './types';

export const usePdVehicleSource = () => {
  const [data, setData] = useState<ProductVehicleSourceRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchAll = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await pdVehicleSourceAPI.list();
      setData(result);
    } catch (err) {
      console.error('Error fetching vehicle sources:', err);
      setError('ไม่สามารถดึงข้อมูลที่มาของรถได้');
    } finally {
      setLoading(false);
    }
  };

  const create = async (payload: PdVehicleSourceUpsertPayload) => {
    setError(null);
    const result = await pdVehicleSourceAPI.create(payload);
    await fetchAll();
    return result;
  };

  const update = async (id: number, payload: PdVehicleSourceUpsertPayload) => {
    setError(null);
    const result = await pdVehicleSourceAPI.update(id, payload);
    await fetchAll();
    return result;
  };

  const remove = async (id: number) => {
    setError(null);
    await pdVehicleSourceAPI.delete(id);
    await fetchAll();
  };

  useEffect(() => {
    fetchAll();
  }, []);

  return {
    data,
    loading,
    error,
    refetch: fetchAll,
    create,
    update,
    remove,
  };
};
