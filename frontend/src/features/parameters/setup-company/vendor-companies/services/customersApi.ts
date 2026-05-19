import api from '../../../../../services/api';

interface ApiResponse<T> {
  status?: string;
  data?: T;
  message?: string | null;
}

export interface CustomerLookupItem {
  customer_code: string;
  customer_name: string;
  phone_no?: string;
}

export const customersApi = {
  getAll: async () => {
    const res = await api.get<ApiResponse<CustomerLookupItem[]>>('/api/og-customers');
    const rows = Array.isArray(res.data?.data) ? res.data.data : [];
    return rows;
  },

  search: async (keyword: string) => {
    const res = await api.get<ApiResponse<CustomerLookupItem[]>>(`/api/og-customers?keyword=${encodeURIComponent(keyword)}`);
    const rows = Array.isArray(res.data?.data) ? res.data.data : [];
    return rows;
  },
};