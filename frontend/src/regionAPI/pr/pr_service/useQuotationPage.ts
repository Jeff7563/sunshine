import { useMemo, useState, useCallback } from 'react';
import { useSetupBranch } from '@/features/parameters/setup-organization/branch';
import { useSystemUsers } from '@/regionAPI/ac/users';
import { useVatConfig } from '@/regionAPI/vat';

export interface QuotationFormData {
  quotationNo: string;
  quotationDate: string;
  validUntil: string;
  branch: string;
  customerCode: string;
  customerName: string;
  customerAddress?: string;
  customerPhone?: string;
  customerEmail?: string;
  contactPerson?: string;
  salesPerson: string;
  paymentTerms: string;
  deliveryTerms?: string;
  remarks?: string;
  recordedBy?: string;
  recordedAt?: string;
}

export interface QuotationItem {
  id: number;
  productCode: string;
  productName: string;
  description?: string;
  qty: number;
  unit: string;
  unitPrice: number;
  discount: number;
  discountAmount: number;
  vatRate: number;
  vatAmount: number;
  totalPrice: number;
}

export interface QuotationRecord {
  id: number;
  docNo: string;
  quotationDate: string;
  validUntil: string;
  customerName: string;
  salesPerson: string;
  totalItems: number;
  subtotal: number;
  discount: number;
  vatAmount: number;
  grandTotal: number;
  status: 'draft' | 'sent' | 'accepted' | 'rejected' | 'expired' | 'converted';
  statusLabel: string;
  recordedBy?: string;
  recordedAt?: string;
}

export const useQuotationPage = () => {
  const { items: branches, loading: branchLoading } = useSetupBranch();
  const { data: employees, loading: employeeLoading, fetchUsers } = useSystemUsers();
  const { data: vatConfigs } = useVatConfig();

  const [records, setRecords] = useState<QuotationRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const statusLabels = {
    draft: 'ฉบับร่าง',
    sent: 'ส่งแล้ว',
    accepted: 'ลูกค้าตอบรับ',
    rejected: 'ลูกค้าปฏิเสธ',
    expired: 'หมดอายุ',
    converted: 'แปลงเป็นใบสั่งซื้อ',
  } as const;

  const fetchRecords = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      // TODO: Replace with actual API call
    } catch (err) {
      console.error('Error fetching quotation records:', err);
      setError('ไม่สามารถดึงข้อมูลใบเสนอราคาได้');
    } finally {
      setLoading(false);
    }
  }, []);

  const createRecord = useCallback(async (form: QuotationFormData, items: QuotationItem[]) => {
    setError(null);
    try {
      // TODO: Replace with actual API call
      const subtotal = items.reduce((sum, it) => sum + (it.unitPrice * it.qty), 0);
      const discount = items.reduce((sum, it) => sum + it.discountAmount, 0);
      const vatAmount = items.reduce((sum, it) => sum + it.vatAmount, 0);
      const newRecord: QuotationRecord = {
        id: Date.now(),
        docNo: form.quotationNo,
        quotationDate: form.quotationDate,
        validUntil: form.validUntil,
        customerName: form.customerName,
        salesPerson: form.salesPerson,
        totalItems: items.length,
        subtotal,
        discount,
        vatAmount,
        grandTotal: subtotal - discount + vatAmount,
        status: 'draft',
        statusLabel: statusLabels.draft,
        recordedBy: form.recordedBy,
        recordedAt: form.recordedAt,
      };
      setRecords(prev => [newRecord, ...prev]);
      return newRecord;
    } catch (err) {
      console.error('Error creating quotation:', err);
      throw err;
    }
  }, []);

  const updateRecord = useCallback(async (id: number, form: QuotationFormData, items: QuotationItem[]) => {
    setError(null);
    try {
      // TODO: Replace with actual API call
      const subtotal = items.reduce((sum, it) => sum + (it.unitPrice * it.qty), 0);
      const discount = items.reduce((sum, it) => sum + it.discountAmount, 0);
      const vatAmount = items.reduce((sum, it) => sum + it.vatAmount, 0);
      setRecords(prev => prev.map(r => r.id === id ? {
        ...r,
        docNo: form.quotationNo,
        quotationDate: form.quotationDate,
        validUntil: form.validUntil,
        customerName: form.customerName,
        salesPerson: form.salesPerson,
        totalItems: items.length,
        subtotal,
        discount,
        vatAmount,
        grandTotal: subtotal - discount + vatAmount,
      } : r));
    } catch (err) {
      console.error('Error updating quotation:', err);
      throw err;
    }
  }, []);

  const sendQuotation = useCallback(async (id: number) => {
    setError(null);
    try {
      // TODO: Replace with actual API call
      setRecords(prev => prev.map(r => r.id === id ? {
        ...r,
        status: 'sent' as const,
        statusLabel: statusLabels.sent,
      } : r));
    } catch (err) {
      console.error('Error sending quotation:', err);
      throw err;
    }
  }, []);

  const convertToOrder = useCallback(async (id: number) => {
    setError(null);
    try {
      // TODO: Replace with actual API call
      setRecords(prev => prev.map(r => r.id === id ? {
        ...r,
        status: 'converted' as const,
        statusLabel: statusLabels.converted,
      } : r));
    } catch (err) {
      console.error('Error converting quotation:', err);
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
    statusLabels,
    refetch: fetchRecords,
    fetchEmployees: fetchUsers,
    createRecord,
    updateRecord,
    sendQuotation,
    convertToOrder,
    updateStatus,
  } as const;
};
