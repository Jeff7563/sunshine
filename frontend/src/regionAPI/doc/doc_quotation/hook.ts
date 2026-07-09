import { useEffect, useState } from 'react';
import { docQuotationAPI } from './api';
import type {
  DocQuotationCreatePayload,
  DocQuotationRecord,
  DocQuotationUpdateStatusPayload,
} from './types';

export const useDocQuotations = () => {
  const [data, setData] = useState<DocQuotationRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetch = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await docQuotationAPI.list();
      setData(result);
      return result;
    } catch (err) {
      setError('ไม่สามารถดึงข้อมูลใบเสนอราคาได้');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const create = async (payload: DocQuotationCreatePayload): Promise<DocQuotationRecord> => {
    const created = await docQuotationAPI.create(payload);
    await fetch();
    return created;
  };

  const updateStatus = async (id: number, payload: DocQuotationUpdateStatusPayload): Promise<DocQuotationRecord> => {
    const updated = await docQuotationAPI.updateStatus(id, payload);
    setData(prev => prev.map(q => q.quotation_id === id ? updated : q));
    return updated;
  };

  const remove = async (id: number): Promise<void> => {
    await docQuotationAPI.delete(id);
    setData(prev => prev.filter(q => q.quotation_id !== id));
  };

  useEffect(() => { fetch(); }, []);

  return { data, loading, error, fetch, create, updateStatus, remove };
};
