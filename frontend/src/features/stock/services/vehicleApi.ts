import api, { type ApiResponse } from './stockApiBase';
import type { MasterVehicle } from '../types';

/**
 * Mapping Layer: แปลงจากรูปแบบ Backend เป็น Frontend
 */
const mapFromBackend = (item: any): MasterVehicle => ({
  vehicle_id: item.vehicle_id || item.VehicleId,
  chassis_no: item.chassis_no || item.ChassisNo,
  engine_no: item.engine_no || item.EngineNo,
  brand_name: item.brand_name || item.BrandName,
  model_name: item.model_name || item.ModelName,
  color_name: item.color_name || item.ColorName,
  engine_size: item.engine_size || item.EngineSize,
  manufacture_year: item.manufacture_year || item.ManufactureYear,
  branch_id: item.branch_id || item.BranchId,
  branch_name: item.branch_name || item.BranchName,
  warehouse_id: item.warehouse_id || item.WarehouseId,
  warehouse_name: item.warehouse_name || item.WarehouseName,
  stock_status: item.stock_status || item.StockStatus,
  condition: item.condition || item.Condition,
  type_code: item.type_code || item.TypeCode,
  receive_id: item.receive_id || item.ReceiveId,
  receive_date: item.receive_date || item.ReceiveDate,
  contract_no: item.contract_no,
  sale_date: item.sale_date,
  created_by: item.created_by,
  created_at: item.created_at,
  updated_at: item.updated_at,
});

export const vehicleApi = {
  /**
   * ดึงรายการรถจักรยานยนต์ทั้งหมด (Master Vehicle Inquiry)
   */
  getAll: async (): Promise<MasterVehicle[]> => {
    const res = await api.get<ApiResponse<any[]>>('/stock/vehicles');
    const rows = res.data?.data || [];
    return rows.map(mapFromBackend);
  },

  /**
   * อัปเดตข้อมูลรถจักรยานยนต์
   */
  update: async (id: string, data: Partial<MasterVehicle>): Promise<MasterVehicle> => {
    const res = await api.put<ApiResponse<any>>(`/stock/vehicles/${id}`, data);
    const row = res.data?.data;
    if (!row) throw new Error('บันทึกข้อมูลรถไม่สำเร็จ');
    return mapFromBackend(row);
  },

  /**
   * อัปเดตข้อมูลรถจำนวนมาก (Bulk Update จาก Excel Import)
   */
  bulkUpdate: async (vehiclesData: (Partial<MasterVehicle> & { chassis_no: string })[]): Promise<MasterVehicle[]> => {
    const res = await api.post<ApiResponse<any[]>>('/stock/vehicles/bulk', { vehicles: vehiclesData });
    const rows = res.data?.data || [];
    return rows.map(mapFromBackend);
  },

  /**
   * ลบข้อมูลรถตามเลขตัวถัง
   */
  delete: async (chassisNo: string): Promise<void> => {
    await api.delete(`/stock/vehicles/chassis/${chassisNo}`);
  }
};

export default vehicleApi;
