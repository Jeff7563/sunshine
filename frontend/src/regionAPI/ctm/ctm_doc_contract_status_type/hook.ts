// RegionAPI: Hook layer
// File: ctm\ctm_doc_contract_status_type\hook.ts
// Purpose: Wrap API calls with React state (data/loading/error) and CRUD helper methods.

import { useEffect, useState } from 'react';
import { ctmDocContractStatusTypeAPI } from './api';
import type { CtmDocContractStatusTypeRecord, CtmDocContractStatusTypeUpsertPayload } from './types';

export const useCtmDocContractStatusType = () => {
  const [data, setData] = useState<CtmDocContractStatusTypeRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchItems = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await ctmDocContractStatusTypeAPI.listDocContractStatusTypes();
      setData(result);
    } catch (err) {
      console.error('Error fetching customer doc contract status types:', err);
      setError('Failed to fetch data');
    } finally {
      setLoading(false);
    }
  };

  const createItem = async (formData: CtmDocContractStatusTypeUpsertPayload) => {
    setError(null);
    try {
      await ctmDocContractStatusTypeAPI.createDocContractStatusType(formData);
      await fetchItems();
    } catch (err) {
      console.error('Error creating customer doc contract status types:', err);
      throw err;
    }
  };

  const updateItem = async (id: number, formData: CtmDocContractStatusTypeUpsertPayload) => {
    setError(null);
    try {
      await ctmDocContractStatusTypeAPI.updateDocContractStatusType(id, formData);
      await fetchItems();
    } catch (err) {
      console.error('Error updating customer doc contract status types:', err);
      throw err;
    }
  };

  const deleteItem = async (id: number) => {
    setError(null);
    try {
      await ctmDocContractStatusTypeAPI.deleteDocContractStatusType(id);
      await fetchItems();
    } catch (err) {
      console.error('Error deleting customer doc contract status types:', err);
      throw err;
    }
  };

  useEffect(() => {
    fetchItems();
  }, []);

  return {
    data,
    loading,
    error,
    refetch: fetchItems,
    createItem,
    updateItem,
    deleteItem,
  };
};
