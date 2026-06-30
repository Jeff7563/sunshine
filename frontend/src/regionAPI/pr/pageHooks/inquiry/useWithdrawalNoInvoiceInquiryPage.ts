import { useMemo, useState, useCallback } from 'react';
import { useSetupBranch } from '@/features/parameters/setup-organization/branch';
import { useSetupWarehouse } from '@/regionAPI/st/st_warehouses/hook';

export interface WithdrawalNoInvoiceFilter {
  branchCode?: string;
  warehouseCode?: string;
  customerCode?: string;
  employeeCode?: string;
  fromDate?: string;
  toDate?: string;
  agingDays?: number;
}

export interface WithdrawalNoInvoiceRecord {
  id: number;
  withdrawalNo: string;
  withdrawalDate: string;
  branchCode: string;
  branchName: string;
  customerCode: string;
  customerName: string;
  employeeCode: string;
  employeeName: string;
  totalItems: number;
  totalQty: number;
  totalAmount: number;
  agingDays: number;
  jobNo?: string;
  vehicleNo?: string;
  remarks?: string;
  status: string;
  statusLabel: string;
}

export interface WithdrawalNoInvoiceSummary {
  totalWithdrawals: number;
  totalQty: number;
  totalAmount: number;
  avgAgingDays: number;
  overdueCount: number;
}

export const useWithdrawalNoInvoiceInquiryPage = () => {
  const { items: branches, loading: branchLoading } = useSetupBranch();
  const { items: warehouses, loading: warehouseLoading } = useSetupWarehouse();

  const [results] = useState<WithdrawalNoInvoiceRecord[]>([]);
  const [filters, setFilters] = useState<WithdrawalNoInvoiceFilter>({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const statusLabels = {
    pending: 'รอออกใบกำกับ',
    processing: 'กำลังดำเนินการ',
    overdue: 'เกินกำหนด',
  } as const;

  const fetchWithdrawals = useCallback(async (newFilters?: WithdrawalNoInvoiceFilter) => {
    setLoading(true);
    setError(null);
    try {
      // TODO: Replace with actual API call
      if (newFilters) {
        setFilters(newFilters);
      }
    } catch (err) {
      console.error('Error fetching withdrawals without invoice:', err);
      setError('ไม่สามารถดึงข้อมูลใบเบิกที่ยังไม่ออกใบกำกับได้');
    } finally {
      setLoading(false);
    }
  }, []);

  const getSummary = useCallback((): WithdrawalNoInvoiceSummary => {
    const totalWithdrawals = results.length;
    const totalQty = results.reduce((sum, r) => sum + r.totalQty, 0);
    const totalAmount = results.reduce((sum, r) => sum + r.totalAmount, 0);
    const avgAgingDays = totalWithdrawals > 0 
      ? results.reduce((sum, r) => sum + r.agingDays, 0) / totalWithdrawals 
      : 0;
    const overdueCount = results.filter(r => r.status === 'overdue').length;
    return {
      totalWithdrawals,
      totalQty,
      totalAmount,
      avgAgingDays: Math.round(avgAgingDays * 10) / 10,
      overdueCount,
    };
  }, [results]);

  const getByCustomer = useCallback((customerCode: string) => {
    return results.filter(r => r.customerCode === customerCode);
  }, [results]);

  const getByEmployee = useCallback((employeeCode: string) => {
    return results.filter(r => r.employeeCode === employeeCode);
  }, [results]);

  const getOverdueItems = useCallback((daysThreshold: number = 30) => {
    return results.filter(r => r.agingDays >= daysThreshold);
  }, [results]);

  const getAgingBreakdown = useCallback(() => {
    return {
      '0-7': results.filter(r => r.agingDays <= 7).length,
      '8-14': results.filter(r => r.agingDays > 7 && r.agingDays <= 14).length,
      '15-30': results.filter(r => r.agingDays > 14 && r.agingDays <= 30).length,
      '31-60': results.filter(r => r.agingDays > 30 && r.agingDays <= 60).length,
      '60+': results.filter(r => r.agingDays > 60).length,
    };
  }, [results]);

  const exportToExcel = useCallback(async () => {
    setError(null);
    try {
      // TODO: Replace with actual export logic
    } catch (err) {
      console.error('Error exporting to Excel:', err);
      throw err;
    }
  }, [results]);

  const masterDataLoading = useMemo(() => 
    branchLoading || warehouseLoading,
    [branchLoading, warehouseLoading]
  );

  return {
    results,
    filters,
    loading,
    error,
    masterDataLoading,
    branches: branches || [],
    warehouses: warehouses || [],
    statusLabels,
    search: fetchWithdrawals,
    setFilters,
    getSummary,
    getByCustomer,
    getByEmployee,
    getOverdueItems,
    getAgingBreakdown,
    exportToExcel,
  } as const;
};
