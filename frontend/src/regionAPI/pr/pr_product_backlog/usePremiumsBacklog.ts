import { useState, useCallback, useEffect } from 'react';
import type { BacklogRecord, InquiryRecord, BacklogItem, BacklogFormData } from './types';
import { prGiftBacklogAPI } from '@/regionAPI/pr/gift_backlog';

export const usePremiumsBacklog = () => {
  const [records, setRecords] = useState<BacklogRecord[]>([]);
  const [inquiryRecords, setInquiryRecords] = useState<InquiryRecord[]>([]);
  const [employees, setEmployees] = useState<string[]>([]);
  const [items, setItems] = useState<BacklogItem[]>([]);
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchAllData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [recs, inqs, emps, its] = await Promise.all([
        prGiftBacklogAPI.getAll(),
        prGiftBacklogAPI.getInquiryRecords(),
        prGiftBacklogAPI.getEmployees(),
        prGiftBacklogAPI.getBacklogItems(),
      ]);
      setRecords(recs);
      setInquiryRecords(inqs);
      setEmployees(emps);
      setItems(its);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'ไม่สามารถโหลดข้อมูลได้');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAllData();
  }, [fetchAllData]);

  const addBacklog = useCallback(async (data: BacklogFormData, itemDetails: BacklogItem[]): Promise<boolean> => {
    setError(null);
    try {
      await prGiftBacklogAPI.create(data, itemDetails);
      await fetchAllData();
      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'ไม่สามารถบันทึกข้อมูลได้');
      return false;
    }
  }, [fetchAllData]);

  return {
    records,
    inquiryRecords,
    employees,
    items,
    loading,
    error,
    addBacklog,
    refetch: fetchAllData,
  };
};
