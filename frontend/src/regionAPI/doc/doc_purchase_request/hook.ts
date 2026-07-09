import { useEffect, useState } from 'react';
import { docPurchaseRequestAPI } from './api';
import type { DocPurchaseUpsertPayload, DocPurchaseRequestCreatePayload } from './types';

export const useDocPurchaseRequests = () => {
  const [data, setData] = useState<DocPurchaseUpsertPayload[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetch = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await docPurchaseRequestAPI.list();
      setData(result);
      return result;
    } catch {
      setError('ไม่สามารถดึงข้อมูลใบคำขอซื้อได้');
    } finally {
      setLoading(false);
    }
  };

  const create = async (payload: DocPurchaseRequestCreatePayload): Promise<DocPurchaseUpsertPayload> => {
    const created = await docPurchaseRequestAPI.create(payload);
    await fetch();
    return created;
  };

  const updateStatus = async (id: number, status: string): Promise<DocPurchaseUpsertPayload> => {
    const updated = await docPurchaseRequestAPI.updateStatus(id, status);
    setData(prev => prev.map(r => r.purchaseRequestId === id ? updated : r));
    return updated;
  };

  const remove = async (id: number): Promise<void> => {
    await docPurchaseRequestAPI.delete(id);
    setData(prev => prev.filter(r => r.purchaseRequestId !== id));
  };

  useEffect(() => { fetch(); }, []);

  return { data, loading, error, fetch, create, updateStatus, remove };
};
