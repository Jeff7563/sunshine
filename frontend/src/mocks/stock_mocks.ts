/**
 * ─── STOCK TRANSACTION MOCKS ────────────────────────────────────────────────
 * Data for Vehicles, Receipts, Transfers, Costs, and Cancel Logs.
 */

export interface MockVehicle {
  id: number;
  chassis_no: string;
  engine_no: string;
  license_plate: string;
  brand_name: string;
  model_name: string;
  model_desc?: string;
  color_name: string;
  warehouse_id: string;
  warehouse_name: string;
  aging_days: number;
  stock_status: string;
  condition: string;
  status_date: string;
  contract_no?: string;
  transfer_no?: string;
  transfer_date?: string;
  ref_no?: string;
  sale_type?: string;
  grade_in?: string;
  grade_out?: string;
  mileage?: number;
  key_no?: string;
  vin_no?: string;
  vehicle_registration?: string;
}

export const MOCK_VEHICLES: MockVehicle[] = [
  { 
    id: 1, 
    chassis_no: 'MRHGB2120NY000001', 
    engine_no: 'KF11E-1100001', 
    license_plate: '1กข-1234 กทม.', 
    brand_name: 'HONDA', 
    model_name: 'PCX160', 
    color_name: 'ขาว-น้ำเงิน', 
    warehouse_id: 'W01', 
    warehouse_name: 'คลังกลาง', 
    aging_days: 45, 
    stock_status: 'จองแล้ว', 
    condition: 'รถใหม่',
    status_date: '2026-03-01',
    contract_no: 'C-690501-001'
  },
  { 
    id: 2, 
    chassis_no: 'MRHGB2120NY000002', 
    engine_no: 'KF64E-5556667', 
    license_plate: '2กข-5678 กทม.', 
    brand_name: 'HONDA', 
    model_name: 'FORZA350', 
    color_name: 'เทา-ดำ', 
    warehouse_id: 'W02', 
    warehouse_name: 'คลังหน้าร้าน', 
    aging_days: 12, 
    stock_status: 'จองแล้ว', 
    condition: 'รถใหม่',
    status_date: '2026-04-15',
  },
];

export const MOCK_RECEIVE_ITEMS = [
  {
    id: 1,
    receive_id: 'RCV-2024-0001',
    receive_date: '2024-05-10',
    branch_id: 1,
    branch_name: 'สาขาเมืองเชียงใหม่',
    supplier_id: 'SUP-001',
    creditor_name: 'บริษัท ฮอนด้า มอเตอร์ จำกัด',
    delivery_no: 'DLV-445522',
    delivery_date: '2024-05-10',
    warehouse_id: 1,
    warehouse_name: 'คลังสินค้าหลัก',
    invoice_no: 'INV-998877',
    invoice_date: '2024-05-09',
    invoice_issuer_name: 'สมชาย ขายส่ง',
    condition: 'ใหม่',
    status: 'received',
    vehicles: [
      {
        id: 101,
        chassis_no: 'JF4SD54A234500001',
        engine_no: 'SD54E1234501',
        license_plate: '',
        brand: 'Honda',
        model_desc: 'Wave 110i',
        sub_model: '2024 Model',
        color: 'สีแดง-ดำ',
        type_code: 'MC',
        engine_size: 110,
        manufacture_year: 2024,
        mileage: 0,
        location: 'โซน A1',
        sale_price_vat: 45000,
        stock_status: 'พร้อมขาย',
        condition: 'ใหม่'
      }
    ]
  }
];

export const MOCK_COST_ITEMS = [
  {
    id: 1,
    cost_code: 'CST-2024-0001',
    record_date: '2024-05-12',
    receive_ref_no: 'RCV-2024-0001',
    branch_id: 1,
    branch_name: 'สาขาเมืองเชียงใหม่',
    supplier_id: 'SUP-001',
    creditor_name: 'บริษัท ฮอนด้า มอเตอร์ จำกัด',
    status: 'recorded',
    receiver_id: 'STAFF-001',
    delivery_no: 'DLV-123',
    delivery_date: '2024-05-12',
    payment_type: 1,
    credit_days: 0,
    due_date: '2024-05-12',
    tax_invoice_no: 'TAX-001',
    tax_invoice_date: '2024-05-12',
    tax_received_date: '2024-05-12',
    amount_before_tax: 42056.07,
    vat_rate: 7,
    vat_amount: 2943.93,
    total_amount_inc_tax: 45000,
    note: '',
    vehicles: [
      {
        id: 1,
        chassis_no: 'JF4SD54A234500001',
        engine_no: 'SD54E1234501',
        brand: 'Honda',
        model_desc: 'Wave 110i',
        variant: 'Standard',
        product_type: 'MC',
        color: 'สีแดง-ดำ',
        cc: 110,
        quantity: 1,
        cost_price: 42056.07,
        sell_price_vat: 45000
      }
    ]
  }
];

export const MOCK_CANCEL_LOGS = [
  { 
    id: 1, 
    cancel_date: '2026-04-28 10:45', 
    cancelled_by: 'สมชาย สายตรวจ', 
    ref_doc_no: 'RCV-2604001', 
    cancel_reason: 'ระบุเลขตัวถังผิดพลาด ข้อมูลไม่ตรงตามใบส่งของ',
    doc_type: 'STOCK_RECEIVE'
  },
];

export const MOCK_RECALL_HISTORY = [
  { id: 1, recall_no: 'RCL-260427-001', recall_date: '2026-04-27', from_branch_name: 'สาขาเชียงใหม่', total_vehicles: 5, status: 'completed' },
];

export const MOCK_REPAIR_ITEMS = [
  { id: 1, item_name: 'ยางนอก IRC NR77 80/90-14', quantity: 1, unit_cost: 650, total_inc_vat: 695.5 },
];

export const MOCK_REPAIR_JOBS = [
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

import type { StockTransferItem } from '../features/stock/stock-transfer/types';

export const MOCK_TRANSFER_ITEMS: StockTransferItem[] = [
  {
    id: 1,
    transfer_no: 'TRF-2024-0001',
    transfer_date: '2024-05-12',
    transfer_type: 'branch',
    from_branch_id: 1,
    from_branch_name: 'สาขาเมืองเชียงใหม่',
    to_branch_id: 2,
    to_branch_name: 'สาขาหางดง',
    from_warehouse_id: 1,
    from_warehouse_name: 'คลังหลัก (CM)',
    to_warehouse_id: 3,
    to_warehouse_name: 'คลังหน้าร้าน (HD)',
    status: 'pending',
    transfer_staff_id: 'STAFF-001',
    created_by: 'สมชาย สายแว้น',
    created_date: '2024-05-12T08:00:00Z',
    vehicles: [
      {
        id: 10,
        chassis_no: 'JF4SD54A234500001',
        engine_no: 'SD54E1234501',
        brand: 'Honda',
        model_name: 'Wave 110i',
        color: 'สีแดง-ดำ',
        type_code: 'MC',
        engine_size: '110',
        condition: 'รถใหม่',
        approved_status: 'Pending'
      }
    ]
  }
];

export const MOCK_INQUIRY_ITEMS: any[] = [
  {
    id: 1,
    item_code: 'MC-H-001',
    vehicle_name: 'Honda Wave 110i',
    chassis_no: 'JF4SD54A234500001',
    engine_no: 'SD54E1234501',
    color: 'สีแดง-ดำ',
    warehouse_name: 'คลังสินค้าหลัก',
    branch_name: 'สาขาเมืองเชียงใหม่',
    cost_price: 35000,
    sell_price: 45000,
    status: 'in_stock'
  },
  {
    id: 2,
    item_code: 'MC-Y-002',
    vehicle_name: 'Yamaha XMAX 300',
    chassis_no: 'TE594ST5401',
    engine_no: 'AS6510ASTA',
    color: 'สีน้ำเงิน-เทา',
    warehouse_name: 'คลังรถใหม่',
    branch_name: 'สาขาเมืองเชียงใหม่',
    cost_price: 150000,
    sell_price: 189000,
    status: 'in_stock'
  }
];
