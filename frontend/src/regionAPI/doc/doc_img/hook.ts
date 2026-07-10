// RegionAPI: Hook layer
// File: doc\doc_img\hook.ts
// Purpose: Wrap API calls with React state (data/loading/error) and helper methods.

import { useEffect, useState } from 'react';
import { docImageAPI } from './api';
import type { CreateDocImageUpsertPayload, DocImageListQuery, DocImageRecord } from './types';

export const useDocImages = (initialQuery?: DocImageListQuery) => {
  const [data, setData] = useState<DocImageRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchItems = async (query?: DocImageListQuery) => {
    setLoading(true);
    setError(null);
    try {
      const result = await docImageAPI.listImages(query ?? initialQuery);
      setData(result);
    } catch (err) {
      console.error('Error fetching doc images:', err);
      setError('Failed to fetch data');
    } finally {
      setLoading(false);
    }
  };

  const createItem = async (payload: CreateDocImageUpsertPayload) => {
    setError(null);
    try {
      await docImageAPI.createImage(payload);
      await fetchItems();
    } catch (err) {
      console.error('Error creating doc image:', err);
      throw err;
    }
  };

  const deleteItem = async (id: number) => {
    setError(null);
    try {
      await docImageAPI.deleteImage(id);
      await fetchItems();
    } catch (err) {
      console.error('Error deleting doc image:', err);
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
    deleteItem,
  };
};
