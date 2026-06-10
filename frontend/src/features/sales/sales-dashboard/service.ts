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
      let filtered = [...mockSalesCases];
      
      if (filters.searchTerm) {
        const term = filters.searchTerm.toLowerCase();
        filtered = filtered.filter(item => 
          item.contractNo.toLowerCase().includes(term) || 
          item.invoiceNo?.toLowerCase().includes(term) || 
          item.customerName.toLowerCase().includes(term)
        );
      }
      if (filters.dateFrom) {
        filtered = filtered.filter(item => item.date >= filters.dateFrom);
      }
      if (filters.dateTo) {
        filtered = filtered.filter(item => item.date <= filters.dateTo);
      }
      if (filters.branch && filters.branch !== 'all') {
        filtered = filtered.filter(item => item.branch === filters.branch);
      }
      if (filters.documentType && filters.documentType !== 'all') {
        filtered = filtered.filter(item => item.documentType === filters.documentType);
      }
      if (filters.vehicleType && filters.vehicleType !== 'all') {
        filtered = filtered.filter(item => item.vehicleType === filters.vehicleType);
      }
      if (filters.vehicleCondition && filters.vehicleCondition !== 'all') {
        filtered = filtered.filter(item => item.vehicleCondition === filters.vehicleCondition);
      }
      if (filters.source && filters.source !== 'all') {
        filtered = filtered.filter(item => item.source === filters.source);
      }
      if (filters.status && filters.status !== 'all') {
        filtered = filtered.filter(item => item.status === filters.status);
      }
      if (filters.openForSale && filters.openForSale !== 'all') {
        filtered = filtered.filter(item => (filters.openForSale === 'opened' ? item.openForSale : !item.openForSale));
      }

      window.setTimeout(() => resolve(filtered), 200);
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
