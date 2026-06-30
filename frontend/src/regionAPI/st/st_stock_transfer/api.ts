import type { StockTransferItem, TransferStatus } from './types';
import api, { type StStockApiResponse } from '../st_stock_shared/api';

const mapFromBackend = (item: any): StockTransferItem => ({
  id: item.id || item.TransferId,
  transfer_no: item.transfer_no || item.TransferNo,
  transfer_date: item.transfer_date || item.TransferDate,
  transfer_type: item.transfer_type || item.TransferType,
  from_branch_id: item.from_branch_id,
  from_branch_name: item.from_branch_name,
  to_branch_id: item.to_branch_id,
  to_branch_name: item.to_branch_name,
  from_warehouse_id: item.from_warehouse_id,
  from_warehouse_name: item.from_warehouse_name,
  to_warehouse_id: item.to_warehouse_id,
  to_warehouse_name: item.to_warehouse_name,
  status: item.status,
  transfer_staff_id: item.transfer_staff_id || item.TransferStaffId,
  created_by: item.created_by,
  created_date: item.created_date || item.CreatedDate,
  vehicles: Array.isArray(item.vehicles) ? item.vehicles : [],
});

export const stStockTransferAPI = {
  getAll: async (status?: TransferStatus): Promise<StockTransferItem[]> => {
    const response = await api.get<StStockApiResponse<any[]>>('/stock/transfers', {
      params: { status },
    });
    const rows = response.data?.data || [];
    return rows.map(mapFromBackend);
  },

  getPendingApprovals: async (): Promise<StockTransferItem[]> => {
    const response = await api.get<StStockApiResponse<any[]>>('/stock/transfers/pending-approvals');
    const rows = response.data?.data || [];
    return rows.map(mapFromBackend);
  },

  create: async (data: Partial<StockTransferItem>): Promise<StockTransferItem> => {
    const response = await api.post<StStockApiResponse<any>>('/stock/transfers', data);
    const row = response.data?.data;
    if (!row) throw new Error('บันทึกข้อมูลการโอนย้ายไม่สำเร็จ');
    return mapFromBackend(row);
  },

  update: async (id: number, data: Partial<StockTransferItem>): Promise<StockTransferItem> => {
    const response = await api.put<StStockApiResponse<any>>(`/stock/transfers/${id}`, data);
    const row = response.data?.data;
    if (!row) throw new Error('บันทึกข้อมูลการโอนย้ายไม่สำเร็จ');
    return mapFromBackend(row);
  },

  approve: async (id: number, approvalData: { approved_by: string; vehicles: any[] }): Promise<any> => {
    const response = await api.post(`/stock/transfers/${id}/approve`, approvalData);
    return response.data;
  },

  receive: async (id: number, receivingData: { receiver_staff_id: string; receive_date: string }): Promise<any> => {
    const response = await api.post(`/stock/transfers/${id}/receive`, receivingData);
    return response.data;
  },

  delete: async (id: number): Promise<void> => {
    await api.delete(`/stock/transfers/${id}`);
  },
};
