import { useState, useMemo, useEffect } from 'react';
// ปิดไว้: st_vehicle_stock_movement ยังไม่พร้อมบน backend (relation does not exist)
// import { useStVehicleStockMovement } from '@/regionAPI/st/st_vehicle_stock_movement/queries';
import { useStStockReceive } from '../st_stock_receive/queries';
import { useStStockTransfer } from '../st_stock_transfer/queries';
import { useStStockRepair } from '../st_stock_repair/queries';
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
  // NOTE: ตาราง st_vehicle_stock_movement ยังไม่พร้อมใช้งานบน backend (relation
  // does not exist → 500 → เด้ง /status/500). movements ไม่ได้ถูกใช้สร้าง cases
  // อยู่แล้ว จึงปิด fetch ไว้ก่อน — เปิดคืนโดยเอา comment ออกเมื่อ backend พร้อม.
  // const { loading: loadingMovements, loadData: fetchMovements } = useStVehicleStockMovement();
  const loadingMovements = false;
  const { allItems: receives, fetchItems: fetchReceives } = useStStockReceive();
  const { items: transfers, fetchItems: fetchTransfers } = useStStockTransfer();
  const { allItems: repairs, fetchItems: fetchRepairs } = useStStockRepair();

  const [filters, setFilters] = useState<StockDashboardFilters>(DEFAULT_STOCK_DASHBOARD_FILTERS);

  useEffect(() => {
    // fetchMovements(); // ปิดไว้: st_vehicle_stock_movement ยังไม่พร้อม
    fetchReceives();
    fetchTransfers();
    fetchRepairs();
  }, [fetchReceives, fetchTransfers, fetchRepairs]);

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
    // fetchMovements(); // ปิดไว้: st_vehicle_stock_movement ยังไม่พร้อม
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
