import { useMemo, useState, useCallback } from 'react';
import { useSetupBranch } from '@/features/parameters/setup-organization/branch';
import { useSystemUsers } from '@/regionAPI/ac/users';
import { useSetupWarehouse } from '@/regionAPI/st/st_warehouses/hook';

export interface BacklogFormData {
  backlogNo: string;
  backlogDate: string;
  branch: string;
  customerCode: string;
  customerName: string;
  originalOrderNo: string;
  originalOrderDate: string;
  warehouseCode: string;
  warehouseName: string;
  promisedDate?: string;
  reason: string;
  recordedBy?: string;
  recordedAt?: string;
}

export interface BacklogItem {
  id: number;
  productCode: string;
  productName: string;
  orderedQty: number;
  deliveredQty: number;
  backlogQty: number;
  expectedDate?: string;
  status: 'pending' | 'partial' | 'fulfilled' | 'cancelled';
}

export interface BacklogRecord {
  id: number;
  docNo: string;
  backlogDate: string;
  customerName: string;
  originalOrderNo: string;
  totalBacklogQty: number;
  fulfilledQty: number;
  remainingQty: number;
  status: 'pending' | 'partial' | 'fulfilled' | 'cancelled';
  statusLabel: string;
  recordedBy?: string;
  recordedAt?: string;
}

export const useBacklogPage = () => {
  const { items: branches, loading: branchLoading } = useSetupBranch();
  const { data: employees, loading: employeeLoading, fetchUsers } = useSystemUsers();
  const { items: warehouses, loading: warehouseLoading } = useSetupWarehouse();

  const [records, setRecords] = useState<BacklogRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const statusLabels = {
    pending: 'รอจ่าย',
    partial: 'จ่ายบางส่วน',
    fulfilled: 'จ่ายครบ',
    cancelled: 'ยกเลิก',
  } as const;

  const fetchRecords = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      // TODO: Replace with actual API call
    } catch (err) {
      console.error('Error fetching backlog records:', err);
      setError('ไม่สามารถดึงข้อมูลรายการค้างจ่ายได้');
    } finally {
      setLoading(false);
    }
  }, []);

  const createRecord = useCallback(async (form: BacklogFormData, items: BacklogItem[]) => {
    setError(null);
    try {
      // TODO: Replace with actual API call
      const totalBacklogQty = items.reduce((sum, it) => sum + it.backlogQty, 0);
      const newRecord: BacklogRecord = {
        id: Date.now(),
        docNo: form.backlogNo,
        backlogDate: form.backlogDate,
        customerName: form.customerName,
        originalOrderNo: form.originalOrderNo,
        totalBacklogQty,
        fulfilledQty: 0,
        remainingQty: totalBacklogQty,
        status: 'pending',
        statusLabel: statusLabels.pending,
        recordedBy: form.recordedBy,
        recordedAt: form.recordedAt,
      };
      setRecords(prev => [newRecord, ...prev]);
      return newRecord;
    } catch (err) {
      console.error('Error creating backlog:', err);
      throw err;
    }
  }, []);

  const fulfillBacklog = useCallback(async (id: number, fulfilledQty: number) => {
    setError(null);
    try {
      // TODO: Replace with actual API call
      setRecords(prev => prev.map(r => {
        if (r.id !== id) return r;
        const newFulfilledQty = r.fulfilledQty + fulfilledQty;
        const newRemainingQty = r.totalBacklogQty - newFulfilledQty;
        let status: 'pending' | 'partial' | 'fulfilled' | 'cancelled' = 'pending';
        if (newRemainingQty <= 0) {
          status = 'fulfilled';
        } else if (newFulfilledQty > 0) {
          status = 'partial';
        }
        return {
          ...r,
          fulfilledQty: newFulfilledQty,
          remainingQty: Math.max(0, newRemainingQty),
          status,
          statusLabel: statusLabels[status],
        };
      }));
    } catch (err) {
      console.error('Error fulfilling backlog:', err);
      throw err;
    }
  }, []);

  const cancelBacklog = useCallback(async (id: number) => {
    setError(null);
    try {
      // TODO: Replace with actual API call
      setRecords(prev => prev.map(r => r.id === id ? {
        ...r,
        status: 'cancelled' as const,
        statusLabel: statusLabels.cancelled,
      } : r));
    } catch (err) {
      console.error('Error cancelling backlog:', err);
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
    fulfillBacklog,
    cancelBacklog,
  } as const;
};
