import { useMemo, useState, useCallback } from 'react';
import { useSetupBranch } from '@/features/parameters/setup-organization/branch';
import { useSetupWarehouse } from '@/regionAPI/st/st_warehouses/hook';

export interface StockBalanceFilter {
  branchCode?: string;
  warehouseCode?: string;
  category?: string;
  productCode?: string;
  productName?: string;
  includeZeroStock?: boolean;
  asOfDate?: string;
}

export interface StockBalanceRecord {
  id: number;
  productCode: string;
  productName: string;
  category: string;
  unit: string;
  warehouseCode: string;
  warehouseName: string;
  branchCode: string;
  branchName: string;
  onHandQty: number;
  reservedQty: number;
  availableQty: number;
  inTransitQty: number;
  backorderQty: number;
  avgCost: number;
  lastCost: number;
  sellPrice: number;
  totalValue: number;
  minStock: number;
  maxStock: number;
  reorderPoint: number;
  lastMovementDate?: string;
  stockStatus: 'normal' | 'low' | 'out' | 'over';
  stockStatusLabel: string;
}

export interface StockBalanceSummary {
  totalItems: number;
  totalQty: number;
  totalValue: number;
  lowStockCount: number;
  outOfStockCount: number;
  overStockCount: number;
}

export const useStockBalanceInquiryPage = () => {
  const { items: branches, loading: branchLoading } = useSetupBranch();
  const { items: warehouses, loading: warehouseLoading } = useSetupWarehouse();

  const [results] = useState<StockBalanceRecord[]>([]);
  const [filters, setFilters] = useState<StockBalanceFilter>({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const stockStatusLabels = {
    normal: 'ปกติ',
    low: 'ต่ำกว่ากำหนด',
    out: 'หมด',
    over: 'เกินกำหนด',
  } as const;

  const fetchStockBalance = useCallback(async (newFilters?: StockBalanceFilter) => {
    setLoading(true);
    setError(null);
    try {
      // TODO: Replace with actual API call
      if (newFilters) {
        setFilters(newFilters);
      }
    } catch (err) {
      console.error('Error fetching stock balance:', err);
      setError('ไม่สามารถดึงข้อมูลสินค้าคงเหลือได้');
    } finally {
      setLoading(false);
    }
  }, []);

  const getSummary = useCallback((): StockBalanceSummary => {
    return {
      totalItems: results.length,
      totalQty: results.reduce((sum, r) => sum + r.onHandQty, 0),
      totalValue: results.reduce((sum, r) => sum + r.totalValue, 0),
      lowStockCount: results.filter(r => r.stockStatus === 'low').length,
      outOfStockCount: results.filter(r => r.stockStatus === 'out').length,
      overStockCount: results.filter(r => r.stockStatus === 'over').length,
    };
  }, [results]);

  const getLowStockItems = useCallback(() => {
    return results.filter(r => r.stockStatus === 'low' || r.stockStatus === 'out');
  }, [results]);

  const getOverStockItems = useCallback(() => {
    return results.filter(r => r.stockStatus === 'over');
  }, [results]);

  const getByWarehouse = useCallback((warehouseCode: string) => {
    return results.filter(r => r.warehouseCode === warehouseCode);
  }, [results]);

  const getByCategory = useCallback((category: string) => {
    return results.filter(r => r.category === category);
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
    stockStatusLabels,
    search: fetchStockBalance,
    setFilters,
    getSummary,
    getLowStockItems,
    getOverStockItems,
    getByWarehouse,
    getByCategory,
    exportToExcel,
  } as const;
};
