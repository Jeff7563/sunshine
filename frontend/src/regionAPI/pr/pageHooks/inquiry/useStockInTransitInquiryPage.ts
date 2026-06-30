import { useMemo, useState, useCallback } from 'react';
import { useSetupBranch } from '@/features/parameters/setup-organization/branch';
import { useSetupWarehouse } from '@/regionAPI/st/st_warehouses/hook';

export interface StockInTransitFilter {
  fromBranchCode?: string;
  toBranchCode?: string;
  warehouseCode?: string;
  productCode?: string;
  fromDate?: string;
  toDate?: string;
  status?: string;
}

export interface StockInTransitRecord {
  id: number;
  transferNo: string;
  transferDate: string;
  productCode: string;
  productName: string;
  fromBranch: string;
  fromWarehouse: string;
  toBranch: string;
  toWarehouse: string;
  qty: number;
  unitCost: number;
  totalCost: number;
  transportMethod: string;
  trackingNo?: string;
  shippedDate?: string;
  expectedArrivalDate?: string;
  daysInTransit: number;
  status: string;
  statusLabel: string;
}

export interface StockInTransitSummary {
  totalTransfers: number;
  totalQty: number;
  totalValue: number;
  avgDaysInTransit: number;
  overdueCount: number;
}

export const useStockInTransitInquiryPage = () => {
  const { items: branches, loading: branchLoading } = useSetupBranch();
  const { items: warehouses, loading: warehouseLoading } = useSetupWarehouse();

  const [results] = useState<StockInTransitRecord[]>([]);
  const [filters, setFilters] = useState<StockInTransitFilter>({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const statusLabels = {
    shipped: 'จัดส่งแล้ว',
    in_transit: 'อยู่ระหว่างทาง',
    delayed: 'ล่าช้า',
    arrived: 'ถึงปลายทาง',
  } as const;

  const fetchInTransitItems = useCallback(async (newFilters?: StockInTransitFilter) => {
    setLoading(true);
    setError(null);
    try {
      // TODO: Replace with actual API call
      if (newFilters) {
        setFilters(newFilters);
      }
    } catch (err) {
      console.error('Error fetching stock in transit:', err);
      setError('ไม่สามารถดึงข้อมูลสินค้าระหว่างทางได้');
    } finally {
      setLoading(false);
    }
  }, []);

  const getSummary = useCallback((): StockInTransitSummary => {
    const totalTransfers = results.length;
    const totalQty = results.reduce((sum, r) => sum + r.qty, 0);
    const totalValue = results.reduce((sum, r) => sum + r.totalCost, 0);
    const avgDaysInTransit = totalTransfers > 0 
      ? results.reduce((sum, r) => sum + r.daysInTransit, 0) / totalTransfers 
      : 0;
    const overdueCount = results.filter(r => r.status === 'delayed').length;
    return {
      totalTransfers,
      totalQty,
      totalValue,
      avgDaysInTransit: Math.round(avgDaysInTransit * 10) / 10,
      overdueCount,
    };
  }, [results]);

  const getByRoute = useCallback((fromBranch: string, toBranch: string) => {
    return results.filter(r => r.fromBranch === fromBranch && r.toBranch === toBranch);
  }, [results]);

  const getOverdueItems = useCallback(() => {
    return results.filter(r => r.status === 'delayed');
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
    search: fetchInTransitItems,
    setFilters,
    getSummary,
    getByRoute,
    getOverdueItems,
    exportToExcel,
  } as const;
};
