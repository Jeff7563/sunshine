import api, { type StStockApiResponse } from '../st_stock_shared/api';
import type { StockReceiveItem, StockReceiveFormData, ReceiveVehicleFormData } from './types';

const mapFromBackend = (item: any): StockReceiveItem => ({
  id: item.id || item.ReceiveId,
  receive_id: item.receive_id || item.ReceiveId,
  receive_date: item.receive_date || item.ReceiveDate,
  branch_id: item.branch_id || item.BranchId,
  branch_name: item.branch_name || item.BranchName,
  supplier_id: item.supplier_id || item.SupplierId,
  creditor_name: item.creditor_name || item.CreditorName,
  delivery_no: item.delivery_no || item.DeliveryNo,
  delivery_date: item.delivery_date || item.DeliveryDate,
  warehouse_id: item.warehouse_id || item.WarehouseId,
  warehouse_name: item.warehouse_name || item.WarehouseName,
  invoice_no: item.invoice_no,
  invoice_date: item.invoice_date,
  invoice_issuer_name: item.invoice_issuer_name,
  condition: item.condition,
  status: item.status,
  vehicles: Array.isArray(item.vehicles) ? item.vehicles : [],
});

export const stStockReceiveAPI = {
  getAll: async (): Promise<StockReceiveItem[]> => {
    const res = await api.get<StStockApiResponse<any[]>>('/stock/receives');
    const rows = res.data?.data || [];
    return rows.map(mapFromBackend);
  },

  getById: async (id: number | string): Promise<StockReceiveItem> => {
    const res = await api.get<StStockApiResponse<any>>(`/stock/receives/${id}`);
    const row = res.data?.data;
    if (!row) throw new Error('ไม่พบข้อมูลการรับสินค้า');
    return mapFromBackend(row);
  },

  create: async (data: StockReceiveFormData & { vehicles: ReceiveVehicleFormData[] }): Promise<StockReceiveItem> => {
    const res = await api.post<StStockApiResponse<any>>('/stock/receives', data);
    const row = res.data?.data;
    if (!row) throw new Error('บันทึกข้อมูลการรับรถไม่สำเร็จ');
    return mapFromBackend(row);
  },

  update: async (id: number | string, data: StockReceiveFormData & { vehicles: ReceiveVehicleFormData[] }): Promise<StockReceiveItem> => {
    const res = await api.put<StStockApiResponse<any>>(`/stock/receives/${id}`, data);
    const row = res.data?.data;
    if (!row) throw new Error('บันทึกข้อมูลการรับรถไม่สำเร็จ');
    return mapFromBackend(row);
  },

  delete: async (id: number | string): Promise<void> => {
    await api.delete(`/stock/receives/${id}`);
  },
};

/** @deprecated Use stStockReceiveAPI */
export const stVehicleReceiveAPI = stStockReceiveAPI;

export default stStockReceiveAPI;
