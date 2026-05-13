import type { StockRepairItem } from '../types';

/**
 * 🛠️ ข้อมูลจำลองงานซ่อมมอเตอร์ไซค์
 */
export const STOCK_REPAIR_MOCK_DATA: StockRepairItem[] = [
  {
    id: 1,
    record_no: 'REP-690312-001',
    job_no: 'JOB-2026-0001',
    record_date: '2026-05-10',
    chassis_no: 'VIN-001',
    engine_no: 'ENG-001',
    brand: 'Honda',
    model_name: 'CB150R',
    model_desc: 'CB150R',
    color: 'Red',
    type_code: 'MC',
    engine_size: '150',
    condition: 'รถใหม่',
    branch_id: 1,
    staff_id: 'STF-001',
    mechanic_id: 'M001',
    vat_rate: 7,
    current_status: 'pending',
    repair_items: [
      {
        id: 1,
        item_name: 'น้ำมันเครื่องสังเคราะห์ 10W-40',
        quantity: 1,
        unit_cost: 350,
        item_vat: 24.5,
        total_inc_vat: 374.5
      },
      {
        id: 2,
        item_name: 'ค่าแรงตรวจเช็คระยะ',
        quantity: 1,
        unit_cost: 1150,
        item_vat: 80.5,
        total_inc_vat: 1230.5
      }
    ],
    created_by: 'Test Admin',
    created_date: '2026-05-10T08:00:00Z'
  },
  {
    id: 2,
    record_no: 'REP-690312-002',
    job_no: 'JOB-2026-0002',
    record_date: '2026-05-11',
    chassis_no: 'VIN-002',
    engine_no: 'ENG-002',
    brand: 'Yamaha',
    model_name: 'YZF-R15',
    model_desc: 'YZF-R15',
    color: 'Blue',
    type_code: 'MC',
    engine_size: '155',
    condition: 'รถใหม่',
    branch_id: 1,
    staff_id: 'STF-002',
    mechanic_id: 'M002',
    vat_rate: 7,
    current_status: 'pending',
    repair_items: [
      {
        id: 3,
        item_name: 'ค่าแรงปรับตั้งโซ่',
        quantity: 1,
        unit_cost: 200,
        item_vat: 14,
        total_inc_vat: 214
      }
    ],
    created_by: 'Test Admin',
    created_date: '2026-05-11T09:30:00Z'
  }
];
