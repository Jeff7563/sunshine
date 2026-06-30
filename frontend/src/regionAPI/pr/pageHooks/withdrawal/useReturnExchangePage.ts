import { useMemo, useState, useCallback } from 'react';
import { useSetupBranch } from '@/features/parameters/setup-organization/branch';
import { useSystemUsers } from '@/regionAPI/ac/users';
import { useSetupWarehouse } from '@/regionAPI/st/st_warehouses/hook';

export interface ReturnExchangeFormData {
  returnNo: string;
  returnDate: string;
  branch: string;
  customerCode: string;
  customerName: string;
  originalInvoiceNo: string;
  warehouseCode: string;
  warehouseName: string;
  returnType: 'return' | 'exchange';
  reason: string;
  recordedBy?: string;
  recordedAt?: string;
}

export interface ReturnExchangeItem {
  id: number;
  productCode: string;
  productName: string;
  returnQty: number;
  exchangeQty?: number;
  unitPrice: number;
  totalPrice: number;
  condition: string;
}

export interface ReturnExchangeRecord {
  id: number;
  docNo: string;
  returnDate: string;
  customerName: string;
  returnType: string;
  totalQty: number;
  totalAmount: number;
  status: string;
  recordedBy?: string;
  recordedAt?: string;
}

export const useReturnExchangePage = () => {
  const { items: branches, loading: branchLoading } = useSetupBranch();
  const { data: employees, loading: employeeLoading, fetchUsers } = useSystemUsers();
  const { items: warehouses, loading: warehouseLoading } = useSetupWarehouse();

  const [records, setRecords] = useState<ReturnExchangeRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchRecords = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      // TODO: Replace with actual API call
    } catch (err) {
      console.error('Error fetching return/exchange records:', err);
      setError('ไม่สามารถดึงข้อมูลใบรับคืน/เปลี่ยนสินค้าได้');
    } finally {
      setLoading(false);
    }
  }, []);

  const createRecord = useCallback(async (form: ReturnExchangeFormData, items: ReturnExchangeItem[]) => {
    setError(null);
    try {
      // TODO: Replace with actual API call
      const newRecord: ReturnExchangeRecord = {
        id: Date.now(),
        docNo: form.returnNo,
        returnDate: form.returnDate,
        customerName: form.customerName,
        returnType: form.returnType === 'return' ? 'รับคืน' : 'เปลี่ยน',
        totalQty: items.reduce((sum, it) => sum + it.returnQty, 0),
        totalAmount: items.reduce((sum, it) => sum + it.totalPrice, 0),
        status: 'รอดำเนินการ',
        recordedBy: form.recordedBy,
        recordedAt: form.recordedAt,
      };
      setRecords(prev => [newRecord, ...prev]);
      return newRecord;
    } catch (err) {
      console.error('Error creating return/exchange:', err);
      throw err;
    }
  }, []);

  const updateRecord = useCallback(async (id: number, form: ReturnExchangeFormData, items: ReturnExchangeItem[]) => {
    setError(null);
    try {
      // TODO: Replace with actual API call
      setRecords(prev => prev.map(r => r.id === id ? {
        ...r,
        docNo: form.returnNo,
        returnDate: form.returnDate,
        customerName: form.customerName,
        returnType: form.returnType === 'return' ? 'รับคืน' : 'เปลี่ยน',
        totalQty: items.reduce((sum, it) => sum + it.returnQty, 0),
        totalAmount: items.reduce((sum, it) => sum + it.totalPrice, 0),
      } : r));
    } catch (err) {
      console.error('Error updating return/exchange:', err);
      throw err;
    }
  }, []);

  const deleteRecord = useCallback(async (id: number) => {
    setError(null);
    try {
      // TODO: Replace with actual API call
      setRecords(prev => prev.filter(r => r.id !== id));
    } catch (err) {
      console.error('Error deleting return/exchange:', err);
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
