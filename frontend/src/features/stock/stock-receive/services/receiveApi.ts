import api, { USE_MOCK_DATA, mockDelay, type ApiResponse } from '../../services/stockApiBase';
import type { StockReceiveItem, StockReceiveFormData, ReceiveVehicleFormData } from '../types';
import { STOCK_RECEIVE_MOCK_DATA } from '../mocks/receive.mocks';

/**
 * Mapping Layer: แปลงข้อมูลจาก Backend ให้เป็นรูปแบบที่ Frontend ต้องการ
 * (โครงสร้างนี้เตรียมไว้รองรับชื่อฟิลด์จาก Database จริงในอนาคต)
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
   * ดึงรายการใบรับรถทั้งหมด
   */
  getAll: async (): Promise<StockReceiveItem[]> => {
    if (USE_MOCK_DATA) {
      await mockDelay();
      return STOCK_RECEIVE_MOCK_DATA;
    }

    const res = await api.get<ApiResponse<any[]>>('/stock/receives');
    const rows = res.data?.data || [];
    return rows.map(mapFromBackend);
  },

  /**
   * ดึงข้อมูลใบรับรถตาม ID
   */
  getById: async (id: number | string): Promise<StockReceiveItem> => {
    if (USE_MOCK_DATA) {
      await mockDelay();
      const item = STOCK_RECEIVE_MOCK_DATA.find(i => i.id === Number(id) || i.receive_id === id);
      if (!item) throw new Error('ไม่พบข้อมูลใบรับรถ');
      return item;
    }

    const res = await api.get<ApiResponse<any>>(`/stock/receives/${id}`);
    const row = res.data?.data;
    if (!row) throw new Error('ไม่พบข้อมูลใบรับรถ');
    return mapFromBackend(row);
  },

  /**
   * สร้างใบรับรถใหม่
   */
  create: async (data: StockReceiveFormData & { vehicles: ReceiveVehicleFormData[] }): Promise<StockReceiveItem> => {
    if (USE_MOCK_DATA) {
      await mockDelay();
      const newItem: StockReceiveItem = {
        ...data,
        id: Math.floor(Math.random() * 1000),
        branch_name: 'สาขาเมืองเชียงใหม่', // Mock default
        warehouse_name: 'คลังสินค้าหลัก', // Mock default
        vehicles: data.vehicles.map((v, idx) => ({ ...v, id: idx + 100 }))
      };
      return newItem;
    }

    const res = await api.post<ApiResponse<any>>('/stock/receives', data);
    const row = res.data?.data;
    if (!row) throw new Error('ไม่สามารถบันทึกข้อมูลได้');
    return mapFromBackend(row);
  },

  /**
   * แก้ไขข้อมูลใบรับรถ
   */
  update: async (id: number | string, data: StockReceiveFormData & { vehicles: ReceiveVehicleFormData[] }): Promise<StockReceiveItem> => {
    if (USE_MOCK_DATA) {
      await mockDelay();
      return { 
        ...data, 
        id: Number(id), 
        branch_name: 'สาขาเมืองเชียงใหม่', // Mock default
        warehouse_name: 'คลังสินค้าหลัก', // Mock default
        vehicles: data.vehicles.map((v, idx) => ({ ...v, id: idx + 100 })) 
      };
    }

    const res = await api.put<ApiResponse<any>>(`/stock/receives/${id}`, data);
    const row = res.data?.data;
    if (!row) throw new Error('ไม่สามารถอัปเดตข้อมูลได้');
    return mapFromBackend(row);
  },

  /**
   * ลบใบรับรถ
   */
  delete: async (id: number | string): Promise<void> => {
    if (USE_MOCK_DATA) {
      await mockDelay();
      return;
    }

    await api.delete(`/stock/receives/${id}`);
  },
};

export default stockReceiveApi;
