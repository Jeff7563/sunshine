import { useMemo, useState, useCallback } from 'react';
import { useSetupBranch } from '@/features/parameters/setup-organization/branch';
import { useSystemUsers } from '@/regionAPI/ac/users';
import { useSetupWarehouse } from '@/regionAPI/st/st_warehouses/hook';

export interface EquipmentGiftWithdrawalFormData {
  withdrawalNo: string;
  withdrawalDate: string;
  branch: string;
  customerCode: string;
  customerName: string;
  jobNo: string;
  vehicleNo?: string;
  employeeCode: string;
  employeeName: string;
  warehouseCode: string;
  warehouseName: string;
  withdrawalType: 'equipment' | 'gift' | 'both';
  recordedBy?: string;
  recordedAt?: string;
}

export interface EquipmentGiftItem {
  id: number;
  productCode: string;
  productName: string;
  productType: 'equipment' | 'gift';
  qty: number;
  unitPrice: number;
  totalPrice: number;
  serialNo?: string;
  warehouse: string;
}

export interface EquipmentGiftWithdrawalRecord {
  id: number;
  docNo: string;
  withdrawalDate: string;
  customerName: string;
  jobNo: string;
  equipmentQty: number;
  giftQty: number;
  totalAmount: number;
  status: string;
  recordedBy?: string;
  recordedAt?: string;
}

export const useEquipmentGiftWithdrawalPage = () => {
  const { items: branches, loading: branchLoading } = useSetupBranch();
  const { data: employees, loading: employeeLoading, fetchUsers } = useSystemUsers();
  const { items: warehouses, loading: warehouseLoading } = useSetupWarehouse();

  const [records, setRecords] = useState<EquipmentGiftWithdrawalRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchRecords = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      // TODO: Replace with actual API call
    } catch (err) {
      console.error('Error fetching equipment/gift withdrawal records:', err);
      setError('ไม่สามารถดึงข้อมูลใบเบิกของแถม+อุปกรณ์ได้');
    } finally {
      setLoading(false);
    }
  }, []);

  const createRecord = useCallback(async (form: EquipmentGiftWithdrawalFormData, items: EquipmentGiftItem[]) => {
    setError(null);
    try {
      // TODO: Replace with actual API call
      const equipmentItems = items.filter(it => it.productType === 'equipment');
      const giftItems = items.filter(it => it.productType === 'gift');
      const newRecord: EquipmentGiftWithdrawalRecord = {
        id: Date.now(),
        docNo: form.withdrawalNo,
        withdrawalDate: form.withdrawalDate,
        customerName: form.customerName,
        jobNo: form.jobNo,
        equipmentQty: equipmentItems.reduce((sum, it) => sum + it.qty, 0),
        giftQty: giftItems.reduce((sum, it) => sum + it.qty, 0),
        totalAmount: items.reduce((sum, it) => sum + it.totalPrice, 0),
        status: 'รอดำเนินการ',
        recordedBy: form.recordedBy,
        recordedAt: form.recordedAt,
      };
      setRecords(prev => [newRecord, ...prev]);
      return newRecord;
    } catch (err) {
      console.error('Error creating equipment/gift withdrawal:', err);
      throw err;
    }
  }, []);

  const updateRecord = useCallback(async (id: number, form: EquipmentGiftWithdrawalFormData, items: EquipmentGiftItem[]) => {
    setError(null);
    try {
      // TODO: Replace with actual API call
      const equipmentItems = items.filter(it => it.productType === 'equipment');
      const giftItems = items.filter(it => it.productType === 'gift');
      setRecords(prev => prev.map(r => r.id === id ? {
        ...r,
        docNo: form.withdrawalNo,
        withdrawalDate: form.withdrawalDate,
        customerName: form.customerName,
        jobNo: form.jobNo,
        equipmentQty: equipmentItems.reduce((sum, it) => sum + it.qty, 0),
        giftQty: giftItems.reduce((sum, it) => sum + it.qty, 0),
        totalAmount: items.reduce((sum, it) => sum + it.totalPrice, 0),
      } : r));
    } catch (err) {
      console.error('Error updating equipment/gift withdrawal:', err);
      throw err;
    }
  }, []);

  const deleteRecord = useCallback(async (id: number) => {
    setError(null);
    try {
      // TODO: Replace with actual API call
      setRecords(prev => prev.filter(r => r.id !== id));
    } catch (err) {
      console.error('Error deleting equipment/gift withdrawal:', err);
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
    refetch: fetchRecords,
    fetchEmployees: fetchUsers,
    createRecord,
    updateRecord,
    deleteRecord,
  } as const;
};
