import { useMemo, useState, useCallback } from 'react';
import { useSetupBranch } from '@/features/parameters/setup-organization/branch';
import { useVendorCompany } from '@/regionAPI';
import { useSetupWarehouse } from '@/regionAPI/st/st_warehouses/hook';

export interface ReturnVendorFormData {
  returnNo: string;
  returnDate: string;
  branch: string;
  vendorCode: string;
  vendorName: string;
  warehouseCode: string;
  warehouseName: string;
  originalReceiveNo?: string;
  returnReason: string;
  contactPerson?: string;
  expectedRefundDate?: string;
  remarks?: string;
  recordedBy?: string;
  recordedAt?: string;
}

export interface ReturnVendorItem {
  id: number;
  productCode: string;
  productName: string;
  returnQty: number;
  unitCost: number;
  totalCost: number;
  reason: string;
  condition: string;
  lotNo?: string;
  serialNo?: string;
}

export interface ReturnVendorRecord {
  id: number;
  docNo: string;
  returnDate: string;
  vendorName: string;
  originalReceiveNo?: string;
  totalItems: number;
  totalQty: number;
  totalValue: number;
  refundStatus: 'pending' | 'approved' | 'shipped' | 'received' | 'refunded' | 'cancelled';
  refundStatusLabel: string;
  recordedBy?: string;
  recordedAt?: string;
}

export const useReturnVendorPage = () => {
  const { items: branches, loading: branchLoading } = useSetupBranch();
  const { data: vendors, loading: vendorLoading } = useVendorCompany();
  const { items: warehouses, loading: warehouseLoading } = useSetupWarehouse();

  const [records, setRecords] = useState<ReturnVendorRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const refundStatusLabels = {
    pending: 'รออนุมัติ',
    approved: 'อนุมัติแล้ว',
    shipped: 'ส่งคืนแล้ว',
    received: 'ผู้จำหน่ายรับแล้ว',
    refunded: 'คืนเงินแล้ว',
    cancelled: 'ยกเลิก',
  } as const;

  const fetchRecords = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      // TODO: Replace with actual API call
    } catch (err) {
      console.error('Error fetching return vendor records:', err);
      setError('ไม่สามารถดึงข้อมูลใบส่งคืนผู้จำหน่ายได้');
    } finally {
      setLoading(false);
    }
  }, []);

  const createRecord = useCallback(async (form: ReturnVendorFormData, items: ReturnVendorItem[]) => {
    setError(null);
    try {
      // TODO: Replace with actual API call
      const newRecord: ReturnVendorRecord = {
        id: Date.now(),
        docNo: form.returnNo,
        returnDate: form.returnDate,
        vendorName: form.vendorName,
        originalReceiveNo: form.originalReceiveNo,
        totalItems: items.length,
        totalQty: items.reduce((sum, it) => sum + it.returnQty, 0),
        totalValue: items.reduce((sum, it) => sum + it.totalCost, 0),
        refundStatus: 'pending',
        refundStatusLabel: refundStatusLabels.pending,
        recordedBy: form.recordedBy,
        recordedAt: form.recordedAt,
      };
      setRecords(prev => [newRecord, ...prev]);
      return newRecord;
    } catch (err) {
      console.error('Error creating return vendor:', err);
      throw err;
    }
  }, []);

  const updateStatus = useCallback(async (id: number, newStatus: string) => {
    setError(null);
    try {
      // TODO: Replace with actual API call
      setRecords(prev => prev.map(r => r.id === id ? {
        ...r,
        refundStatus: newStatus as any,
        refundStatusLabel: refundStatusLabels[newStatus as keyof typeof refundStatusLabels] || newStatus,
      } : r));
    } catch (err) {
      console.error('Error updating status:', err);
      throw err;
    }
  }, []);

  const masterDataLoading = useMemo(() => 
    branchLoading || vendorLoading || warehouseLoading,
    [branchLoading, vendorLoading, warehouseLoading]
  );

  return {
    records,
    loading,
    error,
    masterDataLoading,
    branches: branches || [],
    vendors: vendors || [],
    warehouses: warehouses || [],
    refundStatusLabels,
    refetch: fetchRecords,
    createRecord,
    updateStatus,
  } as const;
};
