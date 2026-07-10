// RegionAPI: Hook layer
// File: og\og_setup_finance_company\hook.ts
// Purpose: Wrap API calls with React state (data/loading/error) and CRUD helper methods.

import { useEffect, useState } from 'react';
import { financeCompanySetupAPI } from './api';
import type {
  OgSetupFinanceCompanyRecord,
  OgSetupFinanceCompanyUpsertUpsertPayload,
} from './types';

export const useFinanceCompanySetup = () => {
  const [data, setData] = useState<OgSetupFinanceCompanyRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchFinanceCompanySetup = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await financeCompanySetupAPI.listSetupFinanceCompany();
      setData(result);
    } catch (err) {
      console.error('Error fetching finance company setup:', err);
      setError('ไม่สามารถดึงข้อมูลบริษัทไฟแนนซ์ได้');
    } finally {
      setLoading(false);
    }
  };

  const createFinanceCompanySetup = async (formData: OgSetupFinanceCompanyUpsertUpsertPayload) => {
    setError(null);
    try {
      await financeCompanySetupAPI.createSetupFinanceCompany(formData);
      await fetchFinanceCompanySetup();
    } catch (err) {
      console.error('Error creating finance company setup:', err);
      throw err;
    }
  };

  const updateFinanceCompanySetup = async (
    id: number,
    formData: OgSetupFinanceCompanyUpsertUpsertPayload
  ) => {
    setError(null);
    try {
      await financeCompanySetupAPI.updateSetupFinanceCompany(id, formData);
      await fetchFinanceCompanySetup();
    } catch (err) {
      console.error('Error updating finance company setup:', err);
      throw err;
    }
  };

  const deleteFinanceCompanySetup = async (id: number) => {
    setError(null);
    try {
      await financeCompanySetupAPI.deleteSetupFinanceCompany(id);
      await fetchFinanceCompanySetup();
    } catch (err) {
      console.error('Error deleting finance company setup:', err);
      throw err;
    }
  };

  useEffect(() => {
    fetchFinanceCompanySetup();
  }, []);

  return {
    data,
    loading,
    error,
    refetch: fetchFinanceCompanySetup,
    createFinanceCompanySetup,
    updateFinanceCompanySetup,
    deleteFinanceCompanySetup,
  };
};
