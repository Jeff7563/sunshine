import { useState, useMemo, useEffect } from 'react';
import { useStVehicleStockMovement } from '@/regionAPI/st/st_vehicle_stock_movement/hook';
import { useStockReceive } from '../../pd/stock-receive/hooks/useStockReceive';
import { useStockTransfer } from '../../tf/stock-transfer/hooks/useStockTransfer';
import { useStockRepair } from '../../st/stock-repair/hooks/useStockRepair';
import type { StockDashboardCase, StockDashboardFilters } from '../types';

export const useStockDashboard = () => {
  const { data: movements, loading: loadingMovements, loadData: fetchMovements } = useStVehicleStockMovement();
  const { allItems: receives, fetchItems: fetchReceives } = useStockReceive();
  const { items: transfers, fetchItems: fetchTransfers } = useStockTransfer();
  const { allItems: repairs, fetchItems: fetchRepairs } = useStockRepair();

  const [filters, setFilters] = useState<StockDashboardFilters>({
    searchTerm: '',
    branch: 'all',
    documentType: 'all',
    status: 'all',
    dateFrom: '',
    dateTo: '',
    vehicleType: 'all',
    vehicleCondition: 'all',
    source: 'all',
    openForSale: 'all',
  });

  useEffect(() => {
    fetchMovements();
    fetchReceives();
    fetchTransfers();
    fetchRepairs();
  }, [fetchMovements, fetchReceives, fetchTransfers, fetchRepairs]);

  // Convert movements and items from various modules to a unified "Case" format for the dashboard
  const cases = useMemo(() => {
    const unified: StockDashboardCase[] = [];

    // Map Receives
    receives.forEach(r => {
      r.vehicles.forEach(v => {
        unified.push({
          id: `REC-${v.id}`,
          documentNo: r.receive_id,
          documentType: 'รับเข้าสต็อก',
          date: r.receive_date,
          branch: r.branch_name,
          chassisNo: v.chassis_no,
          licensePlate: v.license_plate,
          status: r.status === 'received' ? 'completed' : r.status as any,
          vehicleType: 'new', // Logic can be refined
          vehicleCondition: r.condition === 'รถใหม่' ? 'new' : 'old',
          destinationWarehouse: r.warehouse_name,
        });
      });
    });

    // Map Transfers
    transfers.forEach(t => {
      t.vehicles.forEach(v => {
        unified.push({
          id: `TRF-${v.id}`,
          documentNo: t.transfer_no,
          documentType: 'โอนย้ายสต็อก',
          date: t.transfer_date,
          branch: t.from_branch_name || '-',
          chassisNo: v.chassis_no,
          licensePlate: (v as any).license_plate,
          status: t.status === 'completed' ? 'completed' : 'in_progress',
          vehicleType: 'new',
          vehicleCondition: v.condition === 'รถใหม่' ? 'new' : 'old',
          sourceWarehouse: t.from_warehouse_name,
          destinationWarehouse: t.to_warehouse_name,
        });
      });
    });

    // Map Repairs
    repairs.forEach(rp => {
      unified.push({
        id: `REP-${rp.id}`,
        documentNo: rp.job_no,
        documentType: 'แจ้งซ่อม/ต้นทุน',
        date: rp.record_date,
        branch: rp.branch_id.toString(), // Needs name lookup if available
        chassisNo: rp.chassis_no,
        licensePlate: rp.license_plate,
        status: rp.current_status === 'completed' ? 'completed' : 'pending',
        vehicleType: 'new',
        vehicleCondition: rp.condition === 'รถใหม่' ? 'new' : 'old',
      });
    });

    return unified.sort((a, b) => b.date.localeCompare(a.date));
  }, [receives, transfers, repairs]);

  const filteredCases = useMemo(() => {
    return cases.filter((c) => {
      if (filters.searchTerm) {
        const q = filters.searchTerm.toLowerCase();
        const docNo = c.documentNo.toLowerCase();
        const chassis = c.chassisNo.toLowerCase();
        const license = c.licensePlate?.toLowerCase() || '';
        if (!docNo.includes(q) && !chassis.includes(q) && !license.includes(q)) return false;
      }
      if (filters.branch !== 'all' && c.branch !== filters.branch) return false;
      if (filters.documentType !== 'all' && c.documentType !== filters.documentType) return false;
      if (filters.status !== 'all' && c.status !== filters.status) return false;
      if (filters.vehicleType !== 'all' && c.vehicleType !== filters.vehicleType) return false;
      if (filters.vehicleCondition !== 'all' && c.vehicleCondition !== filters.vehicleCondition) return false;
      if (filters.dateFrom && c.date < filters.dateFrom) return false;
      if (filters.dateTo && c.date > filters.dateTo) return false;
      return true;
    });
  }, [cases, filters]);

  // Derived metrics
  const todayStr = new Date().toISOString().split('T')[0];
  const receivesToday = receives.filter(r => r.receive_date === todayStr).reduce((sum, r) => sum + r.vehicles.length, 0);
  const pendingTransfers = transfers.filter(t => t.status !== 'completed' && t.status !== 'cancelled').length;
  const pendingRepairs = repairs.filter(r => r.current_status !== 'completed' && r.current_status !== 'cancelled').length;

  const dashboardData = {
    receivesToday,
    pendingTransfers,
    pendingRepairs,
  };

  const updateFilters = (changes: Partial<StockDashboardFilters>) => {
    setFilters((prev) => ({ ...prev, ...changes }));
  };

  const resetFilters = () => {
    setFilters({
      searchTerm: '',
      branch: 'all',
      documentType: 'all',
      status: 'all',
      dateFrom: '',
      dateTo: '',
      vehicleType: 'all',
      vehicleCondition: 'all',
      source: 'all',
      openForSale: 'all',
    });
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
    loading: loadingMovements
  };
};
