import api, { USE_MOCK_DATA, mockDelay, type ApiResponse } from '../../services/stockApiBase';
import type { StockCostFormData, CostVehicleFormData, StockCostItem } from '../types';
import { STOCK_COST_MOCK_DATA } from '../mocks/cost.mocks';

/**
 * Mapping Layer: แปลงข้อมูลจาก Backend ให้เป็นรูปแบบที่ Frontend ต้องการ
 */
const mapFromBackend = (item: any): StockCostItem => ({
  id: item.id || item.CostId,
  cost_id: item.cost_id || item.CostId,
  cost_date: item.cost_date || item.CostDate,
  receive_id: item.receive_id || item.ReceiveId,
  supplier_id: item.supplier_id || item.SupplierId,
  creditor_name: item.creditor_name || item.CreditorName,
  status: item.status,
  total_cost: item.total_cost,
  vehicles: Array.isArray(item.vehicles) ? item.vehicles : [],
});

export const stockCostApi = {
  /**
   * ดึงรายการต้นทุนทั้งหมด
   */
  getAll: async (): Promise<StockCostItem[]> => {
    if (USE_MOCK_DATA) {
      await mockDelay();
      return STOCK_COST_MOCK_DATA;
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
        total_cost: data.vehicles.reduce((sum, v) => sum + (v.cost_total || 0), 0),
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
      return { ...data, id, total_cost: data.vehicles.reduce((sum, v) => sum + (v.cost_total || 0), 0), vehicles: data.vehicles.map((v, idx) => ({ ...v, id: idx + 1 })) } as StockCostItem;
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
