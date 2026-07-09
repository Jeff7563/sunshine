// RegionAPI: Hook layer
// File: og\og_prefixes_company\hook.ts
// Purpose: Wrap API calls with React state (data/loading/error) and CRUD helper methods.

import { useEffect, useState } from 'react';
import { ogPrefixesCompanyAPI } from './api';
import type { OgPrefixesCompanyRecord, OgPrefixesCompanyUpsertUpsertPayload } from './types';

export const useOgPrefixesCompany = () => {
  const [data, setData] = useState<OgPrefixesCompanyRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchPrefixesCompany = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await ogPrefixesCompanyAPI.listPrefixesCompany();
      setData(result);
    } catch (err) {
      console.error('Error fetching prefixes company:', err);
      setError('ไม่สามารถดึงข้อมูลคำนำหน้าบริษัทได้');
    } finally {
      setLoading(false);
    }
  };

  const createPrefixesCompany = async (formData: OgPrefixesCompanyUpsertUpsertPayload) => {
    setError(null);
    try {
      await ogPrefixesCompanyAPI.createPrefixesCompany(formData);
      await fetchPrefixesCompany();
    } catch (err) {
      console.error('Error creating prefixes company:', err);
      throw err;
    }
  };

  const updatePrefixesCompany = async (id: number, formData: OgPrefixesCompanyUpsertUpsertPayload) => {
    setError(null);
    try {
      await ogPrefixesCompanyAPI.updatePrefixesCompany(id, formData);
      await fetchPrefixesCompany();
    } catch (err) {
      console.error('Error updating prefixes company:', err);
      throw err;
    }
  };

  const deletePrefixesCompany = async (id: number) => {
    setError(null);
    try {
      await ogPrefixesCompanyAPI.deletePrefixesCompany(id);
      await fetchPrefixesCompany();
    } catch (err) {
      console.error('Error deleting prefixes company:', err);
      throw err;
    }
  };

  useEffect(() => {
    fetchPrefixesCompany();
  }, []);

  return {
    data,
    loading,
    error,
    refetch: fetchPrefixesCompany,
    createPrefixesCompany,
    updatePrefixesCompany,
    deletePrefixesCompany,
  };
};
