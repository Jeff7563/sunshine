// RegionAPI: Hook layer
// File: og\og_set_insurverse_company\hook.ts
// Purpose: Wrap API calls with React state (data/loading/error) and CRUD helper methods.

import { useEffect, useState } from 'react';
import { insurverseCompanyAPI } from './api';
import type { OgSetInsurverseCompanyRecord, OgSetInsurverseCompanyUpsertPayload } from './types';

export const useInsurverseCompany = () => {
  const [data, setData] = useState<OgSetInsurverseCompanyRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchInsurverseCompanies = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await insurverseCompanyAPI.listSetInsurverseCompany();
      setData(result);
    } catch (err) {
      console.error('Error fetching insurverse companies:', err);
      setError('ไม่สามารถดึงข้อมูลบริษัท Insurverse ได้');
    } finally {
      setLoading(false);
    }
  };

  const createInsurverseCompany = async (formData: OgSetInsurverseCompanyUpsertPayload) => {
    setError(null);
    try {
      await insurverseCompanyAPI.createSetInsurverseCompany(formData);
      await fetchInsurverseCompanies();
    } catch (err) {
      console.error('Error creating insurverse company:', err);
      throw err;
    }
  };

  const updateInsurverseCompany = async (id: number, formData: OgSetInsurverseCompanyUpsertPayload) => {
    setError(null);
    try {
      await insurverseCompanyAPI.updateSetInsurverseCompany(id, formData);
      await fetchInsurverseCompanies();
    } catch (err) {
      console.error('Error updating insurverse company:', err);
      throw err;
    }
  };

  const deleteInsurverseCompany = async (id: number) => {
    setError(null);
    try {
      await insurverseCompanyAPI.deleteSetInsurverseCompany(id);
      await fetchInsurverseCompanies();
    } catch (err) {
      console.error('Error deleting insurverse company:', err);
      throw err;
    }
  };

  useEffect(() => {
    fetchInsurverseCompanies();
  }, []);

  return {
    data,
    loading,
    error,
    refetch: fetchInsurverseCompanies,
    createInsurverseCompany,
    updateInsurverseCompany,
    deleteInsurverseCompany,
  };
};
