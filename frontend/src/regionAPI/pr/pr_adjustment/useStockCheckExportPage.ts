import { useMemo, useState, useCallback } from 'react';
import { useSetupBranch } from '@/features/parameters/setup-organization/branch';
import { useSetupWarehouse } from '@/regionAPI/st/st_warehouses/hook';

export interface StockCheckFilter {
  branchCode?: string;
  warehouseCode?: string;
  category?: string;
  productCode?: string;
  fromDate?: string;
  toDate?: string;
  includeZeroStock?: boolean;
}

export interface StockCheckItem {
  productCode: string;
  productName: string;
  category: string;
  unit: string;
  warehouseCode: string;
  warehouseName: string;
  systemQty: number;
  reservedQty: number;
  availableQty: number;
  unitCost: number;
  totalValue: number;
  lastMovementDate?: string;
  lotNo?: string;
}

export interface ExportHistory {
  id: number;
  exportDate: string;
  fileName: string;
  recordCount: number;
  filters: StockCheckFilter;
  exportedBy: string;
}

export const useStockCheckExportPage = () => {
  const { items: branches, loading: branchLoading } = useSetupBranch();
  const { items: warehouses, loading: warehouseLoading } = useSetupWarehouse();

  const [stockData] = useState<StockCheckItem[]>([]);
  const [exportHistory, setExportHistory] = useState<ExportHistory[]>([]);
  const [filters, setFilters] = useState<StockCheckFilter>({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchStockData = useCallback(async (newFilters?: StockCheckFilter) => {
    setLoading(true);
    setError(null);
    try {
      // TODO: Replace with actual API call
      if (newFilters) {
        setFilters(newFilters);
      }
    } catch (err) {
      console.error('Error fetching stock data:', err);
      setError('ไม่สามารถดึงข้อมูลสต็อกได้');
    } finally {
      setLoading(false);
    }
  }, []);

  const exportToExcel = useCallback(async () => {
    setError(null);
    try {
      // TODO: Replace with actual export logic
      const newExport: ExportHistory = {
        id: Date.now(),
        exportDate: new Date().toISOString(),
        fileName: `stock-check-${new Date().toISOString().slice(0, 10)}.xlsx`,
        recordCount: stockData.length,
        filters,
        exportedBy: localStorage.getItem('userName') || 'System',
      };
      setExportHistory(prev => [newExport, ...prev]);
      return newExport;
    } catch (err) {
      console.error('Error exporting to Excel:', err);
      throw err;
    }
  }, [stockData, filters]);

  const exportToCsv = useCallback(async () => {
    setError(null);
    try {
      // TODO: Replace with actual export logic
      const newExport: ExportHistory = {
        id: Date.now(),
        exportDate: new Date().toISOString(),
        fileName: `stock-check-${new Date().toISOString().slice(0, 10)}.csv`,
        recordCount: stockData.length,
        filters,
        exportedBy: localStorage.getItem('userName') || 'System',
      };
      setExportHistory(prev => [newExport, ...prev]);
      return newExport;
    } catch (err) {
      console.error('Error exporting to CSV:', err);
      throw err;
    }
  }, [stockData, filters]);

  const getSummary = useCallback(() => {
    return {
      totalItems: stockData.length,
      totalQty: stockData.reduce((sum, it) => sum + it.systemQty, 0),
      totalValue: stockData.reduce((sum, it) => sum + it.totalValue, 0),
      zeroStockItems: stockData.filter(it => it.availableQty === 0).length,
    };
  }, [stockData]);

  const masterDataLoading = useMemo(() => 
    branchLoading || warehouseLoading,
    [branchLoading, warehouseLoading]
  );

  return {
    stockData,
    exportHistory,
    filters,
    loading,
    error,
    masterDataLoading,
    branches: branches || [],
    warehouses: warehouses || [],
    refetch: fetchStockData,
    setFilters,
    exportToExcel,
    exportToCsv,
    getSummary,
  } as const;
};
