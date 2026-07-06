import { useMemo, useState, useCallback } from 'react';
import { useSetupBranch } from '@/features/parameters/setup-organization/branch';
import { useSystemUsers } from '@/regionAPI/ac/users';
import { useSetupWarehouse } from '@/regionAPI/st/st_warehouses/hook';

export interface DepreciationFormData {
  depreciationNo: string;
  depreciationDate: string;
  branch: string;
  warehouseCode: string;
  warehouseName: string;
  depreciationType: 'damage' | 'expired' | 'obsolete' | 'lost' | 'other';
  reason: string;
  approvedBy?: string;
  recordedBy?: string;
  recordedAt?: string;
}

export interface DepreciationItem {
  id: number;
  productCode: string;
  productName: string;
  qty: number;
  unitCost: number;
  totalCost: number;
  condition: string;
  remarks?: string;
  serialNo?: string;
  lotNo?: string;
}

export interface DepreciationRecord {
  id: number;
  docNo: string;
  depreciationDate: string;
  warehouse: string;
  depreciationType: string;
  depreciationTypeLabel: string;
  totalItems: number;
  totalQty: number;
  totalValue: number;
  status: 'pending' | 'approved' | 'rejected';
  statusLabel: string;
  recordedBy?: string;
  recordedAt?: string;
}

export const useDepreciationPage = () => {
  const { items: branches, loading: branchLoading } = useSetupBranch();
  const { data: employees, loading: employeeLoading, fetchUsers } = useSystemUsers();
  const { items: warehouses, loading: warehouseLoading } = useSetupWarehouse();

  const [records, setRecords] = useState<DepreciationRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const depreciationTypeLabels = {
    damage: 'เสียหาย',
    expired: 'หมดอายุ',
    obsolete: 'ล้าสมัย',
    lost: 'สูญหาย',
    other: 'อื่นๆ',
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
      console.error('Error fetching depreciation records:', err);
      setError('ไม่สามารถดึงข้อมูลค่าเสื่อมสภาพได้');
    } finally {
      setLoading(false);
    }
  }, []);

  const createRecord = useCallback(async (form: DepreciationFormData, items: DepreciationItem[]) => {
    setError(null);
    try {
      // TODO: Replace with actual API call
      const newRecord: DepreciationRecord = {
        id: Date.now(),
        docNo: form.depreciationNo,
        depreciationDate: form.depreciationDate,
        warehouse: form.warehouseName,
        depreciationType: form.depreciationType,
        depreciationTypeLabel: depreciationTypeLabels[form.depreciationType],
        totalItems: items.length,
        totalQty: items.reduce((sum, it) => sum + it.qty, 0),
        totalValue: items.reduce((sum, it) => sum + it.totalCost, 0),
        status: 'pending',
        statusLabel: statusLabels.pending,
        recordedBy: form.recordedBy,
        recordedAt: form.recordedAt,
      };
      setRecords(prev => [newRecord, ...prev]);
      return newRecord;
    } catch (err) {
      console.error('Error creating depreciation:', err);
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
      console.error('Error approving depreciation:', err);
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
      console.error('Error rejecting depreciation:', err);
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
    depreciationTypeLabels,
    statusLabels,
    refetch: fetchRecords,
    fetchEmployees: fetchUsers,
    createRecord,
    approveRecord,
    rejectRecord,
  } as const;
};
