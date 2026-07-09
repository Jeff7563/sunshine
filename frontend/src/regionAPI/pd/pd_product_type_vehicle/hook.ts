import { PdProductTypeVehicleItemRecord } from '@/regionAPI/pd/pd_product_type_vehicle/types';
// RegionAPI: Hook layer
// File: pd\pd_product_type_vehicle\hook.ts
// Purpose: Wrap API calls with React state (data/loading/error) and CRUD helper methods.

import { useEffect, useState } from 'react';
import { pdProductTypeVehicleAPI } from './api';
import type { PdProductTypeVehicleItemRecord, PdProductTypeVehicleUpsertPayload } from './types';

export const usePdProductTypeVehicle = () => {
  const [data, setData] = useState<PdProductTypeVehicleItemRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchAll = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await pdProductTypeVehicleAPI.list();
      setData(result);
    } catch (err) {
      console.error('Error fetching product type vehicles:', err);
      setError('ไม่สามารถดึงข้อมูลกลุ่มประเภทสินค้ารถได้');
    } finally {
      setLoading(false);
    }
  };

  const create = async (payload: PdProductTypeVehicleUpsertPayload) => {
    setError(null);
    const result = await pdProductTypeVehicleAPI.create(payload);
    await fetchAll();
    return result;
  };

  const update = async (id: number, payload: PdProductTypeVehicleUpsertPayload) => {
    setError(null);
    const result = await pdProductTypeVehicleAPI.update(id, payload);
    await fetchAll();
    return result;
  };

  const remove = async (id: number) => {
    setError(null);
    await pdProductTypeVehicleAPI.delete(id);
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
