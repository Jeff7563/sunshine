import api, { type ApiResponse } from '@/features/stock/services/stockApiBase';
import type { StockReceiveItem, StockReceiveFormData, ReceiveVehicleFormData } from '../types';

/**
 * Mapping Layer: แปลงจากรูปแบบ Backend เป็น Frontend
 */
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

export const stockReceiveApi = {
  /**
   * ดึงรายการรับสินค้าทั้งหมด
   */
  getAll: async (): Promise<StockReceiveItem[]> => {
    const res = await api.get<ApiResponse<any[]>>('/stock/receives');
    const rows = res.data?.data || [];
    return rows.map(mapFromBackend);
  },

  /**
   * ดึงรายละเอียดใบรับรถตาม ID
   */
  getById: async (id: number | string): Promise<StockReceiveItem> => {
    const res = await api.get<ApiResponse<any>>(`/stock/receives/${id}`);
    const row = res.data?.data;
    if (!row) throw new Error('ไม่พบข้อมูลการรับสินค้า');
    return mapFromBackend(row);
  },

  /**
   * บันทึกใบรับรถใหม่
   */
  create: async (data: StockReceiveFormData & { vehicles: ReceiveVehicleFormData[] }): Promise<StockReceiveItem> => {
    const res = await api.post<ApiResponse<any>>('/stock/receives', data);
    const row = res.data?.data;
    if (!row) throw new Error('บันทึกข้อมูลการรับรถไม่สำเร็จ');
    return mapFromBackend(row);
  },

  /**
   * อัปเดตใบรับรถ
   */
  update: async (id: number | string, data: StockReceiveFormData & { vehicles: ReceiveVehicleFormData[] }): Promise<StockReceiveItem> => {
    const res = await api.put<ApiResponse<any>>(`/stock/receives/${id}`, data);
    const row = res.data?.data;
    if (!row) throw new Error('บันทึกข้อมูลการรับรถไม่สำเร็จ');
    return mapFromBackend(row);
  },

  /**
   * ลบใบรับรถ
   */
  delete: async (id: number | string): Promise<void> => {
    await api.delete(`/stock/receives/${id}`);
  },
};

export default stockReceiveApi;
