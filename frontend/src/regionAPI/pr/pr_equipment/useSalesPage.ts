import { useMemo, useState, useCallback } from 'react';
import { useSetupBranch } from '@/features/parameters/setup-organization/branch';
import { useSystemUsers } from '@/regionAPI/ac/users';
import { useSetupWarehouse } from '@/regionAPI/st/st_warehouses/hook';
import { useVatConfig } from '@/regionAPI/vat';

export interface SalesFormData {
  salesNo: string;
  salesDate: string;
  branch: string;
  customerCode: string;
  customerName: string;
  customerPhone?: string;
  employeeCode: string;
  employeeName: string;
  warehouseCode: string;
  warehouseName: string;
  paymentMethod: 'cash' | 'credit' | 'transfer';
  discountAmount: number;
  recordedBy?: string;
  recordedAt?: string;
}

export interface SalesItem {
  id: number;
  productCode: string;
  productName: string;
  productType: 'product' | 'gift';
  qty: number;
  unitPrice: number;
  discount: number;
  vatRate: number;
  vatAmount: number;
  totalPrice: number;
}

export interface SalesRecord {
  id: number;
  docNo: string;
  salesDate: string;
  customerName: string;
  totalQty: number;
  subtotal: number;
  discount: number;
  vatAmount: number;
  grandTotal: number;
  paymentMethod: string;
  status: string;
  recordedBy?: string;
  recordedAt?: string;
}

export const useSalesPage = () => {
  const { items: branches, loading: branchLoading } = useSetupBranch();
  const { data: employees, loading: employeeLoading, fetchUsers } = useSystemUsers();
  const { items: warehouses, loading: warehouseLoading } = useSetupWarehouse();
  const { data: vatConfigs } = useVatConfig();

  const [records, setRecords] = useState<SalesRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchRecords = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      // TODO: Replace with actual API call
    } catch (err) {
      console.error('Error fetching sales records:', err);
      setError('ไม่สามารถดึงข้อมูลการขายได้');
    } finally {
      setLoading(false);
    }
  }, []);

  const createRecord = useCallback(async (form: SalesFormData, items: SalesItem[]) => {
    setError(null);
    try {
      // TODO: Replace with actual API call
      const subtotal = items.reduce((sum, it) => sum + (it.totalPrice - it.vatAmount), 0);
      const vatAmount = items.reduce((sum, it) => sum + it.vatAmount, 0);
      const newRecord: SalesRecord = {
        id: Date.now(),
        docNo: form.salesNo,
        salesDate: form.salesDate,
        customerName: form.customerName,
        totalQty: items.reduce((sum, it) => sum + it.qty, 0),
        subtotal,
        discount: form.discountAmount,
        vatAmount,
        grandTotal: subtotal + vatAmount - form.discountAmount,
        paymentMethod: form.paymentMethod === 'cash' ? 'เงินสด' : form.paymentMethod === 'credit' ? 'เครดิต' : 'โอนเงิน',
        status: 'ขายสำเร็จ',
        recordedBy: form.recordedBy,
        recordedAt: form.recordedAt,
      };
      setRecords(prev => [newRecord, ...prev]);
      return newRecord;
    } catch (err) {
      console.error('Error creating sales record:', err);
      throw err;
    }
  }, []);

  const updateRecord = useCallback(async (id: number, form: SalesFormData, items: SalesItem[]) => {
    setError(null);
    try {
      // TODO: Replace with actual API call
      const subtotal = items.reduce((sum, it) => sum + (it.totalPrice - it.vatAmount), 0);
      const vatAmount = items.reduce((sum, it) => sum + it.vatAmount, 0);
      setRecords(prev => prev.map(r => r.id === id ? {
        ...r,
        docNo: form.salesNo,
        salesDate: form.salesDate,
        customerName: form.customerName,
        totalQty: items.reduce((sum, it) => sum + it.qty, 0),
        subtotal,
        discount: form.discountAmount,
        vatAmount,
        grandTotal: subtotal + vatAmount - form.discountAmount,
        paymentMethod: form.paymentMethod === 'cash' ? 'เงินสด' : form.paymentMethod === 'credit' ? 'เครดิต' : 'โอนเงิน',
      } : r));
    } catch (err) {
      console.error('Error updating sales record:', err);
      throw err;
    }
  }, []);

  const deleteRecord = useCallback(async (id: number) => {
    setError(null);
    try {
      // TODO: Replace with actual API call
      setRecords(prev => prev.filter(r => r.id !== id));
    } catch (err) {
      console.error('Error deleting sales record:', err);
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
    vatConfigs: vatConfigs || [],
    refetch: fetchRecords,
    fetchEmployees: fetchUsers,
    createRecord,
    updateRecord,
    deleteRecord,
  } as const;
};
