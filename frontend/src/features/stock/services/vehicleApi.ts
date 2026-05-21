import api, { USE_UI_DATA, uiDelay, type ApiResponse } from './stockApiBase';
import type { MasterVehicle } from '../types';

const MASTER_VEHICLE_UI_DATA: MasterVehicle[] = [];
const UI_SALES_BOOKINGS: Array<{ status?: string; vehicle?: { chassis_no?: string } }> = [];
const BOOKED_STOCK_STATUS: MasterVehicle['stock_status'] = 'จองแล้ว';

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
  type_code: item.type_code || item.TypeCode, // ??? Mapping ??? (TH)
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
   * ?????????????????? (Master Vehicle Inquiry)
   * ?? ?????: ????????????????????????? Sales (ui Mode)
   */
  getAll: async (): Promise<MasterVehicle[]> => {
    if (USE_UI_DATA) {
      await uiDelay();
      const stored = localStorage.getItem('sunshine_master_vehicles');
      let vehicles: MasterVehicle[] = stored ? JSON.parse(stored) : [...MASTER_VEHICLE_UI_DATA];
      
      // ?? Sync Status with Sales Bookings
      // ???????????????????????????? Sale ???????????????? '???????' ?????????
      const bookedChassis = new Set(
        UI_SALES_BOOKINGS
          .filter(b => b.status === 'pending' && b.vehicle?.chassis_no)
          .map(b => b.vehicle?.chassis_no)
          .filter((chassisNo): chassisNo is string => Boolean(chassisNo))
      );

      vehicles = vehicles.map(v => {
        // ?? Sync Status with Sales Bookings
        // ???????????????????????????? Sale ???????????????? '???????' ?????????
        if (bookedChassis.has(v.chassis_no) && v.stock_status !== BOOKED_STOCK_STATUS) {
          return { ...v, stock_status: BOOKED_STOCK_STATUS };
        }
        return v;
      });

      if (!stored) {
        localStorage.setItem('sunshine_master_vehicles', JSON.stringify(vehicles));
      }
      return vehicles;
    }

    const res = await api.get<ApiResponse<any[]>>('/stock/vehicles');
    const rows = res.data?.data || [];
    return rows.map(mapFromBackend);
  },

  /**
   * ??????????????
   */
  update: async (id: string, data: Partial<MasterVehicle>): Promise<MasterVehicle> => {
    if (USE_UI_DATA) {
      await uiDelay();
      const stored = localStorage.getItem('sunshine_master_vehicles');
      let vehicles = stored ? JSON.parse(stored) : [...MASTER_VEHICLE_UI_DATA];
      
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
    if (!row) throw new Error('??????????????????????????');
    return mapFromBackend(row);
  },

  /**
   * ?????????????????????? (Bulk Update)
   * ?? ?????? Excel Import ?????????????????????????
   */
  bulkUpdate: async (vehiclesData: (Partial<MasterVehicle> & { chassis_no: string })[]): Promise<MasterVehicle[]> => {
    if (USE_UI_DATA) {
      await uiDelay();
      const stored = localStorage.getItem('sunshine_master_vehicles');
      let vehicles = stored ? JSON.parse(stored) : [...MASTER_VEHICLE_UI_DATA];
      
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
  },

  /**
   * ? ??????????
   */
  delete: async (chassisNo: string): Promise<void> => {
    if (USE_UI_DATA) {
      await uiDelay();
      const stored = localStorage.getItem('sunshine_master_vehicles');
      if (stored) {
        let vehicles = JSON.parse(stored);
        vehicles = vehicles.filter((v: any) => v.chassis_no !== chassisNo);
        localStorage.setItem('sunshine_master_vehicles', JSON.stringify(vehicles));
      }
      return;
    }

    await api.delete(`/stock/vehicles/chassis/${chassisNo}`);
  }
};

export default vehicleApi;
