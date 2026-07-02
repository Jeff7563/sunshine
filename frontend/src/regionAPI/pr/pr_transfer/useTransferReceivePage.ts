import { useMemo, useState, useCallback } from 'react';
import { useSetupBranch } from '@/features/parameters/setup-organization/branch';
import { useSystemUsers } from '@/regionAPI/ac/users';
import { useSetupWarehouse } from '@/regionAPI/st/st_warehouses/hook';

export interface TransferReceiveFormData {
  receiveNo: string;
  receiveDate: string;
  transferNo: string;
  fromBranchCode: string;
  fromBranchName: string;
  toBranchCode: string;
  toBranchName: string;
  toWarehouseCode: string;
  toWarehouseName: string;
  receivedBy: string;
  remarks?: string;
  recordedBy?: string;
  recordedAt?: string;
}

export interface TransferReceiveItem {
  id: number;
  productCode: string;
  productName: string;
  sentQty: number;
  receivedQty: number;
  damagedQty: number;
  shortageQty: number;
  condition: 'good' | 'partial' | 'damaged';
  remarks?: string;
}

export interface TransferReceiveRecord {
  id: number;
  docNo: string;
  receiveDate: string;
  transferNo: string;
  fromBranch: string;
  totalSent: number;
  totalReceived: number;
  totalDamaged: number;
  totalShortage: number;
  status: 'complete' | 'partial' | 'discrepancy';
  statusLabel: string;
  recordedBy?: string;
  recordedAt?: string;
}

export const useTransferReceivePage = () => {
  const { items: branches, loading: branchLoading } = useSetupBranch();
  const { data: employees, loading: employeeLoading, fetchUsers } = useSystemUsers();
  const { items: warehouses, loading: warehouseLoading } = useSetupWarehouse();

  const [records, setRecords] = useState<TransferReceiveRecord[]>([]);
  const [pendingTransfers] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const statusLabels = {
    complete: 'รับครบ',
    partial: 'รับบางส่วน',
    discrepancy: 'มีส่วนต่าง',
  } as const;

  const fetchRecords = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      // TODO: Replace with actual API call
    } catch (err) {
      console.error('Error fetching transfer receive records:', err);
      setError('ไม่สามารถดึงข้อมูลการรับโอนย้ายได้');
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchPendingTransfers = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      // TODO: Replace with actual API call - fetch transfers awaiting receipt
    } catch (err) {
      console.error('Error fetching pending transfers:', err);
      setError('ไม่สามารถดึงข้อมูลรายการรอรับได้');
    } finally {
      setLoading(false);
    }
  }, []);

  const createRecord = useCallback(async (form: TransferReceiveFormData, items: TransferReceiveItem[]) => {
    setError(null);
    try {
      // TODO: Replace with actual API call
      const totalSent = items.reduce((sum, it) => sum + it.sentQty, 0);
      const totalReceived = items.reduce((sum, it) => sum + it.receivedQty, 0);
      const totalDamaged = items.reduce((sum, it) => sum + it.damagedQty, 0);
      const totalShortage = items.reduce((sum, it) => sum + it.shortageQty, 0);
      
      let status: 'complete' | 'partial' | 'discrepancy' = 'complete';
      if (totalDamaged > 0 || totalShortage > 0) {
        status = 'discrepancy';
      } else if (totalReceived < totalSent) {
        status = 'partial';
      }

      const newRecord: TransferReceiveRecord = {
        id: Date.now(),
        docNo: form.receiveNo,
        receiveDate: form.receiveDate,
        transferNo: form.transferNo,
        fromBranch: form.fromBranchName,
        totalSent,
        totalReceived,
        totalDamaged,
        totalShortage,
        status,
        statusLabel: statusLabels[status],
        recordedBy: form.recordedBy,
        recordedAt: form.recordedAt,
      };
      setRecords(prev => [newRecord, ...prev]);
      return newRecord;
    } catch (err) {
      console.error('Error creating transfer receive:', err);
      throw err;
    }
  }, []);

  const masterDataLoading = useMemo(() => 
    branchLoading || employeeLoading || warehouseLoading,
    [branchLoading, employeeLoading, warehouseLoading]
  );

  return {
    records,
    pendingTransfers,
    loading,
    error,
    masterDataLoading,
    branches: branches || [],
    employees: employees || [],
    warehouses: warehouses || [],
    statusLabels,
    refetch: fetchRecords,
    fetchPendingTransfers,
    fetchEmployees: fetchUsers,
    createRecord,
  } as const;
};
