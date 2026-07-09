// RegionAPI: Hook layer
// File: vat\vat_config\hook.ts
// Purpose: Wrap API calls with React state (data/loading/error) and CRUD helper methods.

import { useEffect, useState } from 'react';
import { vatConfigAPI } from './api';
import type { VatConfigRecord, VatConfigUpsertUpsertPayload } from './types';

export const useVatConfig = () => {
  const [data, setData] = useState<VatConfigRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchVatConfig = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await vatConfigAPI.listVatConfig();
      setData(result);
    } catch (err) {
      console.error('Error fetching vat config:', err);
      setError('ไม่สามารถดึงข้อมูล VAT ได้');
    } finally {
      setLoading(false);
    }
  };

  const createVatConfig = async (formData: VatConfigUpsertUpsertPayload) => {
    setError(null);
    try {
      await vatConfigAPI.createVatConfig(formData);
      await fetchVatConfig();
    } catch (err) {
      console.error('Error creating vat config:', err);
      throw err;
    }
  };

  const updateVatConfig = async (id: number, formData: VatConfigUpsertUpsertPayload) => {
    setError(null);
    try {
      await vatConfigAPI.updateVatConfig(id, formData);
      await fetchVatConfig();
    } catch (err) {
      console.error('Error updating vat config:', err);
      throw err;
    }
  };

  const deleteVatConfig = async (id: number) => {
    setError(null);
    try {
      await vatConfigAPI.deleteVatConfig(id);
      await fetchVatConfig();
    } catch (err) {
      console.error('Error deleting vat config:', err);
      throw err;
    }
  };

  const restoreVatConfig = async (id: number) => {
    setError(null);
    try {
      await vatConfigAPI.restoreVatConfig(id);
      await fetchVatConfig();
    } catch (err) {
      console.error('Error restoring vat config:', err);
      throw err;
    }
  };

  useEffect(() => {
    fetchVatConfig();
  }, []);

  return {
    data,
    loading,
    error,
    refetch: fetchVatConfig,
    createVatConfig,
    updateVatConfig,
    deleteVatConfig,
    restoreVatConfig,
  };
};