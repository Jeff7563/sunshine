import api, { type StStockApiResponse } from '../st_stock_shared/api';

export const stStockRepairAPI = {
  getAll: async () => {
    const res = await api.get<StStockApiResponse<any[]>>('/stock/repairs');
    return res.data?.data || [];
  },

  create: async (data: any) => {
    const res = await api.post<StStockApiResponse<any>>('/stock/repairs', data);
    return res.data?.data;
  },

  update: async (id: number | string, data: any) => {
    const res = await api.put<StStockApiResponse<any>>(`/stock/repairs/${id}`, data);
    return res.data?.data;
  },

  delete: async (id: number | string) => {
    const res = await api.delete<StStockApiResponse<any>>(`/stock/repairs/${id}`);
    return res.data?.data;
  },
};
