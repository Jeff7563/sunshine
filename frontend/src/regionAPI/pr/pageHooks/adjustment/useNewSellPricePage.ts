import { useMemo, useState, useCallback } from 'react';
import { useSetupBranch } from '@/features/parameters/setup-organization/branch';
import { useSystemUsers } from '@/regionAPI/ac/users';

export interface NewSellPriceFormData {
  priceNo: string;
  priceDate: string;
  effectiveDate: string;
  expiryDate?: string;
  priceListName: string;
  customerGroup?: string;
  branch?: string;
  reason: string;
  approvedBy?: string;
  recordedBy?: string;
  recordedAt?: string;
}

export interface NewSellPriceItem {
  id: number;
  productCode: string;
  productName: string;
  currentPrice: number;
  newPrice: number;
  minPrice?: number;
  maxPrice?: number;
  discountPercent?: number;
  specialCondition?: string;
}

export interface NewSellPriceRecord {
  id: number;
  docNo: string;
  priceDate: string;
  effectiveDate: string;
  expiryDate?: string;
  priceListName: string;
  totalItems: number;
  avgPriceChange: number;
  status: 'draft' | 'pending' | 'approved' | 'active' | 'expired' | 'cancelled';
  statusLabel: string;
  recordedBy?: string;
  recordedAt?: string;
}

export const useNewSellPricePage = () => {
  const { items: branches, loading: branchLoading } = useSetupBranch();
  const { data: employees, loading: employeeLoading, fetchUsers } = useSystemUsers();

  const [records, setRecords] = useState<NewSellPriceRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const statusLabels = {
    draft: 'ฉบับร่าง',
    pending: 'รออนุมัติ',
    approved: 'อนุมัติแล้ว',
    active: 'ใช้งานอยู่',
    expired: 'หมดอายุ',
    cancelled: 'ยกเลิก',
  } as const;

  const fetchRecords = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      // TODO: Replace with actual API call
    } catch (err) {
      console.error('Error fetching new sell price records:', err);
      setError('ไม่สามารถดึงข้อมูลราคาขายใหม่ได้');
    } finally {
      setLoading(false);
    }
  }, []);

  const createRecord = useCallback(async (form: NewSellPriceFormData, items: NewSellPriceItem[]) => {
    setError(null);
    try {
      // TODO: Replace with actual API call
      const avgPriceChange = items.length > 0 
        ? items.reduce((sum, it) => sum + (it.newPrice - it.currentPrice), 0) / items.length 
        : 0;
      const newRecord: NewSellPriceRecord = {
        id: Date.now(),
        docNo: form.priceNo,
        priceDate: form.priceDate,
        effectiveDate: form.effectiveDate,
        expiryDate: form.expiryDate,
        priceListName: form.priceListName,
        totalItems: items.length,
        avgPriceChange: Math.round(avgPriceChange * 100) / 100,
        status: 'draft',
        statusLabel: statusLabels.draft,
        recordedBy: form.recordedBy,
        recordedAt: form.recordedAt,
      };
      setRecords(prev => [newRecord, ...prev]);
      return newRecord;
    } catch (err) {
      console.error('Error creating new sell price:', err);
      throw err;
    }
  }, []);

  const submitForApproval = useCallback(async (id: number) => {
    setError(null);
    try {
      // TODO: Replace with actual API call
      setRecords(prev => prev.map(r => r.id === id ? {
        ...r,
        status: 'pending' as const,
        statusLabel: statusLabels.pending,
      } : r));
    } catch (err) {
      console.error('Error submitting for approval:', err);
      throw err;
    }
  }, []);

  const approveRecord = useCallback(async (id: number, _approvedBy: string) => {
    setError(null);
    try {
      // TODO: Replace with actual API call
      setRecords(prev => prev.map(r => r.id === id ? {
        ...r,
        status: 'approved' as const,
        statusLabel: statusLabels.approved,
      } : r));
    } catch (err) {
      console.error('Error approving new sell price:', err);
      throw err;
    }
  }, []);

  const activatePriceList = useCallback(async (id: number) => {
    setError(null);
    try {
      // TODO: Replace with actual API call
      setRecords(prev => prev.map(r => r.id === id ? {
        ...r,
        status: 'active' as const,
        statusLabel: statusLabels.active,
      } : r));
    } catch (err) {
      console.error('Error activating price list:', err);
      throw err;
    }
  }, []);

  const cancelPriceList = useCallback(async (id: number) => {
    setError(null);
    try {
      // TODO: Replace with actual API call
      setRecords(prev => prev.map(r => r.id === id ? {
        ...r,
        status: 'cancelled' as const,
        statusLabel: statusLabels.cancelled,
      } : r));
    } catch (err) {
      console.error('Error cancelling price list:', err);
      throw err;
    }
  }, []);

  const masterDataLoading = useMemo(() => 
    branchLoading || employeeLoading,
    [branchLoading, employeeLoading]
  );

  return {
    records,
    loading,
    error,
    masterDataLoading,
    branches: branches || [],
    employees: employees || [],
    statusLabels,
    refetch: fetchRecords,
    fetchEmployees: fetchUsers,
    createRecord,
    submitForApproval,
    approveRecord,
    activatePriceList,
    cancelPriceList,
  } as const;
};
