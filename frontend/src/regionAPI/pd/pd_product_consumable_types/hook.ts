// RegionAPI: Data hook
// File: pd\pd_product_consumable_types\hook.ts
// Purpose: Fetch/create/update/delete consumable types from API.
// Used by: หน้าประเภทของใช้สำนักงาน
//   @/features/parameters/setup-system/setup-office-supply-type/pages/OfficeSupplyTypePage.tsx
//   (via useOfficeSupplyTypePage)

import { useEffect, useState } from 'react';
import { pdProductConsumableTypesAPI } from './api';
import type { PdProductConsumableTypesRecord, PdProductConsumableTypesUpsertPayload } from './types';

export const usePdProductConsumableTypes = () => {
  const [data, setData] = useState<PdProductConsumableTypesRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchItems = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await pdProductConsumableTypesAPI.listConsumables();
      setData(result);
      return result;
    } catch (err) {
      console.error('Error fetching data:', err);
      setError('ไม่สามารถดึงข้อมูลประเภทของใช้สำนักงานได้');
      return [];
    } finally {
      setLoading(false);
    }
  };

  const createConsumable = async (payload: PdProductConsumableTypesUpsertPayload) => {
    setError(null);
    try {
      const result = await pdProductConsumableTypesAPI.createConsumable(payload);
      await fetchItems();
      return result;
    } catch (err) {
      console.error('Error creating consumable:', err);
      setError('ไม่สามารถเพิ่มข้อมูลได้');
      throw err;
    }
  };

  const updateConsumable = async (id: number, payload: PdProductConsumableTypesUpsertPayload) => {
    setError(null);
    try {
      await pdProductConsumableTypesAPI.updateConsumable(id, payload);
      await fetchItems();
    } catch (err) {
      console.error('Error updating consumable:', err);
      setError('ไม่สามารถแก้ไขข้อมูลได้');
      throw err;
    }
  };

  const deleteConsumable = async (id: number) => {
    setError(null);
    try {
      await pdProductConsumableTypesAPI.deleteConsumable(id);
      await fetchItems();
    } catch (err) {
      console.error('Error deleting consumable:', err);
      setError('ไม่สามารถลบข้อมูลได้');
      throw err;
    }
  };

  useEffect(() => {
    void fetchItems();
  }, []);

  return {
    data,
    loading,
    error,
    refetch: fetchItems,
    createConsumable,
    updateConsumable,
    deleteConsumable,
  };
};
