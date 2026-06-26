import { useEffect, useState } from 'react';
import { docSetDocumentPrefixAPI } from './api';
import type { DocSetDocumentPrefixRecord, DocSetDocumentPrefixPayload } from './types';

export const useDocSetDocumentPrefixes = () => {
  const [data, setData] = useState<DocSetDocumentPrefixRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchItems = async () => {
    setLoading(true);
    setError(null);
    try {
      setData(await docSetDocumentPrefixAPI.list());
    } catch (err) {
      console.error('Error fetching document prefixes:', err);
      setError('Failed to fetch data');
    } finally {
      setLoading(false);
    }
  };

  const createItem = async (payload: DocSetDocumentPrefixPayload) => {
    await docSetDocumentPrefixAPI.create(payload);
    await fetchItems();
  };

  const updateItem = async (id: number, payload: DocSetDocumentPrefixPayload) => {
    await docSetDocumentPrefixAPI.update(id, payload);
    await fetchItems();
  };

  const deleteItem = async (id: number) => {
    await docSetDocumentPrefixAPI.delete(id);
    await fetchItems();
  };

  useEffect(() => {
    fetchItems();
  }, []);

  return { data, loading, error, refetch: fetchItems, createItem, updateItem, deleteItem };
};
