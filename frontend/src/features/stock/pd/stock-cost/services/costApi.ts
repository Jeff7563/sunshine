import api, { type ApiResponse } from '../../../services/stockApiBase';
import type { StockCostFormData, CostVehicleFormData, StockCostItem } from '../types';

/**
 * Mapping Layer: แปลงจากรูปแบบ Backend เป็น Frontend
 */
const mapFromBackend = (item: any): StockCostItem => ({
  id: item.id || item.CostId,
  cost_code: item.cost_code || item.CostCode,
  receive_ref_no: item.receive_ref_no || item.ReceiveRefNo,
  cost_type: item.cost_type,
  record_date: item.record_date || item.RecordDate,
  branch_id: item.branch_id || item.BranchId,
  branch_name: item.branch_name || item.BranchName,
  supplier_id: item.supplier_id || item.SupplierId,
  creditor_name: item.creditor_name || item.CreditorName,
  receiver_id: item.receiver_id || item.ReceiverId,
  delivery_no: item.delivery_no,
  delivery_date: item.delivery_date,
  payment_type: item.payment_type || 1,
  credit_days: item.credit_days || 0,
  due_date: item.due_date,
  tax_invoice_no: item.tax_invoice_no,
  tax_invoice_date: item.tax_invoice_date,
  tax_received_date: item.tax_received_date,
  amount_before_tax: item.amount_before_tax || 0,
  vat_rate: item.vat_rate || 7,
  vat_amount: item.vat_amount || 0,
  total_amount_inc_tax: item.total_amount_inc_tax || 0,
  status: item.status || 'pending',
  note: item.note || '',
  vehicles: Array.isArray(item.vehicles) ? item.vehicles : [],
});

export const stockCostApi = {
  /**
   * ดึงรายการต้นทุนทั้งหมด
   */
  getAll: async (): Promise<StockCostItem[]> => {
    const res = await api.get<ApiResponse<any[]>>('/stock/costs');
    const rows = res.data?.data || [];
    return rows.map(mapFromBackend);
  },

  /**
   * บันทึกข้อมูลต้นทุนใหม่
   */
  create: async (data: StockCostFormData & { vehicles: CostVehicleFormData[] }): Promise<StockCostItem> => {
    const res = await api.post<ApiResponse<any>>('/stock/costs', data);
    const row = res.data?.data;
    if (!row) throw new Error('บันทึกข้อมูลต้นทุนไม่สำเร็จ');
    return mapFromBackend(row);
  },

  /**
   * อัปเดตข้อมูลต้นทุน
   */
  update: async (id: number, data: StockCostFormData & { vehicles: CostVehicleFormData[] }): Promise<StockCostItem> => {
    const res = await api.put<ApiResponse<any>>(`/stock/costs/${id}`, data);
    const row = res.data?.data;
    if (!row) throw new Error('บันทึกข้อมูลต้นทุนไม่สำเร็จ');
    return mapFromBackend(row);
  },

  /**
   * ลบใบข้อมูลต้นทุน
   */
  delete: async (id: number): Promise<void> => {
    await api.delete(`/stock/costs/${id}`);
  },
};

export default stockCostApi;
