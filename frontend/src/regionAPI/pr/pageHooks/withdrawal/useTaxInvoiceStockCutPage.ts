import { useMemo, useState, useCallback } from 'react';
import { useSetupBranch } from '@/features/parameters/setup-organization/branch';
import { useSystemUsers } from '@/regionAPI/ac/users';
import { useSetupWarehouse } from '@/regionAPI/st/st_warehouses/hook';
import { useVatConfig } from '@/regionAPI/vat';

export interface TaxInvoiceFormData {
  invoiceNo: string;
  invoiceDate: string;
  branch: string;
  customerCode: string;
  customerName: string;
  customerAddress: string;
  customerTaxId: string;
  warehouseCode: string;
  warehouseName: string;
  paymentMethod: string;
  dueDate?: string;
  recordedBy?: string;
  recordedAt?: string;
}

export interface TaxInvoiceItem {
  id: number;
  productCode: string;
  productName: string;
  qty: number;
  unitPrice: number;
  discount: number;
  vatRate: number;
  vatAmount: number;
  totalPrice: number;
}

export interface TaxInvoiceRecord {
  id: number;
  docNo: string;
  invoiceDate: string;
  customerName: string;
  totalAmount: number;
  vatAmount: number;
  grandTotal: number;
  status: string;
  recordedBy?: string;
  recordedAt?: string;
}

export const useTaxInvoiceStockCutPage = () => {
  const { items: branches, loading: branchLoading } = useSetupBranch();
  const { data: employees, loading: employeeLoading, fetchUsers } = useSystemUsers();
  const { items: warehouses, loading: warehouseLoading } = useSetupWarehouse();
  const { data: vatConfigs } = useVatConfig();

  const [records, setRecords] = useState<TaxInvoiceRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchRecords = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      // TODO: Replace with actual API call
    } catch (err) {
      console.error('Error fetching tax invoice records:', err);
      setError('ไม่สามารถดึงข้อมูลใบกำกับภาษีได้');
    } finally {
      setLoading(false);
    }
  }, []);

  const createRecord = useCallback(async (form: TaxInvoiceFormData, items: TaxInvoiceItem[]) => {
    setError(null);
    try {
      // TODO: Replace with actual API call
      const totalAmount = items.reduce((sum, it) => sum + (it.totalPrice - it.vatAmount), 0);
      const vatAmount = items.reduce((sum, it) => sum + it.vatAmount, 0);
      const newRecord: TaxInvoiceRecord = {
        id: Date.now(),
        docNo: form.invoiceNo,
        invoiceDate: form.invoiceDate,
        customerName: form.customerName,
        totalAmount,
        vatAmount,
        grandTotal: totalAmount + vatAmount,
        status: 'ออกใบกำกับแล้ว',
        recordedBy: form.recordedBy,
        recordedAt: form.recordedAt,
      };
      setRecords(prev => [newRecord, ...prev]);
      return newRecord;
    } catch (err) {
      console.error('Error creating tax invoice:', err);
      throw err;
    }
  }, []);

  const updateRecord = useCallback(async (id: number, form: TaxInvoiceFormData, items: TaxInvoiceItem[]) => {
    setError(null);
    try {
      // TODO: Replace with actual API call
      const totalAmount = items.reduce((sum, it) => sum + (it.totalPrice - it.vatAmount), 0);
      const vatAmount = items.reduce((sum, it) => sum + it.vatAmount, 0);
      setRecords(prev => prev.map(r => r.id === id ? {
        ...r,
        docNo: form.invoiceNo,
        invoiceDate: form.invoiceDate,
        customerName: form.customerName,
        totalAmount,
        vatAmount,
        grandTotal: totalAmount + vatAmount,
      } : r));
    } catch (err) {
      console.error('Error updating tax invoice:', err);
      throw err;
    }
  }, []);

  const deleteRecord = useCallback(async (id: number) => {
    setError(null);
    try {
      // TODO: Replace with actual API call
      setRecords(prev => prev.filter(r => r.id !== id));
    } catch (err) {
      console.error('Error deleting tax invoice:', err);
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
