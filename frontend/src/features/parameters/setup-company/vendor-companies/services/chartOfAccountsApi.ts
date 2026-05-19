import api from '../../../../../services/api';

interface ApiResponse<T> {
  status?: string;
  data?: T;
  message?: string | null;
}

export interface ChartOfAccountLookupItem {
  account_code: string;
  account_name?: string;
  account_name_th?: string;
  account_type?: string;
}

export const chartOfAccountsApi = {
  getAll: async () => {
    const res = await api.get<ApiResponse<ChartOfAccountLookupItem[]>>('/api/og-chart-of-accounts');
    const rows = Array.isArray(res.data?.data) ? res.data.data : [];
    return rows;
  },

  search: async (keyword: string) => {
    const res = await api.get<ApiResponse<ChartOfAccountLookupItem[]>>(`/api/og-chart-of-accounts?keyword=${encodeURIComponent(keyword)}`);
    const rows = Array.isArray(res.data?.data) ? res.data.data : [];
    return rows;
  },
};