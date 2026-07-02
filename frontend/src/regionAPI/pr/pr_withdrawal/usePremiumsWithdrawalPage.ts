import { useMemo, useState, useCallback } from 'react';
import { useSetupBranch } from '@/features/parameters/setup-organization/branch';
import { useSystemUsers } from '@/regionAPI/ac/users';
import { useSetupWarehouse } from '@/regionAPI/st/st_warehouses/hook';

export interface WithdrawalFormData {
  withdrawalNo: string;
  withdrawalDate: string;
  branch: string;
  customerCode: string;
  customerName: string;
  employeeCode: string;
  employeeName: string;
  warehouseCode: string;
  warehouseName: string;
  purpose: string;
  recordedBy?: string;
  recordedAt?: string;
}

export interface WithdrawalItem {
  id: number;
  productCode: string;
  productName: string;
  qty: number;
  unitPrice: number;
  totalPrice: number;
  warehouse: string;
}

export interface WithdrawalRecord {
  id: number;
  docNo: string;
  withdrawalDate: string;
  customerName: string;
  totalQty: number;
  totalAmount: number;
  status: string;
  recordedBy?: string;
  recordedAt?: string;
}

export const usePremiumsWithdrawalPage = () => {
  const { items: branches, loading: branchLoading } = useSetupBranch();
  const { data: employees, loading: employeeLoading, fetchUsers } = useSystemUsers();
  const { items: warehouses, loading: warehouseLoading } = useSetupWarehouse();

  const [records, setRecords] = useState<WithdrawalRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchRecords = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      // TODO: Replace with actual API call
    } catch (err) {
      console.error('Error fetching withdrawal records:', err);
      setError('ไม่สามารถดึงข้อมูลใบเบิกสินค้าได้');
    } finally {
      setLoading(false);
    }
  }, []);

  const createRecord = useCallback(async (form: WithdrawalFormData, items: WithdrawalItem[]) => {
    setError(null);
    try {
      // TODO: Replace with actual API call
      const newRecord: WithdrawalRecord = {
        id: Date.now(),
        docNo: form.withdrawalNo,
        withdrawalDate: form.withdrawalDate,
        customerName: form.customerName,
        totalQty: items.reduce((sum, it) => sum + it.qty, 0),
        totalAmount: items.reduce((sum, it) => sum + it.totalPrice, 0),
        status: 'รอดำเนินการ',
        recordedBy: form.recordedBy,
        recordedAt: form.recordedAt,
      };
      setRecords(prev => [newRecord, ...prev]);
      return newRecord;
    } catch (err) {
      console.error('Error creating withdrawal:', err);
      throw err;
    }
  }, []);

  const updateRecord = useCallback(async (id: number, form: WithdrawalFormData, items: WithdrawalItem[]) => {
    setError(null);
    try {
      // TODO: Replace with actual API call
      setRecords(prev => prev.map(r => r.id === id ? {
        ...r,
        docNo: form.withdrawalNo,
        withdrawalDate: form.withdrawalDate,
        customerName: form.customerName,
        totalQty: items.reduce((sum, it) => sum + it.qty, 0),
        totalAmount: items.reduce((sum, it) => sum + it.totalPrice, 0),
      } : r));
    } catch (err) {
      console.error('Error updating withdrawal:', err);
      throw err;
    }
  }, []);

  const deleteRecord = useCallback(async (id: number) => {
    setError(null);
    try {
      // TODO: Replace with actual API call
      setRecords(prev => prev.filter(r => r.id !== id));
    } catch (err) {
      console.error('Error deleting withdrawal:', err);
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
