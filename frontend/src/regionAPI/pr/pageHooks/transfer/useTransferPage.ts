import { useMemo, useState, useCallback } from 'react';
import { useSetupBranch } from '@/features/parameters/setup-organization/branch';
import { useSystemUsers } from '@/regionAPI/ac/users';
import { useSetupWarehouse } from '@/regionAPI/st/st_warehouses/hook';

export interface TransferFormData {
  transferNo: string;
  transferDate: string;
  fromWarehouseCode: string;
  fromWarehouseName: string;
  toWarehouseCode: string;
  toWarehouseName: string;
  transferReason: string;
  requestedBy: string;
  approvedBy?: string;
  recordedBy?: string;
  recordedAt?: string;
}

export interface TransferItem {
  id: number;
  productCode: string;
  productName: string;
  availableQty: number;
  transferQty: number;
  unitCost: number;
  totalCost: number;
  lotNo?: string;
  remarks?: string;
}

export interface TransferRecord {
  id: number;
  docNo: string;
  transferDate: string;
  fromWarehouse: string;
  toWarehouse: string;
  totalItems: number;
  totalQty: number;
  totalValue: number;
  status: 'pending' | 'approved' | 'in_transit' | 'received' | 'cancelled';
  statusLabel: string;
  recordedBy?: string;
  recordedAt?: string;
}

export const useTransferPage = () => {
  const { items: branches, loading: branchLoading } = useSetupBranch();
  const { data: employees, loading: employeeLoading, fetchUsers } = useSystemUsers();
  const { items: warehouses, loading: warehouseLoading } = useSetupWarehouse();

  const [records, setRecords] = useState<TransferRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const statusLabels = {
    pending: 'รออนุมัติ',
    approved: 'อนุมัติแล้ว',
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
      console.error('Error fetching transfer records:', err);
      setError('ไม่สามารถดึงข้อมูลการโอนย้ายได้');
    } finally {
      setLoading(false);
    }
  }, []);

  const createRecord = useCallback(async (form: TransferFormData, items: TransferItem[]) => {
    setError(null);
    try {
      // TODO: Replace with actual API call
      const newRecord: TransferRecord = {
        id: Date.now(),
        docNo: form.transferNo,
        transferDate: form.transferDate,
        fromWarehouse: form.fromWarehouseName,
        toWarehouse: form.toWarehouseName,
        totalItems: items.length,
        totalQty: items.reduce((sum, it) => sum + it.transferQty, 0),
        totalValue: items.reduce((sum, it) => sum + it.totalCost, 0),
        status: 'pending',
        statusLabel: statusLabels.pending,
        recordedBy: form.recordedBy,
        recordedAt: form.recordedAt,
      };
      setRecords(prev => [newRecord, ...prev]);
      return newRecord;
    } catch (err) {
      console.error('Error creating transfer:', err);
      throw err;
    }
  }, []);

  const updateRecord = useCallback(async (id: number, form: TransferFormData, items: TransferItem[]) => {
    setError(null);
    try {
      // TODO: Replace with actual API call
      setRecords(prev => prev.map(r => r.id === id ? {
        ...r,
        docNo: form.transferNo,
        transferDate: form.transferDate,
        fromWarehouse: form.fromWarehouseName,
        toWarehouse: form.toWarehouseName,
        totalItems: items.length,
        totalQty: items.reduce((sum, it) => sum + it.transferQty, 0),
        totalValue: items.reduce((sum, it) => sum + it.totalCost, 0),
      } : r));
    } catch (err) {
      console.error('Error updating transfer:', err);
      throw err;
    }
  }, []);

  const approveTransfer = useCallback(async (id: number, _approvedBy: string) => {
    setError(null);
    try {
      // TODO: Replace with actual API call
      setRecords(prev => prev.map(r => r.id === id ? {
        ...r,
        status: 'approved' as const,
        statusLabel: statusLabels.approved,
      } : r));
    } catch (err) {
      console.error('Error approving transfer:', err);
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
    approveTransfer,
    cancelTransfer,
  } as const;
};
