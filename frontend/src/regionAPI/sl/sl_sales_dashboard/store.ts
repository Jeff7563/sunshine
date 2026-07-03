import { create } from 'zustand';
import type { SalesDashboardFilters } from './types';

const defaultFilters: SalesDashboardFilters = {
  searchTerm: '',
  dateFrom: '',
  dateTo: '',
  branch: 'all',
  documentType: 'all',
  vehicleType: 'all',
  vehicleCondition: 'all',
  source: 'all',
  status: 'all',
  openForSale: 'all',
};

interface SalesDashboardState {
  filters: SalesDashboardFilters;
  setFilters: (filters: Partial<SalesDashboardFilters>) => void;
  resetFilters: () => void;
}

export const useSalesDashboardStore = create<SalesDashboardState>((set) => ({
  filters: defaultFilters,
  setFilters: (filters) => set((state) => ({
    filters: { ...state.filters, ...filters },
  })),
  resetFilters: () => set({ filters: defaultFilters }),
}));
