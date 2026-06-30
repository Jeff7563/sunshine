import { useMemo, useState, useCallback } from 'react';
import { useSetupBranch } from '@/features/parameters/setup-organization/branch';
import { useSystemUsers } from '@/regionAPI/ac/users';
import { useSetupWarehouse } from '@/regionAPI/st/st_warehouses/hook';

export interface PickingSlipFormData {
  pickingNo: string;
  pickingDate: string;
  fromBranch: string;
  fromWarehouseCode: string;
  fromWarehouseName: string;
  serviceCenterCode: string;
  serviceCenterName: string;
  orderNo?: string;
  requestedBy: string;
  preparedBy: string;
  remarks?: string;
  recordedBy?: string;
  recordedAt?: string;
}

export interface PickingSlipItem {
  id: number;
  productCode: string;
  productName: string;
  requestedQty: number;
  availableQty: number;
  pickedQty: number;
  unitPrice: number;
  totalPrice: number;
  location?: string;
  lotNo?: string;
  serialNo?: string;
}

export interface PickingSlipRecord {
  id: number;
  docNo: string;
  pickingDate: string;
  serviceCenter: string;
  totalItems: number;
  totalQty: number;
  totalAmount: number;
  status: 'draft' | 'picking' | 'ready' | 'shipped' | 'delivered' | 'cancelled';
  statusLabel: string;
  recordedBy?: string;
  recordedAt?: string;
}

export const usePickingSlipPage = () => {
  const { items: branches, loading: branchLoading } = useSetupBranch();
  const { data: employees, loading: employeeLoading, fetchUsers } = useSystemUsers();
  const { items: warehouses, loading: warehouseLoading } = useSetupWarehouse();

  const [records, setRecords] = useState<PickingSlipRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const statusLabels = {
    draft: 'ฉบับร่าง',
    picking: 'กำลังจัด',
    ready: 'พร้อมส่ง',
    shipped: 'จัดส่งแล้ว',
    delivered: 'ส่งถึงแล้ว',
    cancelled: 'ยกเลิก',
  } as const;

  const fetchRecords = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      // TODO: Replace with actual API call
    } catch (err) {
      console.error('Error fetching picking slip records:', err);
      setError('ไม่สามารถดึงข้อมูลใบจ่ายสินค้าได้');
    } finally {
      setLoading(false);
    }
  }, []);

  const createRecord = useCallback(async (form: PickingSlipFormData, items: PickingSlipItem[]) => {
    setError(null);
    try {
      // TODO: Replace with actual API call
      const newRecord: PickingSlipRecord = {
        id: Date.now(),
        docNo: form.pickingNo,
        pickingDate: form.pickingDate,
        serviceCenter: form.serviceCenterName,
        totalItems: items.length,
        totalQty: items.reduce((sum, it) => sum + it.pickedQty, 0),
        totalAmount: items.reduce((sum, it) => sum + it.totalPrice, 0),
        status: 'draft',
        statusLabel: statusLabels.draft,
        recordedBy: form.recordedBy,
        recordedAt: form.recordedAt,
      };
      setRecords(prev => [newRecord, ...prev]);
      return newRecord;
    } catch (err) {
      console.error('Error creating picking slip:', err);
      throw err;
    }
  }, []);

  const updateStatus = useCallback(async (id: number, newStatus: string) => {
    setError(null);
    try {
      // TODO: Replace with actual API call
      setRecords(prev => prev.map(r => r.id === id ? {
        ...r,
        status: newStatus as any,
        statusLabel: statusLabels[newStatus as keyof typeof statusLabels] || newStatus,
      } : r));
    } catch (err) {
      console.error('Error updating status:', err);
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
    updateStatus,
  } as const;
};
