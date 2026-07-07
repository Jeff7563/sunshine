import { useState, useMemo, useEffect } from 'react';
import { useStVehicleStockMovement } from '@/regionAPI/st/st_vehicle_stock_movement/hook';
import { useStStockReceive } from '../st_stock_receive/hook';
import { useStStockTransfer } from '../st_stock_transfer/hook';
import { useStStockRepair } from '../st_stock_repair/hook';
import type { StockDashboardFilters } from './types';
import { buildDashboardCases, filterDashboardCases, collectStockDashboardBranchOptions } from './utils/buildDashboardCases';

export const DEFAULT_STOCK_DASHBOARD_FILTERS: StockDashboardFilters = {
  searchTerm: '',
  dateFrom: '',
  dateTo: '',
  branches: [],
  documentTypes: [],
  statuses: [],
  vehicleTypes: [],
  vehicleConditions: [],
};

export const useStStockDashboard = () => {
  const { loading: loadingMovements, loadData: fetchMovements } = useStVehicleStockMovement();
  const { allItems: receives, fetchItems: fetchReceives } = useStStockReceive();
  const { items: transfers, fetchItems: fetchTransfers } = useStStockTransfer();
  const { allItems: repairs, fetchItems: fetchRepairs } = useStStockRepair();

  const [filters, setFilters] = useState<StockDashboardFilters>(DEFAULT_STOCK_DASHBOARD_FILTERS);

  useEffect(() => {
    fetchMovements();
    fetchReceives();
    fetchTransfers();
    fetchRepairs();
  }, [fetchMovements, fetchReceives, fetchTransfers, fetchRepairs]);

  const cases = useMemo(
    () => buildDashboardCases(receives, transfers, repairs),
    [receives, transfers, repairs],
  );

  const filteredCases = useMemo(
    () => filterDashboardCases(cases, filters),
    [cases, filters],
  );

  const branchOptions = useMemo(() => collectStockDashboardBranchOptions(cases), [cases]);

  const todayStr = new Date().toISOString().split('T')[0];
  const dashboardData = {
    receivesToday: receives
      .filter((r) => r.receive_date === todayStr)
      .reduce((sum, r) => sum + r.vehicles.length, 0),
    pendingTransfers: transfers.filter((t) => t.status !== 'completed' && t.status !== 'cancelled').length,
    pendingRepairs: repairs.filter((r) => r.current_status !== 'completed' && r.current_status !== 'cancelled').length,
  };

  const updateFilters = (changes: Partial<StockDashboardFilters>) => {
    setFilters((prev) => ({ ...prev, ...changes }));
  };

  const resetFilters = () => {
    setFilters(DEFAULT_STOCK_DASHBOARD_FILTERS);
  };

  const refresh = () => {
    fetchMovements();
    fetchReceives();
    fetchTransfers();
    fetchRepairs();
  };

  return {
    cases: filteredCases,
    filters,
    updateFilters,
    resetFilters,
    dashboardData,
    refresh,
    loading: loadingMovements,
    branchOptions,
  };
};

/** @deprecated Use useStStockDashboard */
export const useStockDashboard = useStStockDashboard;
