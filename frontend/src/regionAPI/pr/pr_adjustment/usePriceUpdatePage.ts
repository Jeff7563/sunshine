import { useMemo, useState, useCallback } from 'react';
import { useSetupBranch } from '@/features/parameters/setup-organization/branch';
import { useSystemUsers } from '@/regionAPI/ac/users';

export interface PriceUpdateFormData {
  updateNo: string;
  updateDate: string;
  effectiveDate: string;
  updateType: 'cost' | 'sell' | 'both';
  reason: string;
  approvedBy?: string;
  recordedBy?: string;
  recordedAt?: string;
}

export interface PriceUpdateItem {
  id: number;
  productCode: string;
  productName: string;
  currentCost: number;
  newCost: number;
  costDiff: number;
  currentSellPrice: number;
  newSellPrice: number;
  sellPriceDiff: number;
  marginPercent: number;
}

export interface PriceUpdateRecord {
  id: number;
  docNo: string;
  updateDate: string;
  effectiveDate: string;
  updateType: string;
  updateTypeLabel: string;
  totalItems: number;
  avgCostChange: number;
  avgPriceChange: number;
  status: 'pending' | 'approved' | 'rejected' | 'applied';
  statusLabel: string;
  recordedBy?: string;
  recordedAt?: string;
}

export const usePriceUpdatePage = () => {
  const { items: branches, loading: branchLoading } = useSetupBranch();
  const { data: employees, loading: employeeLoading, fetchUsers } = useSystemUsers();

  const [records, setRecords] = useState<PriceUpdateRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const updateTypeLabels = {
    cost: 'ปรับต้นทุน',
    sell: 'ปรับราคาขาย',
    both: 'ปรับทั้งสอง',
  } as const;

  const statusLabels = {
    pending: 'รออนุมัติ',
    approved: 'อนุมัติแล้ว',
    rejected: 'ไม่อนุมัติ',
    applied: 'มีผลแล้ว',
  } as const;

  const fetchRecords = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      // TODO: Replace with actual API call
    } catch (err) {
      console.error('Error fetching price update records:', err);
      setError('ไม่สามารถดึงข้อมูลการปรับปรุงราคาได้');
    } finally {
      setLoading(false);
    }
  }, []);

  const createRecord = useCallback(async (form: PriceUpdateFormData, items: PriceUpdateItem[]) => {
    setError(null);
    try {
      // TODO: Replace with actual API call
      const avgCostChange = items.length > 0 
        ? items.reduce((sum, it) => sum + it.costDiff, 0) / items.length 
        : 0;
      const avgPriceChange = items.length > 0 
        ? items.reduce((sum, it) => sum + it.sellPriceDiff, 0) / items.length 
        : 0;
      const newRecord: PriceUpdateRecord = {
        id: Date.now(),
        docNo: form.updateNo,
        updateDate: form.updateDate,
        effectiveDate: form.effectiveDate,
        updateType: form.updateType,
        updateTypeLabel: updateTypeLabels[form.updateType],
        totalItems: items.length,
        avgCostChange: Math.round(avgCostChange * 100) / 100,
        avgPriceChange: Math.round(avgPriceChange * 100) / 100,
        status: 'pending',
        statusLabel: statusLabels.pending,
        recordedBy: form.recordedBy,
        recordedAt: form.recordedAt,
      };
      setRecords(prev => [newRecord, ...prev]);
      return newRecord;
    } catch (err) {
      console.error('Error creating price update:', err);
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
      console.error('Error approving price update:', err);
      throw err;
    }
  }, []);

  const applyPriceUpdate = useCallback(async (id: number) => {
    setError(null);
    try {
      // TODO: Replace with actual API call
      setRecords(prev => prev.map(r => r.id === id ? {
        ...r,
        status: 'applied' as const,
        statusLabel: statusLabels.applied,
      } : r));
    } catch (err) {
      console.error('Error applying price update:', err);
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
    updateTypeLabels,
    statusLabels,
    refetch: fetchRecords,
    fetchEmployees: fetchUsers,
    createRecord,
    approveRecord,
    applyPriceUpdate,
  } as const;
};
