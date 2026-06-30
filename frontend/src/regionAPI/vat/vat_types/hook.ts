// RegionAPI: Hook layer
// File: vat\vat_types\hook.ts
// Purpose: Wrap API calls with React state (data/loading/error) and CRUD helper methods.

import { useEffect, useState } from 'react';
import { vatTypesAPI } from './api';
import type { VatTypesRecord, VatTypesUpsertPayload } from './types';

export const useVatTypes = () => {
  const [data, setData] = useState<VatTypesRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchVatTypes = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await vatTypesAPI.listVatTypes();
      setData(result);
    } catch (err) {
      console.error('Error fetching vat types:', err);
      setError('ไม่สามารถดึงข้อมูลประเภท VAT ได้');
    } finally {
      setLoading(false);
    }
  };

  const createVatType = async (formData: VatTypesUpsertPayload) => {
    setError(null);
    try {
      await vatTypesAPI.createVatType(formData);
      await fetchVatTypes();
    } catch (err) {
      console.error('Error creating vat type:', err);
      throw err;
    }
  };

  const updateVatType = async (id: number, formData: VatTypesUpsertPayload) => {
    setError(null);
    try {
      await vatTypesAPI.updateVatType(id, formData);
      await fetchVatTypes();
    } catch (err) {
      console.error('Error updating vat type:', err);
      throw err;
    }
  };

  const deleteVatType = async (id: number) => {
    setError(null);
    try {
      await vatTypesAPI.deleteVatType(id);
      await fetchVatTypes();
    } catch (err) {
      console.error('Error deleting vat type:', err);
      throw err;
    }
  };

  useEffect(() => {
    fetchVatTypes();
  }, []);

  return {
    data,
    loading,
    error,
    refetch: fetchVatTypes,
    createVatType,
    updateVatType,
    deleteVatType,
  };
};
