import { useMemo, useState, useCallback } from 'react';
import { useSetupBranch } from '@/features/parameters/setup-organization/branch';
import { useSetupWarehouse } from '@/regionAPI/st/st_warehouses/hook';

export interface InTransitItem {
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
  expectedArrivalDate?: string;
  daysInTransit: number;
  status: 'shipped' | 'in_transit' | 'delayed' | 'arrived';
  statusLabel: string;
}

export interface InTransitFilter {
  fromBranchCode?: string;
  toBranchCode?: string;
  fromDate?: string;
  toDate?: string;
  productCode?: string;
  status?: string;
}

export interface InTransitSummary {
  totalItems: number;
  totalQty: number;
  totalValue: number;
  avgDaysInTransit: number;
  delayedCount: number;
}

export const useInTransitPage = () => {
  const { items: branches, loading: branchLoading } = useSetupBranch();
  const { items: warehouses, loading: warehouseLoading } = useSetupWarehouse();

  const [items] = useState<InTransitItem[]>([]);
  const [filters, setFilters] = useState<InTransitFilter>({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const statusLabels = {
    shipped: 'จัดส่งแล้ว',
    in_transit: 'อยู่ระหว่างทาง',
    delayed: 'ล่าช้า',
    arrived: 'ถึงปลายทาง',
  } as const;

  const fetchItems = useCallback(async (newFilters?: InTransitFilter) => {
    setLoading(true);
    setError(null);
    try {
      // TODO: Replace with actual API call
      if (newFilters) {
        setFilters(newFilters);
      }
    } catch (err) {
      console.error('Error fetching in-transit items:', err);
      setError('ไม่สามารถดึงข้อมูลสินค้าระหว่างทางได้');
    } finally {
      setLoading(false);
    }
  }, []);

  const getSummary = useCallback((): InTransitSummary => {
    const totalItems = items.length;
    const totalQty = items.reduce((sum, it) => sum + it.qty, 0);
    const totalValue = items.reduce((sum, it) => sum + it.totalCost, 0);
    const avgDaysInTransit = totalItems > 0 
      ? items.reduce((sum, it) => sum + it.daysInTransit, 0) / totalItems 
      : 0;
    const delayedCount = items.filter(it => it.status === 'delayed').length;

    return {
      totalItems,
      totalQty,
      totalValue,
      avgDaysInTransit: Math.round(avgDaysInTransit * 10) / 10,
      delayedCount,
    };
  }, [items]);

  const getDelayedItems = useCallback(() => {
    return items.filter(it => it.status === 'delayed');
  }, [items]);

  const getItemsByRoute = useCallback((fromBranch: string, toBranch: string) => {
    return items.filter(it => it.fromBranch === fromBranch && it.toBranch === toBranch);
  }, [items]);

  const masterDataLoading = useMemo(() => 
    branchLoading || warehouseLoading,
    [branchLoading, warehouseLoading]
  );

  return {
    items,
    filters,
    loading,
    error,
    masterDataLoading,
    branches: branches || [],
    warehouses: warehouses || [],
    statusLabels,
    refetch: fetchItems,
    setFilters,
    getSummary,
    getDelayedItems,
    getItemsByRoute,
  } as const;
};
