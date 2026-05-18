import api, { USE_MOCK_DATA, mockDelay, type ApiResponse } from '../../services/stockApiBase';
import type { StockInquiryItem } from '../types';
import { MOCK_INQUIRY_ITEMS } from '@/mocks/stock_mocks';

/**
 * Mapping Layer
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
   * ดึงรายการสินค้าคงคลังทั้งหมด
   */
  getAll: async (): Promise<StockInquiryItem[]> => {
    if (USE_MOCK_DATA) {
      await mockDelay();
      return MOCK_INQUIRY_ITEMS as any;
    }

    const res = await api.get<ApiResponse<any[]>>('/stock/items');
    const rows = res.data?.data || [];
    return rows.map(mapFromBackend);
  },

  /**
   * ดึงข้อมูลสินค้าคงคลังตาม ID
   */
  getById: async (id: number): Promise<StockInquiryItem> => {
    if (USE_MOCK_DATA) {
      await mockDelay();
      const item = MOCK_INQUIRY_ITEMS.find((i: any) => i.id === id);
      if (!item) throw new Error('ไม่พบข้อมูลสินค้า');
      return item as any;
    }

    const res = await api.get<ApiResponse<any>>(`/stock/items/${id}`);
    const row = res.data?.data;
    if (!row) throw new Error('ไม่พบข้อมูลสินค้า');
    return mapFromBackend(row);
  },
};

export default stockInquiryApi;
