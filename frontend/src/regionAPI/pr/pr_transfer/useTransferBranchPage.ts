import { useMemo, useState, useCallback } from 'react';
import { useSetupBranch } from '@/features/parameters/setup-organization/branch';
import { useSystemUsers } from '@/regionAPI/ac/users';
import { useSetupWarehouse } from '@/regionAPI/st/st_warehouses/hook';

export interface PrTransferBranchFormData {
  transferNo: string;
  transferDate: string;
  fromBranchCode: string;
  fromBranchName: string;
  fromWarehouseCode: string;
  toBranchCode: string;
  toBranchName: string;
  toWarehouseCode: string;
  transportMethod: string;
  trackingNo?: string;
  expectedArrivalDate?: string;
  transferReason: string;
  requestedBy: string;
  approvedBy?: string;
  recordedBy?: string;
  recordedAt?: string;
}

export interface TransferBranchItem {
  id: number;
  productCode: string;
  productName: string;
  availableQty: number;
  transferQty: number;
  unitCost: number;
  totalCost: number;
  serialNo?: string;
  lotNo?: string;
}

export interface TransferBranchRecord {
  id: number;
  docNo: string;
  transferDate: string;
  fromBranch: string;
  toBranch: string;
  totalItems: number;
  totalQty: number;
  totalValue: number;
  transportMethod: string;
  trackingNo?: string;
  status: 'pending' | 'approved' | 'shipped' | 'in_transit' | 'received' | 'cancelled';
  statusLabel: string;
  recordedBy?: string;
  recordedAt?: string;
}

export const useTransferBranchPage = () => {
  const { items: branches, loading: branchLoading } = useSetupBranch();
  const { data: employees, loading: employeeLoading, fetchUsers } = useSystemUsers();
  const { items: warehouses, loading: warehouseLoading } = useSetupWarehouse();

  const [records, setRecords] = useState<TransferBranchRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const statusLabels = {
    pending: 'รออนุมัติ',
    approved: 'อนุมัติแล้ว',
    shipped: 'จัดส่งแล้ว',
    in_transit: 'อยู่ระหว่างทาง',
    received: 'รับแล้ว',
    cancelled: 'ยกเลิก',
  } as const;

  const fetchRecords = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      // TODO: Replace with actual API call
    } catch (err) {
      console.error('Error fetching branch transfer records:', err);
      setError('ไม่สามารถดึงข้อมูลการโอนย้ายต่างสาขาได้');
    } finally {
      setLoading(false);
    }
  }, []);

  const createRecord = useCallback(async (form: PrTransferBranchFormData, items: TransferBranchItem[]) => {
    setError(null);
    try {
      // TODO: Replace with actual API call
      const newRecord: TransferBranchRecord = {
        id: Date.now(),
        docNo: form.transferNo,
        transferDate: form.transferDate,
        fromBranch: form.fromBranchName,
        toBranch: form.toBranchName,
        totalItems: items.length,
        totalQty: items.reduce((sum, it) => sum + it.transferQty, 0),
        totalValue: items.reduce((sum, it) => sum + it.totalCost, 0),
        transportMethod: form.transportMethod,
        trackingNo: form.trackingNo,
        status: 'pending',
        statusLabel: statusLabels.pending,
        recordedBy: form.recordedBy,
        recordedAt: form.recordedAt,
      };
      setRecords(prev => [newRecord, ...prev]);
      return newRecord;
    } catch (err) {
      console.error('Error creating branch transfer:', err);
      throw err;
    }
  }, []);

  const updateRecord = useCallback(async (id: number, form: PrTransferBranchFormData, items: TransferBranchItem[]) => {
    setError(null);
    try {
      // TODO: Replace with actual API call
      setRecords(prev => prev.map(r => r.id === id ? {
        ...r,
        docNo: form.transferNo,
        transferDate: form.transferDate,
        fromBranch: form.fromBranchName,
        toBranch: form.toBranchName,
        totalItems: items.length,
        totalQty: items.reduce((sum, it) => sum + it.transferQty, 0),
        totalValue: items.reduce((sum, it) => sum + it.totalCost, 0),
        transportMethod: form.transportMethod,
        trackingNo: form.trackingNo,
      } : r));
    } catch (err) {
      console.error('Error updating branch transfer:', err);
      throw err;
    }
  }, []);

  const shipTransfer = useCallback(async (id: number, trackingNo: string) => {
    setError(null);
    try {
      // TODO: Replace with actual API call
      setRecords(prev => prev.map(r => r.id === id ? {
        ...r,
        status: 'shipped' as const,
        statusLabel: statusLabels.shipped,
        trackingNo,
      } : r));
    } catch (err) {
      console.error('Error shipping transfer:', err);
      throw err;
    }
  }, []);

  const cancelTransfer = useCallback(async (id: number) => {
    setError(null);
    try {
      // TODO: Replace with actual API call
      setRecords(prev => prev.map(r => r.id === id ? {
        ...r,
        status: 'cancelled' as const,
        statusLabel: statusLabels.cancelled,
      } : r));
    } catch (err) {
      console.error('Error cancelling transfer:', err);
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
    statusLabels,
    refetch: fetchRecords,
    fetchEmployees: fetchUsers,
    createRecord,
    updateRecord,
    shipTransfer,
    cancelTransfer,
  } as const;
};
