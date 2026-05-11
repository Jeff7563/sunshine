import type { MasterVehicle } from '../types';

export const MASTER_VEHICLE_MOCK_DATA: MasterVehicle[] = [
  {
    vehicle_id: 'VEH-INIT-001',
    chassis_no: 'JF4SD54A234500001',
    engine_no: 'SD54E1234501',
    brand_name: 'Honda',
    model_name: 'CB150R',
    color_name: 'สีดำ',
    engine_size: 150,
    manufacture_year: 2024,
    branch_id: 1,
    branch_name: 'สาขาเมืองเชียงใหม่',
    warehouse_id: 1,
    warehouse_name: 'คลังหลัก',
    stock_status: 'พร้อมขาย',
    condition: 'ใหม่',
    receive_id: 'RCV-2026-0001',
    receive_date: '2026-04-15',
    created_by: 'system',
    created_at: '2026-04-15T08:00:00Z',
    updated_at: '2026-04-15T08:00:00Z'
  },
  {
    vehicle_id: 'VEH-INIT-002',
    chassis_no: 'TE594ST5401',
    engine_no: 'AS6510ASTA',
    brand_name: 'Yamaha',
    model_name: 'XMAX 300',
    color_name: 'สีน้ำเงิน-เทา',
    engine_size: 300,
    manufacture_year: 2025,
    branch_id: 1,
    branch_name: 'สาขาเมืองเชียงใหม่',
    warehouse_id: 2,
    warehouse_name: 'คลังรถใหม่',
    stock_status: 'พร้อมขาย',
    condition: 'ใหม่',
    receive_id: 'RCV-2026-0002',
    receive_date: '2026-05-01',
    contract_no: 'CON-2026-0099',
    sale_date: '2026-05-07',
    created_by: 'admin',
    created_at: '2026-05-01T09:00:00Z',
    updated_at: '2026-05-01T09:00:00Z'
  }
];
