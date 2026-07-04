import { useEffect, useState } from 'react';
import { slDocumentAttachmentAPI } from './api';
import type { SlDocumentAttachmentRecord, SlDocumentAttachmentFormData } from './types';

export const useSlDocumentAttachment = () => {
  const [data, setData] = useState<SlDocumentAttachmentRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchItems = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await slDocumentAttachmentAPI.getAll();
      setData(result);
      return result;
    } catch (err) {
      console.error('Error fetching data:', err);
      setError('ไม่สามารถดึงข้อมูลเอกสารแนบได้');
      return [];
    } finally {
      setLoading(false);
    }
  };

  const createItem = async (payload: SlDocumentAttachmentFormData) => {
    setError(null);
    try {
      const result = await slDocumentAttachmentAPI.create(payload);
      await fetchItems();
      return result;
    } catch (err) {
      console.error('Error creating item:', err);
      setError('ไม่สามารถเพิ่มข้อมูลได้');
      throw err;
    }
  };

  const updateItem = async (id: number, payload: SlDocumentAttachmentFormData) => {
    setError(null);
    try {
      await slDocumentAttachmentAPI.update(id, payload);
      await fetchItems();
    } catch (err) {
      console.error('Error updating item:', err);
      setError('ไม่สามารถแก้ไขข้อมูลได้');
      throw err;
    }
  };

  const deleteItem = async (id: number) => {
    setError(null);
    try {
      await slDocumentAttachmentAPI.delete(id);
      await fetchItems();
    } catch (err) {
      console.error('Error deleting item:', err);
      setError('ไม่สามารถลบข้อมูลได้');
      throw err;
    }
  };

  useEffect(() => {
    void fetchItems();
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

export { useSlDocumentAttachment as useDocumentAttachment };
