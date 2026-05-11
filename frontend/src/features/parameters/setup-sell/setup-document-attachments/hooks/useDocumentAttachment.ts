import { useEffect, useState } from 'react';
import { documentAttachmentApi } from '../services/documentAttachmentApi';
import type { DocumentAttachmentResult } from '../types';

export const useDocumentAttachment = () => {
  const [data, setData] = useState<DocumentAttachmentResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchAll = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await documentAttachmentApi.getAll();
      setData(result);
    } catch (err) {
      console.error('Error fetching document attachments:', err);
      setError('ไม่สามารถดึงข้อมูลเอกสารแนบได้');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAll();
  }, []);

  return { data, loading, error, refetch: fetchAll };
};
