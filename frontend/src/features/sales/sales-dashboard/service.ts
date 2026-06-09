import { requestJson } from '@/regionAPI/shared/fetch';
import type { SalesDashboardCase, SalesDashboardFilters } from './types';
import { mockSalesCases } from './mocks/mockSalesCases';

const useMock = (import.meta.env.VITE_SALES_DASHBOARD_USE_MOCK === 'true') || import.meta.env.DEV;

const buildQueryParams = (filters: SalesDashboardFilters) => {
  const params: Record<string, string> = {};

  if (filters.searchTerm) params.search = filters.searchTerm;
  if (filters.dateFrom) params.dateFrom = filters.dateFrom;
  if (filters.dateTo) params.dateTo = filters.dateTo;
  if (filters.branch && filters.branch !== 'all') params.branch = filters.branch;
  if (filters.documentType && filters.documentType !== 'all') params.documentType = filters.documentType;
  if (filters.vehicleType && filters.vehicleType !== 'all') params.vehicleType = filters.vehicleType;
  if (filters.vehicleCondition && filters.vehicleCondition !== 'all') params.vehicleCondition = filters.vehicleCondition;
  if (filters.source && filters.source !== 'all') params.source = filters.source;
  if (filters.status && filters.status !== 'all') params.status = filters.status;
  if (filters.openForSale && filters.openForSale !== 'all') params.openForSale = filters.openForSale;

  return params;
};

export const fetchSalesDashboardCases = async (
  filters: SalesDashboardFilters,
): Promise<SalesDashboardCase[]> => {
  if (useMock) {
    return new Promise((resolve) => {
      window.setTimeout(() => resolve(mockSalesCases), 200);
    });
  }

  const params = buildQueryParams(filters);
  const query = new URLSearchParams(params).toString();
  const endpoint = `/api/sales/dashboard/cases${query ? `?${query}` : ''}`;

  return requestJson<SalesDashboardCase[]>(endpoint, { method: 'GET' }, 'Failed to fetch sales dashboard cases');
};

export const cancelSalesDashboardCase = async (id: number): Promise<void> => {
  if (useMock) {
    return;
  }

  await requestJson<void>(`/api/sales/dashboard/cases/${id}/cancel`, { method: 'POST' }, 'Failed to cancel case');
};

export const updateOpenForSaleStatus = async (
  id: number,
  openForSale: boolean,
): Promise<void> => {
  if (useMock) {
    return;
  }

  await requestJson<void>(`/api/sales/dashboard/cases/${id}/open-for-sale`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ openForSale }),
  }, 'Failed to update open-for-sale status');
};
