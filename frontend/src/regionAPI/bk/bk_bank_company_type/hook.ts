// RegionAPI: Hook layer
// File: bk\bk_bank_company_type\hook.ts
// Purpose: Wrap API calls with React state (data/loading/error) and CRUD helper methods.

import { useEffect, useState } from 'react';
import { bkBankCompanyTypeAPI } from './api';
import type { BkBankCompanyTypeRecord, BkBankCompanyTypeUpsertPayload } from './types';

export const useBkBankCompanyType = () => {
  const [data, setData] = useState<BkBankCompanyTypeRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchBkBankCompanyType = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await bkBankCompanyTypeAPI.listBkBankCompanyType();
      setData(result);
    } catch (err) {
      console.error('Error fetching bk bank company type:', err);
      setError('ไม่สามารถดึงข้อมูลประเภทบริษัทธนาคารได้');
    } finally {
      setLoading(false);
    }
  };

  const createBkBankCompanyType = async (formData: BkBankCompanyTypeUpsertPayload) => {
    setError(null);
    try {
      await bkBankCompanyTypeAPI.createBkBankCompanyType(formData);
      await fetchBkBankCompanyType();
    } catch (err) {
      console.error('Error creating bk bank company type:', err);
      throw err;
    }
  };

  const updateBkBankCompanyType = async (id: number, formData: BkBankCompanyTypeUpsertPayload) => {
    setError(null);
    try {
      await bkBankCompanyTypeAPI.updateBkBankCompanyType(id, formData);
      await fetchBkBankCompanyType();
    } catch (err) {
      console.error('Error updating bk bank company type:', err);
      throw err;
    }
  };

  const deleteBkBankCompanyType = async (id: number) => {
    setError(null);
    try {
      await bkBankCompanyTypeAPI.deleteBkBankCompanyType(id);
      await fetchBkBankCompanyType();
    } catch (err) {
      console.error('Error deleting bk bank company type:', err);
      throw err;
    }
  };

  const restoreBkBankCompanyType = async (id: number) => {
    setError(null);
    try {
      await bkBankCompanyTypeAPI.restoreBkBankCompanyType(id);
      await fetchBkBankCompanyType();
    } catch (err) {
      console.error('Error restoring bk bank company type:', err);
      throw err;
    }
  };

  useEffect(() => {
    fetchBkBankCompanyType();
  }, []);

  return {
    data,
    loading,
    error,
    refetch: fetchBkBankCompanyType,
    createBkBankCompanyType,
    updateBkBankCompanyType,
    deleteBkBankCompanyType,
    restoreBkBankCompanyType,
  };
};