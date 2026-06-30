import api, { type StStockApiResponse } from '../st_stock_shared/api';

export const stStockReportAPI = {
  getInventory: async (filters?: any): Promise<any[]> => {
    const res = await api.get<StStockApiResponse<any[]>>('/stock/reports/inventory', { params: filters });
    return res.data?.data || [];
  },

  getReceiveSummary: async (filters?: any): Promise<any[]> => {
    const res = await api.get<StStockApiResponse<any[]>>('/stock/reports/receive', { params: filters });
    return res.data?.data || [];
  },

  getTransferSummary: async (filters?: any): Promise<any[]> => {
    const res = await api.get<StStockApiResponse<any[]>>('/stock/reports/transfer', { params: filters });
    return res.data?.data || [];
  },

  getInTransit: async (filters?: any): Promise<any[]> => {
    const res = await api.get<StStockApiResponse<any[]>>('/stock/reports/in-transit', { params: filters });
    return res.data?.data || [];
  },

  getCancelLogs: async (filters?: any): Promise<any[]> => {
    const res = await api.get<StStockApiResponse<any[]>>('/stock/reports/cancel-log', { params: filters });
    return res.data?.data || [];
  },

  getChassisHistory: async (chassisNo: string): Promise<any[]> => {
    const res = await api.get<StStockApiResponse<any[]>>(`/stock/reports/chassis-history/${chassisNo}`);
    return res.data?.data || [];
  },
};
