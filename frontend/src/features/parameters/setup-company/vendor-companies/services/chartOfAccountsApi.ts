import api from '../../../../../services/api';

interface ApiResponse<T> {
  status?: string;
  data?: T;
  message?: string | null;
}

export const chartOfAccountsApi = {
  getAll: async () => {
    const res = await api.get<ApiResponse<unknown[]>>('/api/og-chart-of-accounts');
    const rows = Array.isArray(res.data?.data) ? res.data.data : [];
    return rows;
  },

  search: async (keyword: string) => {
    const res = await api.get<ApiResponse<unknown[]>>(`/api/og-chart-of-accounts?keyword=${encodeURIComponent(keyword)}`);
    const rows = Array.isArray(res.data?.data) ? res.data.data : [];
    return rows;
  },
};