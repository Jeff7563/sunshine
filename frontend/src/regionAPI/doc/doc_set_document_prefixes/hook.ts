import { useEffect, useState } from 'react';
import { Alert } from '@/utils/alerts/sweetalert';
import { docSetDocumentPrefixAPI, generateDocNo } from './api';
import type { DocSetDocumentPrefixRecord, DocSetDocumentPrefixUpsertPayload } from './types';

export const fetchDocNoByPurpose = async (
  purpose: string,
  existingCodes: string[],
  branchCode: string,
  dateOrder: 'ymd' | 'dmy' = 'ymd',
): Promise<string | null> => {
  try {
    const prefix = await docSetDocumentPrefixAPI.getByPurpose(purpose);
    return generateDocNo(existingCodes, branchCode, prefix.doc_code, dateOrder);
  } catch {
    Alert.error('ไม่พบ Prefix', `กรุณาตั้งค่า prefix สำหรับ "${purpose}" ใน Prefix Doc OS ก่อนสร้างเอกสาร`);
    return null;
  }
};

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

  const createItem = async (payload: DocSetDocumentPrefixUpsertPayload) => {
    await docSetDocumentPrefixAPI.create(payload);
    await fetchItems();
  };

  const updateItem = async (id: number, payload: DocSetDocumentPrefixUpsertPayload) => {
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
