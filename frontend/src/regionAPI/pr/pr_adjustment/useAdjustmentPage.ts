import { useMemo, useState, useCallback } from 'react';
import { useSetupBranch } from '@/features/parameters/setup-organization/branch';
import { useSystemUsers } from '@/regionAPI/ac/users';
import { useSetupWarehouse } from '@/regionAPI/st/st_warehouses/hook';

export interface AdjustmentFormData {
  adjustmentNo: string;
  adjustmentDate: string;
  branch: string;
  warehouseCode: string;
  warehouseName: string;
  adjustmentType: 'increase' | 'decrease' | 'correction';
  reason: string;
  approvedBy?: string;
  recordedBy?: string;
  recordedAt?: string;
}

export interface AdjustmentItem {
  id: number;
  productCode: string;
  productName: string;
  currentQty: number;
  adjustQty: number;
  newQty: number;
  unitCost: number;
  adjustmentValue: number;
  reason?: string;
}

export interface AdjustmentRecord {
  id: number;
  docNo: string;
  adjustmentDate: string;
  warehouse: string;
  adjustmentType: string;
  adjustmentTypeLabel: string;
  totalItems: number;
  increaseQty: number;
  decreaseQty: number;
  netAdjustValue: number;
  status: 'pending' | 'approved' | 'rejected';
  statusLabel: string;
  recordedBy?: string;
  recordedAt?: string;
}

export const useAdjustmentPage = () => {
  const { items: branches, loading: branchLoading } = useSetupBranch();
  const { data: employees, loading: employeeLoading, fetchUsers } = useSystemUsers();
  const { items: warehouses, loading: warehouseLoading } = useSetupWarehouse();

  const [records, setRecords] = useState<AdjustmentRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const adjustmentTypeLabels = {
    increase: 'เพิ่มสต็อก',
    decrease: 'ลดสต็อก',
    correction: 'ปรับแก้ไข',
  } as const;

  const statusLabels = {
    pending: 'รออนุมัติ',
    approved: 'อนุมัติแล้ว',
    rejected: 'ไม่อนุมัติ',
  } as const;

  const fetchRecords = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      // TODO: Replace with actual API call
    } catch (err) {
      console.error('Error fetching adjustment records:', err);
      setError('ไม่สามารถดึงข้อมูลการปรับปรุงสต็อกได้');
    } finally {
      setLoading(false);
    }
  }, []);

  const createRecord = useCallback(async (form: AdjustmentFormData, items: AdjustmentItem[]) => {
    setError(null);
    try {
      // TODO: Replace with actual API call
      const increaseQty = items.filter(it => it.adjustQty > 0).reduce((sum, it) => sum + it.adjustQty, 0);
      const decreaseQty = items.filter(it => it.adjustQty < 0).reduce((sum, it) => sum + Math.abs(it.adjustQty), 0);
      const newRecord: AdjustmentRecord = {
        id: Date.now(),
        docNo: form.adjustmentNo,
        adjustmentDate: form.adjustmentDate,
        warehouse: form.warehouseName,
        adjustmentType: form.adjustmentType,
        adjustmentTypeLabel: adjustmentTypeLabels[form.adjustmentType],
        totalItems: items.length,
        increaseQty,
        decreaseQty,
        netAdjustValue: items.reduce((sum, it) => sum + it.adjustmentValue, 0),
        status: 'pending',
        statusLabel: statusLabels.pending,
        recordedBy: form.recordedBy,
        recordedAt: form.recordedAt,
      };
      setRecords(prev => [newRecord, ...prev]);
      return newRecord;
    } catch (err) {
      console.error('Error creating adjustment:', err);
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
      console.error('Error approving adjustment:', err);
      throw err;
    }
  }, []);

  const rejectRecord = useCallback(async (id: number, _reason: string) => {
    setError(null);
    try {
      // TODO: Replace with actual API call
      setRecords(prev => prev.map(r => r.id === id ? {
        ...r,
        status: 'rejected' as const,
        statusLabel: statusLabels.rejected,
      } : r));
    } catch (err) {
      console.error('Error rejecting adjustment:', err);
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
    adjustmentTypeLabels,
    statusLabels,
    refetch: fetchRecords,
    fetchEmployees: fetchUsers,
    createRecord,
    approveRecord,
    rejectRecord,
  } as const;
};
