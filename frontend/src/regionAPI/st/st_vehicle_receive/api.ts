import { requestJson } from '../../shared';
import type {
  StockReceiveItem,
  StockReceiveFormData,
  ReceiveVehicleFormData,
} from '@/features/stock/pd/stock-receive/types';

interface ApiResponse<T> {
  success?: boolean;
  status?: string;
  data?: T;
  message?: string | null;
}

const unwrap = <T>(res: ApiResponse<T> | T): T =>
  ((res as ApiResponse<T>)?.data ?? res) as T;

/**
 * Mapping Layer: แปลงจากรูปแบบ Backend เป็น Frontend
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

export const stVehicleReceiveAPI = {
  /**
   * ดึงรายการรับสินค้าทั้งหมด
   */
  getAll: async (): Promise<StockReceiveItem[]> => {
    const res = await requestJson<ApiResponse<any[]> | any[]>(
      '/api/stock/receives',
      { method: 'GET' },
      'Failed to fetch stock receives'
    );
    return (unwrap(res) ?? []).map(mapFromBackend);
  },

  /**
   * ดึงรายละเอียดใบรับรถตาม ID
   */
  getById: async (id: number | string): Promise<StockReceiveItem> => {
    const res = await requestJson<ApiResponse<any> | any>(
      `/api/stock/receives/${id}`,
      { method: 'GET' },
      'ไม่พบข้อมูลการรับสินค้า'
    );
    const row = unwrap(res);
    if (!row) throw new Error('ไม่พบข้อมูลการรับสินค้า');
    return mapFromBackend(row);
  },

  /**
   * บันทึกใบรับรถใหม่
   */
  create: async (
    data: StockReceiveFormData & { vehicles: ReceiveVehicleFormData[] }
  ): Promise<StockReceiveItem> => {
    const res = await requestJson<ApiResponse<any> | any>(
      '/api/stock/receives',
      { method: 'POST', body: JSON.stringify(data) },
      'บันทึกข้อมูลการรับรถไม่สำเร็จ'
    );
    const row = unwrap(res);
    if (!row) throw new Error('บันทึกข้อมูลการรับรถไม่สำเร็จ');
    return mapFromBackend(row);
  },

  /**
   * อัปเดตใบรับรถ
   */
  update: async (
    id: number | string,
    data: StockReceiveFormData & { vehicles: ReceiveVehicleFormData[] }
  ): Promise<StockReceiveItem> => {
    const res = await requestJson<ApiResponse<any> | any>(
      `/api/stock/receives/${id}`,
      { method: 'PUT', body: JSON.stringify(data) },
      'บันทึกข้อมูลการรับรถไม่สำเร็จ'
    );
    const row = unwrap(res);
    if (!row) throw new Error('บันทึกข้อมูลการรับรถไม่สำเร็จ');
    return mapFromBackend(row);
  },

  /**
   * ลบใบรับรถ
   */
  delete: async (id: number | string): Promise<void> => {
    await requestJson<unknown>(
      `/api/stock/receives/${id}`,
      { method: 'DELETE' },
      'ไม่สามารถลบได้'
    );
  },
};

export default stVehicleReceiveAPI;
