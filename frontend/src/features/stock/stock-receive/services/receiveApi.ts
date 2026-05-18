import api, { USE_MOCK_DATA, mockDelay, type ApiResponse } from '../../services/stockApiBase';
import type { StockReceiveItem, StockReceiveFormData, ReceiveVehicleFormData } from '../types';
import { 
  MOCK_RECEIVE_ITEMS,
  MOCK_BRANCHES,
  MOCK_WAREHOUSES 
} from '@/mocks';

/**
 * Mapping Layer: แปลงข้อมูลจาก Backend ให้เป็นรูปแบบที่ Frontend ต้องการ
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

const STORAGE_KEY = 'STOCK_RECEIVE_V4';

const getStoredItems = (): StockReceiveItem[] => {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (stored) {
    try {
      return JSON.parse(stored);
    } catch (e) {
      return MOCK_RECEIVE_ITEMS as any;
    }
  }
  return MOCK_RECEIVE_ITEMS as any;
};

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
      
      // 🏷️ Look up names from Parameters mocks to ensure consistency
      const branch = MOCK_BRANCHES.find(b => b.branch_id === data.branch_id);
      const warehouse = MOCK_WAREHOUSES.find(w => w.id === data.warehouse_id);

      const newItem = {
        ...data,
        id: Date.now(),
        branch_name: branch?.branch_name || 'ไม่ระบุ', 
        warehouse_name: warehouse?.warehouse_name || 'ไม่ระบุ',
        status: data.status || 'received', 
        vehicles: data.vehicles.map((v, idx) => ({ 
          ...v, 
          id: v.id || (Date.now() + idx),
          warehouse_id: data.warehouse_id 
        }))
      } as StockReceiveItem;
      saveItems([newItem, ...items]);

      // 🚀 SYNC WITH MASTER VEHICLES (MOCK MODE)
      try {
        const storedVehicles = localStorage.getItem('sunshine_master_vehicles');
        const masterVehicles = storedVehicles ? JSON.parse(storedVehicles) : [];
        
        data.vehicles.forEach(v => {
          const idx = masterVehicles.findIndex((mv: any) => mv.chassis_no === v.chassis_no);
          const masterItem = {
            vehicle_id: idx > -1 ? masterVehicles[idx].vehicle_id : `VEH-${Date.now()}-${Math.random()}`,
            chassis_no: v.chassis_no,
            engine_no: v.engine_no,
            brand_name: v.brand,
            model_name: v.model_desc,
            color_name: v.color,
            stock_status: 'พร้อมขาย',
            condition: (v as any).condition || data.condition || 'รถใหม่',
            branch_id: data.branch_id,
            branch_name: branch?.branch_name,
            warehouse_id: data.warehouse_id,
            warehouse_name: warehouse?.warehouse_name,
            receive_id: data.receive_id,
            receive_date: data.receive_date,
            updated_at: new Date().toISOString()
          };
          if (idx > -1) masterVehicles[idx] = { ...masterVehicles[idx], ...masterItem };
          else masterVehicles.push({ ...masterItem, created_at: new Date().toISOString() });
        });
        localStorage.setItem('sunshine_master_vehicles', JSON.stringify(masterVehicles));
      } catch (e) {
        console.error('Failed to sync master vehicles:', e);
      }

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
      const existingItem = items[index];
      if (!existingItem) throw new Error('เกิดข้อผิดพลาดในการดึงข้อมูลรายการ');

      // 🏷️ Look up names from Parameters mocks
      const branch = MOCK_BRANCHES.find(b => b.branch_id === data.branch_id);
      const warehouse = MOCK_WAREHOUSES.find(w => w.id === data.warehouse_id);

      const updatedItem = { 
        ...existingItem,
        ...data, 
        id: Number(id),
        branch_name: branch?.branch_name || existingItem.branch_name,
        warehouse_name: warehouse?.warehouse_name || existingItem.warehouse_name,
        vehicles: data.vehicles.map((v, idx) => ({ 
          ...v, 
          id: v.id || (Date.now() + idx),
          warehouse_id: data.warehouse_id 
        })) 
      } as StockReceiveItem;
      
      const newItems = [...items];
      newItems[index] = updatedItem;
      saveItems(newItems);

      // 🚀 SYNC WITH MASTER VEHICLES (MOCK MODE)
      try {
        const storedVehicles = localStorage.getItem('sunshine_master_vehicles');
        const masterVehicles = storedVehicles ? JSON.parse(storedVehicles) : [];
        
        data.vehicles.forEach(v => {
          const idx = masterVehicles.findIndex((mv: any) => mv.chassis_no === v.chassis_no);
          const masterItem = {
            vehicle_id: idx > -1 ? masterVehicles[idx].vehicle_id : `VEH-${Date.now()}-${Math.random()}`,
            chassis_no: v.chassis_no,
            engine_no: v.engine_no,
            brand_name: v.brand,
            model_name: v.model_desc,
            color_name: v.color,
            stock_status: 'พร้อมขาย',
            condition: (v as any).condition || data.condition || 'รถใหม่',
            branch_id: data.branch_id,
            branch_name: branch?.branch_name,
            warehouse_id: data.warehouse_id,
            warehouse_name: warehouse?.warehouse_name,
            receive_id: data.receive_id,
            receive_date: data.receive_date,
            updated_at: new Date().toISOString()
          };
          if (idx > -1) masterVehicles[idx] = { ...masterVehicles[idx], ...masterItem };
          else masterVehicles.push({ ...masterItem, created_at: new Date().toISOString() });
        });
        localStorage.setItem('sunshine_master_vehicles', JSON.stringify(masterVehicles));
      } catch (e) {
        console.error('Failed to sync master vehicles:', e);
      }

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
