import { useMemo, useState, useCallback } from 'react';
import { useSetupBranch } from '@/features/parameters/setup-organization/branch';
import { useSystemUsers } from '@/regionAPI/ac/users';
import { useSetupWarehouse } from '@/regionAPI/st/st_warehouses/hook';

export interface ServiceReturnFormData {
  returnNo: string;
  returnDate: string;
  serviceCenterCode: string;
  serviceCenterName: string;
  toBranch: string;
  toWarehouseCode: string;
  toWarehouseName: string;
  originalPickingNo?: string;
  returnReason: string;
  receivedBy: string;
  remarks?: string;
  recordedBy?: string;
  recordedAt?: string;
}

export interface ServiceReturnItem {
  id: number;
  productCode: string;
  productName: string;
  returnQty: number;
  condition: 'good' | 'damaged' | 'defective' | 'expired';
  conditionLabel: string;
  unitPrice: number;
  totalPrice: number;
  remarks?: string;
  serialNo?: string;
}

export interface ServiceReturnRecord {
  id: number;
  docNo: string;
  returnDate: string;
  serviceCenter: string;
  originalPickingNo?: string;
  totalItems: number;
  totalQty: number;
  goodQty: number;
  damagedQty: number;
  totalAmount: number;
  status: 'pending' | 'inspecting' | 'accepted' | 'rejected' | 'closed';
  statusLabel: string;
  recordedBy?: string;
  recordedAt?: string;
}

export const useServiceReturnPage = () => {
  const { items: branches, loading: branchLoading } = useSetupBranch();
  const { data: employees, loading: employeeLoading, fetchUsers } = useSystemUsers();
  const { items: warehouses, loading: warehouseLoading } = useSetupWarehouse();

  const [records, setRecords] = useState<ServiceReturnRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const statusLabels = {
    pending: 'รอตรวจรับ',
    inspecting: 'กำลังตรวจสอบ',
    accepted: 'รับแล้ว',
    rejected: 'ปฏิเสธ',
    closed: 'ปิดรายการ',
  } as const;

  const conditionLabels = {
    good: 'สภาพดี',
    damaged: 'เสียหาย',
    defective: 'ชำรุด',
    expired: 'หมดอายุ',
  } as const;

  const fetchRecords = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      // TODO: Replace with actual API call
    } catch (err) {
      console.error('Error fetching service return records:', err);
      setError('ไม่สามารถดึงข้อมูลใบรับคืนจากศูนย์บริการได้');
    } finally {
      setLoading(false);
    }
  }, []);

  const createRecord = useCallback(async (form: ServiceReturnFormData, items: ServiceReturnItem[]) => {
    setError(null);
    try {
      // TODO: Replace with actual API call
      const goodItems = items.filter(it => it.condition === 'good');
      const damagedItems = items.filter(it => it.condition !== 'good');
      const newRecord: ServiceReturnRecord = {
        id: Date.now(),
        docNo: form.returnNo,
        returnDate: form.returnDate,
        serviceCenter: form.serviceCenterName,
        originalPickingNo: form.originalPickingNo,
        totalItems: items.length,
        totalQty: items.reduce((sum, it) => sum + it.returnQty, 0),
        goodQty: goodItems.reduce((sum, it) => sum + it.returnQty, 0),
        damagedQty: damagedItems.reduce((sum, it) => sum + it.returnQty, 0),
        totalAmount: items.reduce((sum, it) => sum + it.totalPrice, 0),
        status: 'pending',
        statusLabel: statusLabels.pending,
        recordedBy: form.recordedBy,
        recordedAt: form.recordedAt,
      };
      setRecords(prev => [newRecord, ...prev]);
      return newRecord;
    } catch (err) {
      console.error('Error creating service return:', err);
      throw err;
    }
  }, []);

  const acceptReturn = useCallback(async (id: number, _receivedBy: string) => {
    setError(null);
    try {
      // TODO: Replace with actual API call
      setRecords(prev => prev.map(r => r.id === id ? {
        ...r,
        status: 'accepted' as const,
        statusLabel: statusLabels.accepted,
      } : r));
    } catch (err) {
      console.error('Error accepting return:', err);
      throw err;
    }
  }, []);

  const rejectReturn = useCallback(async (id: number, _reason: string) => {
    setError(null);
    try {
      // TODO: Replace with actual API call
      setRecords(prev => prev.map(r => r.id === id ? {
        ...r,
        status: 'rejected' as const,
        statusLabel: statusLabels.rejected,
      } : r));
    } catch (err) {
      console.error('Error rejecting return:', err);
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
    conditionLabels,
    refetch: fetchRecords,
    fetchEmployees: fetchUsers,
    createRecord,
    acceptReturn,
    rejectReturn,
  } as const;
};
