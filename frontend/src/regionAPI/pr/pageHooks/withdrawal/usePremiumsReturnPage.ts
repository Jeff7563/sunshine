import { useMemo, useState, useCallback } from 'react';
import { useSetupBranch } from '@/features/parameters/setup-organization/branch';
import { useSystemUsers } from '@/regionAPI/ac/users';
import { useVatConfig } from '@/regionAPI/vat';

export interface PremiumsReturnFormData {
  returnNo: string;
  returnDate: string;
  branch: string;
  customerCode: string;
  customerName: string;
  invoiceType: string;
  description: string;
  recordedBy?: string;
  recordedAt?: string;
}

export interface PremiumsReturnItem {
  id: number;
  description: string;
  amount: number;
  vatRate: number;
  vatAmount: number;
  totalAmount: number;
}

export interface PremiumsReturnRecord {
  id: number;
  docNo: string;
  returnDate: string;
  customerName: string;
  invoiceType: string;
  totalAmount: number;
  status: string;
  recordedBy?: string;
  recordedAt?: string;
}

export const usePremiumsReturnPage = () => {
  const { items: branches, loading: branchLoading } = useSetupBranch();
  const { data: employees, loading: employeeLoading, fetchUsers } = useSystemUsers();
  const { data: vatConfigs } = useVatConfig();

  const [records, setRecords] = useState<PremiumsReturnRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchRecords = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      // TODO: Replace with actual API call
    } catch (err) {
      console.error('Error fetching return records:', err);
      setError('ไม่สามารถดึงข้อมูลใบกำกับภาษีค่าอื่นๆ ได้');
    } finally {
      setLoading(false);
    }
  }, []);

  const createRecord = useCallback(async (form: PremiumsReturnFormData, items: PremiumsReturnItem[]) => {
    setError(null);
    try {
      // TODO: Replace with actual API call
      const newRecord: PremiumsReturnRecord = {
        id: Date.now(),
        docNo: form.returnNo,
        returnDate: form.returnDate,
        customerName: form.customerName,
        invoiceType: form.invoiceType,
        totalAmount: items.reduce((sum, it) => sum + it.totalAmount, 0),
        status: 'เรียบร้อย',
        recordedBy: form.recordedBy,
        recordedAt: form.recordedAt,
      };
      setRecords(prev => [newRecord, ...prev]);
      return newRecord;
    } catch (err) {
      console.error('Error creating return record:', err);
      throw err;
    }
  }, []);

  const updateRecord = useCallback(async (id: number, form: PremiumsReturnFormData, items: PremiumsReturnItem[]) => {
    setError(null);
    try {
      // TODO: Replace with actual API call
      setRecords(prev => prev.map(r => r.id === id ? {
        ...r,
        docNo: form.returnNo,
        returnDate: form.returnDate,
        customerName: form.customerName,
        invoiceType: form.invoiceType,
        totalAmount: items.reduce((sum, it) => sum + it.totalAmount, 0),
      } : r));
    } catch (err) {
      console.error('Error updating return record:', err);
      throw err;
    }
  }, []);

  const deleteRecord = useCallback(async (id: number) => {
    setError(null);
    try {
      // TODO: Replace with actual API call
      setRecords(prev => prev.filter(r => r.id !== id));
    } catch (err) {
      console.error('Error deleting return record:', err);
      throw err;
    }
  }, []);

  const masterDataLoading = useMemo(() => 
    branchLoading || employeeLoading,
    [branchLoading, employeeLoading]
  );

  return {
    records,
    loading,
    error,
    masterDataLoading,
    branches: branches || [],
    employees: employees || [],
    vatConfigs: vatConfigs || [],
    refetch: fetchRecords,
    fetchEmployees: fetchUsers,
    createRecord,
    updateRecord,
    deleteRecord,
  } as const;
};
