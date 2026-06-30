import { useMemo, useState, useCallback } from 'react';
import { useSetupBranch } from '@/features/parameters/setup-organization/branch';
import { useSetupWarehouse } from '@/regionAPI/st/st_warehouses/hook';

export interface ProductMovementFilter {
  branchCode: string;
  branchName?: string;
  warehouseCode?: string;
  productCode?: string;
  productName?: string;
  fromDate?: string;
  toDate?: string;
  movementType?: string;
}

export interface ProductMovementRecord {
  id: number;
  date: string;
  docNo: string;
  movementType: string;
  movementTypeLabel: string;
  receivedQty?: number;
  issuedQty?: number;
  balanceQty: number;
  cost: number;
  sellPrice: number;
  employeeCode: string;
  customerCode?: string;
  jobNo?: string;
  status: string;
  userId: string;
  workDateTime: string;
}

export interface ProductMovementSummary {
  openingBalance: number;
  totalReceived: number;
  totalIssued: number;
  closingBalance: number;
  totalCost: number;
}

export const useProductMovementInquiryPage = () => {
  const { items: branches, loading: branchLoading } = useSetupBranch();
  const { items: warehouses, loading: warehouseLoading } = useSetupWarehouse();

  const [results] = useState<ProductMovementRecord[]>([]);
  const [filters, setFilters] = useState<ProductMovementFilter>({ branchCode: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const movementTypeLabels = {
    receive: 'รับเข้า',
    issue: 'จ่ายออก',
    transfer_in: 'โอนเข้า',
    transfer_out: 'โอนออก',
    adjustment_in: 'ปรับเพิ่ม',
    adjustment_out: 'ปรับลด',
    return: 'รับคืน',
    sales: 'ขาย',
  } as const;

  const fetchMovements = useCallback(async (newFilters?: ProductMovementFilter) => {
    setLoading(true);
    setError(null);
    try {
      // TODO: Replace with actual API call
      if (newFilters) {
        setFilters(newFilters);
      }
    } catch (err) {
      console.error('Error fetching product movements:', err);
      setError('ไม่สามารถดึงข้อมูลการเคลื่อนไหวสินค้าได้');
    } finally {
      setLoading(false);
    }
  }, []);

  const getSummary = useCallback((): ProductMovementSummary => {
    const totalReceived = results.reduce((sum, r) => sum + (r.receivedQty || 0), 0);
    const totalIssued = results.reduce((sum, r) => sum + (r.issuedQty || 0), 0);
    const firstRecord = results[results.length - 1];
    const lastRecord = results[0];
    return {
      openingBalance: firstRecord ? firstRecord.balanceQty - (firstRecord.receivedQty || 0) + (firstRecord.issuedQty || 0) : 0,
      totalReceived,
      totalIssued,
      closingBalance: lastRecord?.balanceQty || 0,
      totalCost: results.reduce((sum, r) => sum + r.cost, 0),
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
    movementTypeLabels,
    search: fetchMovements,
    setFilters,
    getSummary,
    exportToExcel,
  } as const;
};
