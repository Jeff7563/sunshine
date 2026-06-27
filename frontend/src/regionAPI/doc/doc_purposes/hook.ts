import { useEffect, useState } from 'react';
import { docPurposeAPI } from './api';
import type { DocPurposeRecord, DocPurposePayload } from './types';

export const useDocPurposes = () => {
  const [data, setData] = useState<DocPurposeRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchItems = async () => {
    setLoading(true);
    setError(null);
    try {
      setData(await docPurposeAPI.list());
    } catch (err) {
      console.error('Error fetching doc purposes:', err);
      setError('Failed to fetch data');
    } finally {
      setLoading(false);
    }
  };

  const createItem = async (payload: DocPurposePayload) => {
    await docPurposeAPI.create(payload);
    await fetchItems();
  };

  const updateItem = async (purposeId: number, payload: DocPurposePayload) => {
    await docPurposeAPI.update(purposeId, payload);
    await fetchItems();
  };

  const deleteItem = async (purposeId: number) => {
    await docPurposeAPI.delete(purposeId);
    await fetchItems();
  };

  useEffect(() => {
    fetchItems();
  }, []);

  return { data, loading, error, refetch: fetchItems, createItem, updateItem, deleteItem };
};
