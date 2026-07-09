// RegionAPI: Hook layer
// File: og\og_main_company\hook.ts
// Purpose: Wrap API calls with React state (data/loading/error) and CRUD helper methods.

import { useEffect, useState } from 'react';
import { companySetupAPI } from './api';
import type { OgMainCompanyRecord, OgMainCompanyUpsertUpsertPayload } from './types';

export const useCompanySetup = () => {
  const [data, setData] = useState<OgMainCompanyRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchCompanySetup = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await companySetupAPI.listSetupCompany();
      setData(result);
    } catch (err) {
      console.error('Error fetching company setup:', err);
      setError('ไม่สามารถดึงข้อมูลบริษัทได้');
    } finally {
      setLoading(false);
    }
  };

  const createCompanySetup = async (formData: OgMainCompanyUpsertUpsertPayload) => {
    setError(null);
    try {
      await companySetupAPI.createSetupCompany(formData);
      await fetchCompanySetup();
    } catch (err) {
      console.error('Error creating company setup:', err);
      throw err;
    }
  };

  const updateCompanySetup = async (id: number, formData: OgMainCompanyUpsertUpsertPayload) => {
    setError(null);
    try {
      await companySetupAPI.updateSetupCompany(id, formData);
      await fetchCompanySetup();
    } catch (err) {
      console.error('Error updating company setup:', err);
      throw err;
    }
  };

  const deleteCompanySetup = async (id: number) => {
    setError(null);
    try {
      await companySetupAPI.deleteSetupCompany(id);
      await fetchCompanySetup();
    } catch (err) {
      console.error('Error deleting company setup:', err);
      throw err;
    }
  };

  useEffect(() => {
    fetchCompanySetup();
  }, []);

  return {
    data,
    loading,
    error,
    refetch: fetchCompanySetup,
    createCompanySetup,
    updateCompanySetup,
    deleteCompanySetup,
  };
};
