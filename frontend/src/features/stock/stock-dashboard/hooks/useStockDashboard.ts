import { useState, useMemo } from 'react';
import { mockStockCases } from '../mocks/mockStockCases';
import type { StockDashboardCase, StockDashboardFilters } from '../types';

export const useStockDashboard = () => {
  const [cases, setCases] = useState<StockDashboardCase[]>(mockStockCases);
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

  const filteredCases = useMemo(() => {
    return cases.filter((c) => {
      // 1. Search (Chassis, Document No, License Plate)
      if (filters.searchTerm) {
        const q = filters.searchTerm.toLowerCase();
        const docNo = c.documentNo.toLowerCase();
        const chassis = c.chassisNo.toLowerCase();
        const license = c.licensePlate?.toLowerCase() || '';
        if (!docNo.includes(q) && !chassis.includes(q) && !license.includes(q)) return false;
      }
      // 2. Branch
      if (filters.branch !== 'all' && c.branch !== filters.branch) return false;
      // 3. Document Type
      if (filters.documentType !== 'all' && c.documentType !== filters.documentType) return false;
      // 4. Status
      if (filters.status !== 'all' && c.status !== filters.status) return false;
      // 5. Vehicle Type
      if (filters.vehicleType !== 'all' && c.vehicleType !== filters.vehicleType) return false;
      // 6. Vehicle Condition
      if (filters.vehicleCondition !== 'all' && c.vehicleCondition !== filters.vehicleCondition) return false;
      // 7. Date Range (Optional for mock)
      if (filters.dateFrom && c.date < filters.dateFrom) return false;
      if (filters.dateTo && c.date > filters.dateTo) return false;
      return true;
    });
  }, [cases, filters]);

  // Derived metrics
  const totalReceives = cases.filter(c => c.documentType === 'รับเข้าสต็อก' && c.date === '2023-10-15').length;
  const pendingTransfers = cases.filter(c => c.documentType === 'โอนย้ายสต็อก' && c.status !== 'completed').length;
  const pendingRepairs = cases.filter(c => c.documentType === 'แจ้งซ่อม/ต้นทุน' && c.status !== 'completed').length;

  const dashboardData = {
    receivesToday: totalReceives,
    pendingTransfers: pendingTransfers,
    pendingRepairs: pendingRepairs,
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
    // In a real app, this would re-fetch data.
    // For now, it just resets filters or logs.
    console.log('Refreshing stock dashboard data...');
  };

  return {
    cases: filteredCases,
    filters,
    updateFilters,
    resetFilters,
    dashboardData,
    refresh,
  };
};
