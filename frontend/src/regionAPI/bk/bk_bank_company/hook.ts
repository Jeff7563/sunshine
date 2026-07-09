// RegionAPI: Hook layer
// File: bk\bk_bank_company\hook.ts
// Purpose: Wrap API calls with React state (data/loading/error) and CRUD helper methods.

import { useEffect, useState } from 'react';
import { BkBankCompanyAPI } from './api';
import type { BkBankCompanyRecord, BkBankCompanyUpsertUpsertPayload } from './types';

export const useBkBankCompany = () => {
  const [data, setData] = useState<BkBankCompanyRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchBkBankCompany = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await BkBankCompanyAPI.listBkBankCompany();
      setData(result);
    } catch (err) {
      console.error('Error fetching bk bank company type:', err);
      setError('ไม่สามารถดึงข้อมูลประเภทบริษัทธนาคารได้');
    } finally {
      setLoading(false);
    }
  };

  const createBkBankCompany = async (formData: BkBankCompanyUpsertUpsertPayload) => {
    setError(null);
    try {
      await BkBankCompanyAPI.createBkBankCompany(formData);
      await fetchBkBankCompany();
    } catch (err) {
      console.error('Error creating bk bank company type:', err);
      throw err;
    }
  };

  const updateBkBankCompany = async (id: number, formData: BkBankCompanyUpsertUpsertPayload) => {
    setError(null);
    try {
      await BkBankCompanyAPI.updateBkBankCompany(id, formData);
      await fetchBkBankCompany();
    } catch (err) {
      console.error('Error updating bk bank company type:', err);
      throw err;
    }
  };

  const deleteBkBankCompany = async (id: number) => {
    setError(null);
    try {
      await BkBankCompanyAPI.deleteBkBankCompany(id);
      await fetchBkBankCompany();
    } catch (err) {
      console.error('Error deleting bk bank company type:', err);
      throw err;
    }
  };

  const restoreBkBankCompany = async (id: number) => {
    setError(null);
    try {
      await BkBankCompanyAPI.restoreBkBankCompany(id);
      await fetchBkBankCompany();
    } catch (err) {
      console.error('Error restoring bk bank company type:', err);
      throw err;
    }
  };

  useEffect(() => {
    fetchBkBankCompany();
  }, []);

  return {
    data,
    loading,
    error,
    refetch: fetchBkBankCompany,
    createBkBankCompany,
    updateBkBankCompany,
    deleteBkBankCompany,
    restoreBkBankCompany,
  };
};
