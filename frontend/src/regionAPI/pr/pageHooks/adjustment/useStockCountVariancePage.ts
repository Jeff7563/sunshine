import { useMemo, useState, useCallback } from 'react';
import { useSetupBranch } from '@/features/parameters/setup-organization/branch';
import { useSystemUsers } from '@/regionAPI/ac/users';
import { useSetupWarehouse } from '@/regionAPI/st/st_warehouses/hook';

export interface StockCountVarianceFormData {
  varianceNo: string;
  countDate: string;
  branch: string;
  warehouseCode: string;
  warehouseName: string;
  countType: 'full' | 'partial' | 'cycle';
  countedBy: string;
  verifiedBy?: string;
  remarks?: string;
  recordedBy?: string;
  recordedAt?: string;
}

export interface StockCountVarianceItem {
  id: number;
  productCode: string;
  productName: string;
  unit: string;
  systemQty: number;
  countedQty: number;
  varianceQty: number;
  variancePercent: number;
  unitCost: number;
  varianceValue: number;
  varianceReason?: string;
  lotNo?: string;
  location?: string;
}

export interface StockCountVarianceRecord {
  id: number;
  docNo: string;
  countDate: string;
  warehouse: string;
  countType: string;
  countTypeLabel: string;
  totalItems: number;
  itemsWithVariance: number;
  totalVarianceValue: number;
  status: 'draft' | 'pending' | 'verified' | 'adjusted' | 'closed';
  statusLabel: string;
  recordedBy?: string;
  recordedAt?: string;
}

export const useStockCountVariancePage = () => {
  const { items: branches, loading: branchLoading } = useSetupBranch();
  const { data: employees, loading: employeeLoading, fetchUsers } = useSystemUsers();
  const { items: warehouses, loading: warehouseLoading } = useSetupWarehouse();

  const [records, setRecords] = useState<StockCountVarianceRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const countTypeLabels = {
    full: 'นับครบทั้งหมด',
    partial: 'นับบางส่วน',
    cycle: 'นับแบบหมุนเวียน',
  } as const;

  const statusLabels = {
    draft: 'ฉบับร่าง',
    pending: 'รอตรวจสอบ',
    verified: 'ตรวจสอบแล้ว',
    adjusted: 'ปรับปรุงแล้ว',
    closed: 'ปิดรายการ',
  } as const;

  const fetchRecords = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      // TODO: Replace with actual API call
    } catch (err) {
      console.error('Error fetching stock count variance records:', err);
      setError('ไม่สามารถดึงข้อมูลผลต่างตรวจนับได้');
    } finally {
      setLoading(false);
    }
  }, []);

  const createRecord = useCallback(async (form: StockCountVarianceFormData, items: StockCountVarianceItem[]) => {
    setError(null);
    try {
      // TODO: Replace with actual API call
      const itemsWithVariance = items.filter(it => it.varianceQty !== 0);
      const newRecord: StockCountVarianceRecord = {
        id: Date.now(),
        docNo: form.varianceNo,
        countDate: form.countDate,
        warehouse: form.warehouseName,
        countType: form.countType,
        countTypeLabel: countTypeLabels[form.countType],
        totalItems: items.length,
        itemsWithVariance: itemsWithVariance.length,
        totalVarianceValue: items.reduce((sum, it) => sum + it.varianceValue, 0),
        status: 'draft',
        statusLabel: statusLabels.draft,
        recordedBy: form.recordedBy,
        recordedAt: form.recordedAt,
      };
      setRecords(prev => [newRecord, ...prev]);
      return newRecord;
    } catch (err) {
      console.error('Error creating stock count variance:', err);
      throw err;
    }
  }, []);

  const submitForVerification = useCallback(async (id: number) => {
    setError(null);
    try {
      // TODO: Replace with actual API call
      setRecords(prev => prev.map(r => r.id === id ? {
        ...r,
        status: 'pending' as const,
        statusLabel: statusLabels.pending,
      } : r));
    } catch (err) {
      console.error('Error submitting for verification:', err);
      throw err;
    }
  }, []);

  const verifyCount = useCallback(async (id: number, _verifiedBy: string) => {
    setError(null);
    try {
      // TODO: Replace with actual API call
      setRecords(prev => prev.map(r => r.id === id ? {
        ...r,
        status: 'verified' as const,
        statusLabel: statusLabels.verified,
      } : r));
    } catch (err) {
      console.error('Error verifying count:', err);
      throw err;
    }
  }, []);

  const createAdjustment = useCallback(async (id: number) => {
    setError(null);
    try {
      // TODO: Replace with actual API call - create adjustment from variance
      setRecords(prev => prev.map(r => r.id === id ? {
        ...r,
        status: 'adjusted' as const,
        statusLabel: statusLabels.adjusted,
      } : r));
    } catch (err) {
      console.error('Error creating adjustment:', err);
      throw err;
    }
  }, []);

  const closeRecord = useCallback(async (id: number) => {
    setError(null);
    try {
      // TODO: Replace with actual API call
      setRecords(prev => prev.map(r => r.id === id ? {
        ...r,
        status: 'closed' as const,
        statusLabel: statusLabels.closed,
      } : r));
    } catch (err) {
      console.error('Error closing record:', err);
      throw err;
    }
  }, []);

  const masterDataLoading = useMemo(() => 
    branchLoading || employeeLoading || warehouseLoading,
    [branchLoading, employeeLoading, warehouseLoading]
  );

  return {
    records,
    loading,
    error,
    masterDataLoading,
    branches: branches || [],
    employees: employees || [],
    warehouses: warehouses || [],
    countTypeLabels,
    statusLabels,
    refetch: fetchRecords,
    fetchEmployees: fetchUsers,
    createRecord,
    submitForVerification,
    verifyCount,
    createAdjustment,
    closeRecord,
  } as const;
};
