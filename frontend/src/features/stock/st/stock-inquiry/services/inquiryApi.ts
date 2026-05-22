import api, { type ApiResponse } from '../../../services/stockApiBase';
import type { StockInquiryItem } from '../types';

/**
 * Mapping Layer: แปลงจากรูปแบบ Backend เป็น Frontend
 */
const mapFromBackend = (item: any): StockInquiryItem => ({
  id: item.id || item.ItemId,
  item_code: item.item_code || item.ItemCode,
  vehicle_name: item.vehicle_name || item.VehicleName,
  chassis_no: item.chassis_no || item.ChassisNo,
  engine_no: item.engine_no || item.EngineNo,
  color: item.color || item.Color,
  warehouse_name: item.warehouse_name || item.WarehouseName,
  branch_name: item.branch_name || item.BranchName,
  cost_price: item.cost_price || item.CostPrice,
  sell_price: item.sell_price || item.SellPrice,
  status: item.status || 'in_stock',
});

export const stockInquiryApi = {
  /**
   * ดึงรายการค้นหาสต็อกทั้งหมด
   */
  getAll: async (): Promise<StockInquiryItem[]> => {
    const res = await api.get<ApiResponse<any[]>>('/stock/items');
    const rows = res.data?.data || [];
    return rows.map(mapFromBackend);
  },

  /**
   * ดึงรายละเอียดรายการค้นหาสต็อกตาม ID
   */
  getById: async (id: number): Promise<StockInquiryItem> => {
    const res = await api.get<ApiResponse<any>>(`/stock/items/${id}`);
    const row = res.data?.data;
    if (!row) throw new Error('ไม่พบข้อมูลสต็อกสินค้า');
    return mapFromBackend(row);
  },
};

export default stockInquiryApi;
