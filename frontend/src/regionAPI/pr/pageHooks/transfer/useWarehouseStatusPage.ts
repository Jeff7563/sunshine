import { useMemo, useState, useCallback } from 'react';
import { useSetupBranch } from '@/features/parameters/setup-organization/branch';
import { useSetupWarehouse } from '@/regionAPI/st/st_warehouses/hook';

export interface WarehouseStatusItem {
  warehouseCode: string;
  warehouseName: string;
  branchCode: string;
  branchName: string;
  totalProducts: number;
  totalValue: number;
  lastUpdated: string;
  status: 'active' | 'inactive';
}

export interface WarehouseStockSummary {
  productCode: string;
  productName: string;
  category: string;
  onHand: number;
  reserved: number;
  available: number;
  unitCost: number;
  totalValue: number;
  minStock: number;
  maxStock: number;
  reorderPoint: number;
}

export const useWarehouseStatusPage = () => {
  const { items: branches, loading: branchLoading } = useSetupBranch();
  const { items: warehouses, loading: warehouseLoading } = useSetupWarehouse();

  const [warehouseStatuses] = useState<WarehouseStatusItem[]>([]);
  const [stockSummary] = useState<WarehouseStockSummary[]>([]);
  const [selectedWarehouse, setSelectedWarehouse] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchWarehouseStatuses = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      // TODO: Replace with actual API call
    } catch (err) {
      console.error('Error fetching warehouse statuses:', err);
      setError('ไม่สามารถดึงข้อมูลสถานะคลังสินค้าได้');
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchStockSummary = useCallback(async (warehouseCode: string) => {
    setLoading(true);
    setError(null);
    try {
      // TODO: Replace with actual API call
      setSelectedWarehouse(warehouseCode);
    } catch (err) {
      console.error('Error fetching stock summary:', err);
      setError('ไม่สามารถดึงข้อมูลสรุปสต็อกได้');
    } finally {
      setLoading(false);
    }
  }, []);

  const getLowStockItems = useCallback(() => {
    return stockSummary.filter(item => item.available <= item.reorderPoint);
  }, [stockSummary]);

  const getOverStockItems = useCallback(() => {
    return stockSummary.filter(item => item.onHand > item.maxStock);
  }, [stockSummary]);

  const masterDataLoading = useMemo(() => 
    branchLoading || warehouseLoading,
    [branchLoading, warehouseLoading]
  );

  return {
    warehouseStatuses,
    stockSummary,
    selectedWarehouse,
    loading,
    error,
    masterDataLoading,
    branches: branches || [],
    warehouses: warehouses || [],
    refetchStatuses: fetchWarehouseStatuses,
    fetchStockSummary,
    getLowStockItems,
    getOverStockItems,
  } as const;
};
