// RegionAPI: Hook layer
// File: og\og_vendor_company\hook.ts
// Purpose: Wrap API calls with React state (data/loading/error) and CRUD helper methods.

import { useEffect, useState } from 'react';
import { vendorCompanyAPI } from './api';
import type { OgVendorCompanyRecord, OgVendorCompanyUpsertUpsertPayload } from './types';

export const useVendorCompany = () => {
  const [data, setData] = useState<OgVendorCompanyRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchVendorCompanies = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await vendorCompanyAPI.listVendorCompany();
      setData(result);
    } catch (err) {
      console.error('Error fetching vendor companies:', err);
      setError('ไม่สามารถดึงข้อมูลผู้ขายได้');
    } finally {
      setLoading(false);
    }
  };

  const createVendorCompany = async (formData: OgVendorCompanyUpsertUpsertPayload) => {
    setError(null);
    try {
      await vendorCompanyAPI.createVendorCompany(formData);
      await fetchVendorCompanies();
    } catch (err) {
      console.error('Error creating vendor company:', err);
      throw err;
    }
  };

  const updateVendorCompany = async (id: number, formData: OgVendorCompanyUpsertUpsertPayload) => {
    setError(null);
    try {
      await vendorCompanyAPI.updateVendorCompany(id, formData);
      await fetchVendorCompanies();
    } catch (err) {
      console.error('Error updating vendor company:', err);
      throw err;
    }
  };

  const deleteVendorCompany = async (id: number) => {
    setError(null);
    try {
      await vendorCompanyAPI.deleteVendorCompany(id);
      await fetchVendorCompanies();
    } catch (err) {
      console.error('Error deleting vendor company:', err);
      throw err;
    }
  };

  useEffect(() => {
    fetchVendorCompanies();
  }, []);

  return {
    data,
    loading,
    error,
    refetch: fetchVendorCompanies,
    createVendorCompany,
    updateVendorCompany,
    deleteVendorCompany,
  };
};
