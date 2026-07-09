import { DocContractStatusTypeUpsertUpsertPayload } from '@/regionAPI/doc/doc_contract_status_types/types';
import { useEffect, useState } from 'react';
import { docContractStatusTypeAPI } from './api';
import type { DocContractStatusTypeRecord, DocContractStatusTypeUpsertUpsertPayload } from './types';

export const useDocContractStatusType = () => {
  const [data, setData] = useState<DocContractStatusTypeRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchItems = async () => {
    setLoading(true);
    setError(null);
    try {
      setData(await docContractStatusTypeAPI.list());
    } catch (err) {
      console.error('Error fetching doc contract status types:', err);
      setError('Failed to fetch data');
    } finally {
      setLoading(false);
    }
  };

  const createItem = async (payload: DocContractStatusTypeUpsertUpsertPayload) => {
    try {
      await docContractStatusTypeAPI.create(payload);
      await fetchItems();
    } catch (err) {
      console.error('Error creating doc contract status type:', err);
      throw err;
    }
  };

  const updateItem = async (id: number, payload: DocContractStatusTypeUpsertUpsertPayload) => {
    try {
      await docContractStatusTypeAPI.update(id, payload);
      await fetchItems();
    } catch (err) {
      console.error('Error updating doc contract status type:', err);
      throw err;
    }
  };

  const deleteItem = async (id: number) => {
    try {
      await docContractStatusTypeAPI.delete(id);
      await fetchItems();
    } catch (err) {
      console.error('Error deleting doc contract status type:', err);
      throw err;
    }
  };

  useEffect(() => {
    fetchItems();
  }, []);

  return { data, loading, error, refetch: fetchItems, createItem, updateItem, deleteItem };
};
