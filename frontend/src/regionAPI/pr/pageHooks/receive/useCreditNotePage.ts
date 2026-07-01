import { useMemo, useState, useCallback } from 'react';
import { useSetupBranch } from '@/features/parameters/setup-organization/branch';
import { useVendorCompany } from '@/regionAPI';
import { useSetupWarehouse } from '@/regionAPI/st/st_warehouses/hook';
import { useVatConfig } from '@/regionAPI/vat';

export interface CreditNoteFormData {
  creditNoteNo: string;
  creditNoteDate: string;
  branch: string;
  customerCode: string;
  customerName: string;
  warehouseCode: string;
  warehouseName: string;
  reason: string;
  originalInvoiceNo?: string;
  recordedBy?: string;
  recordedAt?: string;
}

export interface CreditNoteItem {
  id: number;
  productCode: string;
  productName: string;
  qty: number;
  unitPrice: number;
  totalPrice: number;
  reason?: string;
}

export interface CreditNoteRecord {
  id: number;
  docNo: string;
  creditNoteDate: string;
  customerName: string;
  totalAmount: number;
  status: string;
  recordedBy?: string;
  recordedAt?: string;
}

export const useCreditNotePage = () => {
  const { items: branches, loading: branchLoading } = useSetupBranch();
  const { data: customers, loading: customerLoading } = useVendorCompany();
  const { items: warehouses, loading: warehouseLoading } = useSetupWarehouse();
  const { data: vatConfigs } = useVatConfig();

  const [records, setRecords] = useState<CreditNoteRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchRecords = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      // TODO: Replace with actual API call
    } catch (err) {
      console.error('Error fetching credit note records:', err);
      setError('ไม่สามารถดึงข้อมูลใบลดหนี้ได้');
    } finally {
      setLoading(false);
    }
  }, []);

  const createRecord = useCallback(async (form: CreditNoteFormData, items: CreditNoteItem[]) => {
    setError(null);
    try {
      // TODO: Replace with actual API call
      const newRecord: CreditNoteRecord = {
        id: Date.now(),
        docNo: form.creditNoteNo,
        creditNoteDate: form.creditNoteDate,
        customerName: form.customerName,
        totalAmount: items.reduce((sum, it) => sum + it.totalPrice, 0),
        status: 'เรียบร้อย',
        recordedBy: form.recordedBy,
        recordedAt: form.recordedAt,
      };
      setRecords(prev => [newRecord, ...prev]);
      return newRecord;
    } catch (err) {
      console.error('Error creating credit note:', err);
      throw err;
    }
  }, []);

  const updateRecord = useCallback(async (id: number, form: CreditNoteFormData, items: CreditNoteItem[]) => {
    setError(null);
    try {
      // TODO: Replace with actual API call
      setRecords(prev => prev.map(r => r.id === id ? {
        ...r,
        docNo: form.creditNoteNo,
        creditNoteDate: form.creditNoteDate,
        customerName: form.customerName,
        totalAmount: items.reduce((sum, it) => sum + it.totalPrice, 0),
      } : r));
    } catch (err) {
      console.error('Error updating credit note:', err);
      throw err;
    }
  }, []);

  const deleteRecord = useCallback(async (id: number) => {
    setError(null);
    try {
      // TODO: Replace with actual API call
      setRecords(prev => prev.filter(r => r.id !== id));
    } catch (err) {
      console.error('Error deleting credit note:', err);
      throw err;
    }
  }, []);

  const masterDataLoading = useMemo(() => 
    branchLoading || customerLoading || warehouseLoading,
    [branchLoading, customerLoading, warehouseLoading]
  );

  return {
    records,
    loading,
    error,
    masterDataLoading,
    branches: branches || [],
    customers: customers || [],
    warehouses: warehouses || [],
    vatConfigs: vatConfigs || [],
    refetch: fetchRecords,
    createRecord,
    updateRecord,
    deleteRecord,
  } as const;
};
