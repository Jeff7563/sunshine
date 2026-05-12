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

const STORAGE_KEY = 'STOCK_RECEIVE_V4'; // Bumped version for persistence

// Helper to get items from local storage with mock data as fallback
const getStoredItems = (): StockReceiveItem[] => {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (stored) {
    try {
      return JSON.parse(stored);
    } catch (e) {
      return STOCK_RECEIVE_MOCK_DATA;
    }
  }
  return [];
};

// Helper to save items to local storage
const saveItems = (items: StockReceiveItem[]) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
};

export const stockReceiveApi = {
  /**
   * ดึงรายการใบรับรถทั้งหมด
   */
  getAll: async (): Promise<StockReceiveItem[]> => {
    if (USE_MOCK_DATA) {
      await mockDelay();
      return getStoredItems();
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
      const items = getStoredItems();
      const item = items.find(i => i.id === Number(id) || i.receive_id === id);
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
      const items = getStoredItems();
      
      // ดึงชื่อสาขาและคลังจากข้อมูลที่ส่งมา (ถ้ามี) หรือใช้ค่าว่าง
      const newItem: StockReceiveItem = {
        ...data,
        id: Date.now(),
        status: data.status || 'received', 
        vehicles: data.vehicles.map((v, idx) => ({ 
          ...v, 
          id: v.id || (Date.now() + idx),
          warehouse_id: data.warehouse_id // 📍 ตรวจสอบให้แน่ใจว่ารถทุกคันมีรหัสคลังติดไปด้วย
        }))
      };
      saveItems([newItem, ...items]);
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
      const items = getStoredItems();
      const index = items.findIndex(i => i.id === Number(id) || i.receive_id === id);
      if (index === -1) throw new Error('ไม่พบรายการที่ต้องการแก้ไข');

      const updatedItem: StockReceiveItem = { 
        ...items[index],
        ...data, 
        id: Number(id), 
        vehicles: data.vehicles.map((v, idx) => ({ 
          ...v, 
          id: v.id || (Date.now() + idx),
          warehouse_id: data.warehouse_id // 📍 ซิงค์รหัสคลังให้รถทุกคันตอนอัปเดตด้วยครับ
        })) 
      };
      
      const newItems = [...items];
      newItems[index] = updatedItem;
      saveItems(newItems);
      return updatedItem;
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
      const items = getStoredItems();
      const newItems = items.filter(i => i.id !== Number(id));
      saveItems(newItems);
      return;
    }

    await api.delete(`/stock/receives/${id}`);
  },
};

export default stockReceiveApi;
