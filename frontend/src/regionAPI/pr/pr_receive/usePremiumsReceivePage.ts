import { useMemo, useState, useCallback } from 'react';
import { useSetupBranch } from '@/features/parameters/setup-organization/branch';
import { useSystemUsers } from '@/regionAPI/ac/users';
import { useVendorCompany } from '@/regionAPI';
import { useSetupWarehouse } from '@/regionAPI/st/st_warehouses/hook';
import { useNumberSetup } from '@/features/parameters/setup-document/setup-number';
import { useVatConfig } from '@/regionAPI/vat';

export interface ReceiveFormData {
  receiveNo: string;
  receiveDate: string;
  branch: string;
  poNo: string;
  employee: string;
  warehouseCode: string;
  warehouseName: string;
  deliveryNote: string;
  supplierCode: string;
  supplierName: string;
  credit?: number;
  recordedBy?: string;
  recordedAt?: string;
}

export interface ReceiveItem {
  id: number;
  productCode: string;
  productName: string;
  qty: number;
  unitPrice: number;
  totalPrice: number;
  warehouse: string;
}

export interface ReceiveRecord {
  id: number;
  docNo: string;
  receiveDate: string;
  supplier: string;
  productCode: string;
  qty: number;
  warehouse: string;
  status?: string;
  recordedBy?: string;
  recordedAt?: string;
  updatedBy?: string;
  updatedAt?: string;
}

export const usePremiumsReceivePage = () => {
  const { items: branches, loading: branchLoading } = useSetupBranch();
  const { data: employees, loading: employeeLoading, fetchUsers } = useSystemUsers();
  const { data: vendors, loading: vendorLoading } = useVendorCompany();
  const { items: warehouses, loading: warehouseLoading } = useSetupWarehouse();
  const { documents } = useNumberSetup();
  const documentCodes = useMemo(() => documents.filter(d => d.run).map(d => d.code), [documents]);
  const { data: vatConfigs } = useVatConfig();

  const [records, setRecords] = useState<ReceiveRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchRecords = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      // TODO: Replace with actual API call
      // const result = await premiumsReceiveAPI.listRecords();
      // setRecords(result);
    } catch (err) {
      console.error('Error fetching receive records:', err);
      setError('ไม่สามารถดึงข้อมูลใบรับสินค้าได้');
    } finally {
      setLoading(false);
    }
  }, []);

  const createRecord = useCallback(async (form: ReceiveFormData, items: ReceiveItem[]) => {
    setError(null);
    try {
      // TODO: Replace with actual API call
      // await premiumsReceiveAPI.create({ ...form, items });
      const newRecord: ReceiveRecord = {
        id: Date.now(),
        docNo: form.receiveNo,
        receiveDate: form.receiveDate,
        supplier: form.supplierName,
        productCode: items[0]?.productCode || '-',
        qty: items.reduce((sum, it) => sum + it.qty, 0),
        warehouse: form.branch,
        status: 'เรียบร้อย',
        recordedBy: form.recordedBy,
        recordedAt: form.recordedAt,
      };
      setRecords(prev => [newRecord, ...prev]);
      return newRecord;
    } catch (err) {
      console.error('Error creating receive record:', err);
      throw err;
    }
  }, []);

  const updateRecord = useCallback(async (id: number, form: ReceiveFormData, items: ReceiveItem[]) => {
    setError(null);
    try {
      // TODO: Replace with actual API call
      // await premiumsReceiveAPI.update(id, { ...form, items });
      setRecords(prev => prev.map(r => r.id === id ? {
        ...r,
        docNo: form.receiveNo,
        receiveDate: form.receiveDate,
        supplier: form.supplierName,
        productCode: items[0]?.productCode || '-',
        qty: items.reduce((sum, it) => sum + it.qty, 0),
        warehouse: form.branch,
      } : r));
    } catch (err) {
      console.error('Error updating receive record:', err);
      throw err;
    }
  }, []);

  const deleteRecord = useCallback(async (id: number) => {
    setError(null);
    try {
      // TODO: Replace with actual API call
      // await premiumsReceiveAPI.delete(id);
      setRecords(prev => prev.filter(r => r.id !== id));
    } catch (err) {
      console.error('Error deleting receive record:', err);
      throw err;
    }
  }, []);

  const masterDataLoading = useMemo(() => 
    branchLoading || employeeLoading || vendorLoading || warehouseLoading,
    [branchLoading, employeeLoading, vendorLoading, warehouseLoading]
  );

  return {
    records,
    loading,
    error,
    masterDataLoading,
    branches: branches || [],
    employees: employees || [],
    vendors: vendors || [],
    warehouses: warehouses || [],
    documentCodes: documentCodes || [],
    vatConfigs: vatConfigs || [],
    refetch: fetchRecords,
    fetchEmployees: fetchUsers,
    createRecord,
    updateRecord,
    deleteRecord,
  } as const;
};
