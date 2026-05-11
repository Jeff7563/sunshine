import api, { USE_MOCK_DATA, mockDelay, type ApiResponse } from '../../services/stockApiBase';
import type { StockInquiryItem } from '../types';

export const STOCK_INQUIRY_MOCK_DATA: StockInquiryItem[] = [
  {
    id: 1,
    item_code: 'MC-H-001',
    vehicle_name: 'Honda Wave 110i',
    chassis_no: 'JF4SD54A234500001',
    engine_no: 'SD54E1234501',
    color: 'สีแดง-ดำ',
    warehouse_name: 'คลังสินค้าหลัก',
    branch_name: 'สาขาเมืองเชียงใหม่',
    cost_price: 35000,
    sell_price: 45000,
    status: 'in_stock'
  },
  {
    id: 2,
    item_code: 'MC-Y-002',
    vehicle_name: 'Yamaha XMAX 300',
    chassis_no: 'TE594ST5401',
    engine_no: 'AS6510ASTA',
    color: 'สีน้ำเงิน-เทา',
    warehouse_name: 'คลังรถใหม่',
    branch_name: 'สาขาเมืองเชียงใหม่',
    cost_price: 150000,
    sell_price: 189000,
    status: 'in_stock'
  }
];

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
      return STOCK_INQUIRY_MOCK_DATA;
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
      const item = STOCK_INQUIRY_MOCK_DATA.find(i => i.id === id);
      if (!item) throw new Error('ไม่พบข้อมูลสินค้า');
      return item;
    }

    const res = await api.get<ApiResponse<any>>(`/stock/items/${id}`);
    const row = res.data?.data;
    if (!row) throw new Error('ไม่พบข้อมูลสินค้า');
    return mapFromBackend(row);
  },
};

export default stockInquiryApi;
