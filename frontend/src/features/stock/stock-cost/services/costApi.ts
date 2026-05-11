import api, { USE_MOCK_DATA, mockDelay, type ApiResponse } from '../../services/stockApiBase';
import type { StockCostFormData, CostVehicleFormData, StockCostItem } from '../types';
import { STOCK_COST_MOCK_DATA } from '../mocks/cost.mocks';

/**
 * Mapping Layer: แปลงข้อมูลจาก Backend ให้เป็นรูปแบบที่ Frontend ต้องการ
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
    if (USE_MOCK_DATA) {
      await mockDelay();
      return STOCK_COST_MOCK_DATA as unknown as StockCostItem[];
    }

    const res = await api.get<ApiResponse<any[]>>('/stock/costs');
    const rows = res.data?.data || [];
    return rows.map(mapFromBackend);
  },

  /**
   * สร้างรายการต้นทุนใหม่
   */
  create: async (data: StockCostFormData & { vehicles: CostVehicleFormData[] }): Promise<StockCostItem> => {
    if (USE_MOCK_DATA) {
      await mockDelay();
      const newItem: StockCostItem = {
        ...data,
        id: Math.floor(Math.random() * 1000),
        branch_name: 'สาขาเมืองเชียงใหม่',
        vehicles: data.vehicles.map((v, idx) => ({ ...v, id: idx + 1 }))
      };
      return newItem;
    }

    const res = await api.post<ApiResponse<any>>('/stock/costs', data);
    const row = res.data?.data;
    if (!row) throw new Error('ไม่สามารถสร้างรายการต้นทุนได้');
    return mapFromBackend(row);
  },

  /**
   * อัปเดตรายการต้นทุน
   */
  update: async (id: number, data: StockCostFormData & { vehicles: CostVehicleFormData[] }): Promise<StockCostItem> => {
    if (USE_MOCK_DATA) {
      await mockDelay();
      return { ...data, id, branch_name: 'สาขาเมืองเชียงใหม่', vehicles: data.vehicles.map((v, idx) => ({ ...v, id: idx + 1 })) } as StockCostItem;
    }

    const res = await api.put<ApiResponse<any>>(`/stock/costs/${id}`, data);
    const row = res.data?.data;
    if (!row) throw new Error('ไม่สามารถอัปเดตข้อมูลได้');
    return mapFromBackend(row);
  },

  /**
   * ลบรายการต้นทุน
   */
  delete: async (id: number): Promise<void> => {
    if (USE_MOCK_DATA) {
      await mockDelay();
      return;
    }

    await api.delete(`/stock/costs/${id}`);
  },
};

export default stockCostApi;
