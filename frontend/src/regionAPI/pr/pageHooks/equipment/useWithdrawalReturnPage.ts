import { useMemo, useState, useCallback } from 'react';
import { useSetupBranch } from '@/features/parameters/setup-organization/branch';
import { useSystemUsers } from '@/regionAPI/ac/users';
import { useSetupWarehouse } from '@/regionAPI/st/st_warehouses/hook';

export interface WithdrawalReturnFormData {
  returnNo: string;
  returnDate: string;
  branch: string;
  originalWithdrawalNo: string;
  customerCode: string;
  customerName: string;
  jobNo: string;
  warehouseCode: string;
  warehouseName: string;
  returnReason: string;
  recordedBy?: string;
  recordedAt?: string;
}

export interface WithdrawalReturnItem {
  id: number;
  productCode: string;
  productName: string;
  productType: 'equipment' | 'gift';
  returnQty: number;
  condition: 'good' | 'damaged' | 'defective';
  serialNo?: string;
  remarks?: string;
}

export interface WithdrawalReturnRecord {
  id: number;
  docNo: string;
  returnDate: string;
  originalWithdrawalNo: string;
  customerName: string;
  totalReturnQty: number;
  status: string;
  recordedBy?: string;
  recordedAt?: string;
}

export const useWithdrawalReturnPage = () => {
  const { items: branches, loading: branchLoading } = useSetupBranch();
  const { data: employees, loading: employeeLoading, fetchUsers } = useSystemUsers();
  const { items: warehouses, loading: warehouseLoading } = useSetupWarehouse();

  const [records, setRecords] = useState<WithdrawalReturnRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchRecords = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      // TODO: Replace with actual API call
    } catch (err) {
      console.error('Error fetching withdrawal return records:', err);
      setError('ไม่สามารถดึงข้อมูลใบรับคืนจากการเบิกได้');
    } finally {
      setLoading(false);
    }
  }, []);

  const createRecord = useCallback(async (form: WithdrawalReturnFormData, items: WithdrawalReturnItem[]) => {
    setError(null);
    try {
      // TODO: Replace with actual API call
      const newRecord: WithdrawalReturnRecord = {
        id: Date.now(),
        docNo: form.returnNo,
        returnDate: form.returnDate,
        originalWithdrawalNo: form.originalWithdrawalNo,
        customerName: form.customerName,
        totalReturnQty: items.reduce((sum, it) => sum + it.returnQty, 0),
        status: 'รอตรวจสอบ',
        recordedBy: form.recordedBy,
        recordedAt: form.recordedAt,
      };
      setRecords(prev => [newRecord, ...prev]);
      return newRecord;
    } catch (err) {
      console.error('Error creating withdrawal return:', err);
      throw err;
    }
  }, []);

  const updateRecord = useCallback(async (id: number, form: WithdrawalReturnFormData, items: WithdrawalReturnItem[]) => {
    setError(null);
    try {
      // TODO: Replace with actual API call
      setRecords(prev => prev.map(r => r.id === id ? {
        ...r,
        docNo: form.returnNo,
        returnDate: form.returnDate,
        originalWithdrawalNo: form.originalWithdrawalNo,
        customerName: form.customerName,
        totalReturnQty: items.reduce((sum, it) => sum + it.returnQty, 0),
      } : r));
    } catch (err) {
      console.error('Error updating withdrawal return:', err);
      throw err;
    }
  }, []);

  const deleteRecord = useCallback(async (id: number) => {
    setError(null);
    try {
      // TODO: Replace with actual API call
      setRecords(prev => prev.filter(r => r.id !== id));
    } catch (err) {
      console.error('Error deleting withdrawal return:', err);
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
