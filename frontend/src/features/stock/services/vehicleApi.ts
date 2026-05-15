import api, { USE_MOCK_DATA, mockDelay, type ApiResponse } from './stockApiBase';
import type { MasterVehicle } from '../types';
import { MOCK_VEHICLES as MASTER_VEHICLE_MOCK_DATA } from '@/mocks/stock_mocks';

/**
 * Mapping Layer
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
  type_code: item.type_code || item.TypeCode, // 🏷️ Mapping แบบ (TH)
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
   * ดึงข้อมูลรถทั้งหมด (Master Vehicle Inquiry)
   */
  getAll: async (): Promise<MasterVehicle[]> => {
    if (USE_MOCK_DATA) {
      await mockDelay();
      const stored = localStorage.getItem('sunshine_master_vehicles');
      if (stored) return JSON.parse(stored);
      // Initialize with mock data instead of empty array
      localStorage.setItem('sunshine_master_vehicles', JSON.stringify(MASTER_VEHICLE_MOCK_DATA));
      return MASTER_VEHICLE_MOCK_DATA;
    }

    const res = await api.get<ApiResponse<any[]>>('/stock/vehicles');
    const rows = res.data?.data || [];
    return rows.map(mapFromBackend);
  },

  /**
   * อัปเดตข้อมูลรถ
   */
  update: async (id: string, data: Partial<MasterVehicle>): Promise<MasterVehicle> => {
    if (USE_MOCK_DATA) {
      await mockDelay();
      const stored = localStorage.getItem('sunshine_master_vehicles');
      let vehicles = stored ? JSON.parse(stored) : [...MASTER_VEHICLE_MOCK_DATA];
      
      const idx = vehicles.findIndex((v: any) => v.vehicle_id === id || v.chassis_no === data.chassis_no);
      let updatedVehicle;
      
      if (idx > -1) {
        updatedVehicle = { ...vehicles[idx], ...data };
        vehicles[idx] = updatedVehicle;
      } else {
        updatedVehicle = { 
          vehicle_id: id, 
          ...data,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        };
        vehicles.push(updatedVehicle);
      }
      
      localStorage.setItem('sunshine_master_vehicles', JSON.stringify(vehicles));
      return updatedVehicle as MasterVehicle;
    }

    const res = await api.put<ApiResponse<any>>(`/stock/vehicles/${id}`, data);
    const row = res.data?.data;
    if (!row) throw new Error('ไม่สามารถอัปเดตข้อมูลรถได้');
    return mapFromBackend(row);
  },

  /**
   * อัปเดตข้อมูลรถแบบกลุ่ม (Bulk Update)
   * 🚩 รองรับ Excel Import และการซิงค์ข้อมูลจำนวนมาก
   */
  bulkUpdate: async (vehiclesData: (Partial<MasterVehicle> & { chassis_no: string })[]): Promise<MasterVehicle[]> => {
    if (USE_MOCK_DATA) {
      await mockDelay();
      const stored = localStorage.getItem('sunshine_master_vehicles');
      let vehicles = stored ? JSON.parse(stored) : [...MASTER_VEHICLE_MOCK_DATA];
      
      const updatedList: MasterVehicle[] = [];

      vehiclesData.forEach(data => {
        const idx = vehicles.findIndex((v: any) => v.chassis_no === data.chassis_no);
        if (idx > -1) {
          const updated = { ...vehicles[idx], ...data, updated_at: new Date().toISOString() };
          vehicles[idx] = updated;
          updatedList.push(updated);
        } else {
          const newItem = { 
            vehicle_id: `VEH-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`, 
            ...data,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
          };
          vehicles.push(newItem);
          updatedList.push(newItem as MasterVehicle);
        }
      });
      
      localStorage.setItem('sunshine_master_vehicles', JSON.stringify(vehicles));
      return updatedList;
    }

    const res = await api.post<ApiResponse<any[]>>('/stock/vehicles/bulk', { vehicles: vehiclesData });
    const rows = res.data?.data || [];
    return rows.map(mapFromBackend);
  }
};

export default vehicleApi;
