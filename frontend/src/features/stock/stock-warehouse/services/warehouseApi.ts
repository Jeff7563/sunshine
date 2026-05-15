import api, { USE_MOCK_DATA, mockDelay, type ApiResponse } from '../../services/stockApiBase';
import type { WarehouseFormData, WarehouseItem } from '../types';

export const STOCK_WAREHOUSE_MOCK_DATA: WarehouseItem[] = [
  { id: 1, branch_id: 1, warehouse_code: 'WH01', warehouse_name: 'คลังสินค้าหลัก', location: 'เชียงใหม่', is_active: true },
  { id: 2, branch_id: 1, warehouse_code: 'WH02', warehouse_name: 'คลังโชว์รูม', location: 'เชียงใหม่', is_active: true },
  { id: 3, branch_id: 2, warehouse_code: 'WH03', warehouse_name: 'คลังสาขาหางดง', location: 'หางดง', is_active: true },
];

/**
 * Mapping Layer
 */
const mapFromBackend = (item: any): WarehouseItem => ({
  id: item.id || item.WarehouseId,
  branch_id: item.branch_id || item.BranchId,
  warehouse_code: item.warehouse_code || item.WarehouseCode,
  warehouse_name: item.warehouse_name || item.WarehouseName,
  location: item.location || item.Location || '',
  is_active: item.is_active !== undefined ? item.is_active : item.IsActive,
});

export const warehouseApi = {
  /**
   * ดึงรายการคลังสินค้าทั้งหมด
   */
  getAll: async (): Promise<WarehouseItem[]> => {
    if (USE_MOCK_DATA) {
      await mockDelay();
      return STOCK_WAREHOUSE_MOCK_DATA;
    }

    const res = await api.get<ApiResponse<any[]>>('/stock/warehouses');
    const rows = res.data?.data || [];
    return rows.map(mapFromBackend);
  },

  /**
   * สร้างคลังสินค้าใหม่
   */
  create: async (data: WarehouseFormData): Promise<WarehouseItem> => {
    if (USE_MOCK_DATA) {
      await mockDelay();
      return { ...data, id: Math.floor(Math.random() * 1000) } as WarehouseItem;
    }

    const res = await api.post<ApiResponse<any>>('/stock/warehouses', data);
    const row = res.data?.data;
    if (!row) throw new Error('ไม่สามารถสร้างคลังสินค้าได้');
    return mapFromBackend(row);
  },

  /**
   * อัปเดตคลังสินค้า
   */
  update: async (id: number, data: WarehouseFormData): Promise<WarehouseItem> => {
    if (USE_MOCK_DATA) {
      await mockDelay();
      return { ...data, id } as WarehouseItem;
    }

    const res = await api.put<ApiResponse<any>>(`/stock/warehouses/${id}`, data);
    const row = res.data?.data;
    if (!row) throw new Error('ไม่สามารถอัปเดตข้อมูลได้');
    return mapFromBackend(row);
  },

  /**
   * ลบคลังสินค้า
   */
  delete: async (id: number): Promise<void> => {
    if (USE_MOCK_DATA) {
      await mockDelay();
      return;
    }

    await api.delete(`/stock/warehouses/${id}`);
  },
};

export default warehouseApi;
