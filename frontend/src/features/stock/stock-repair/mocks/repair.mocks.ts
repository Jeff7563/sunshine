import type { StockRepairItem } from '../types';

/**
 * 🛠️ ข้อมูลจำลองงานซ่อมมอเตอร์ไซค์
 */
export const STOCK_REPAIR_MOCK_DATA: StockRepairItem[] = [
  {
    id: 1,
    repair_no: 'REP-2026-0001',
    repair_date: '2026-05-10',
    chassis_no: 'VIN-001',
    engine_no: 'ENG-001',
    brand: 'Honda',
    model_desc: 'CB150R',
    branch_id: 1,
    branch_name: 'สาขาเมืองเชียงใหม่',
    warehouse_id: 3,
    warehouse_name: 'คลังสาขาหางดง',
    current_status: 'recorded',
    repair_staff_id: 'STF-001',
    repair_staff_name: 'ช่างสมชาย ใจดี',
    total_amount: 1500,
    remark: 'เปลี่ยนถ่ายน้ำมันเครื่องและตรวจเช็คระยะ',
    created_by: 'Test Admin',
    created_at: '2026-05-10T08:00:00Z',
    updated_at: '2026-05-10T08:00:00Z',
    items: [
      {
        id: 1,
        repair_id: 1,
        part_no: 'OIL-001',
        part_name: 'น้ำมันเครื่องสังเคราะห์ 10W-40',
        qty: 1,
        unit_price: 350,
        amount: 350,
        status: 'completed'
      },
      {
        id: 2,
        repair_id: 1,
        part_no: 'LAB-001',
        part_name: 'ค่าแรงตรวจเช็คระยะ',
        qty: 1,
        unit_price: 1150,
        amount: 1150,
        status: 'completed'
      }
    ]
  },
  {
    id: 2,
    repair_no: 'REP-2026-0002',
    repair_date: '2026-05-11',
    chassis_no: 'VIN-002',
    engine_no: 'ENG-002',
    brand: 'Yamaha',
    model_desc: 'YZF-R15',
    branch_id: 1,
    branch_name: 'สาขาเมืองเชียงใหม่',
    warehouse_id: 3,
    warehouse_name: 'คลังสาขาหางดง',
    current_status: 'pending',
    repair_staff_id: 'STF-002',
    repair_staff_name: 'ช่างวิชัย รวดเร็ว',
    total_amount: 800,
    remark: 'ตั้งโซ่และเช็คระบบไฟ',
    created_by: 'Test Admin',
    created_at: '2026-05-11T09:30:00Z',
    updated_at: '2026-05-11T09:30:00Z',
    items: [
      {
        id: 3,
        repair_id: 2,
        part_no: 'LAB-002',
        part_name: 'ค่าแรงปรับตั้งโซ่',
        qty: 1,
        unit_price: 200,
        amount: 200,
        status: 'pending'
      }
    ]
  }
];
