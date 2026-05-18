

/**
 * ─── STAFF MOCKS ────────────────────────────────────────────────────────────
 */
export interface StaffMember {
  id: string;
  emp_code: string;
  name: string;
  role: string;
  position?: string;
}

export const MOCK_STAFF: StaffMember[] = [
  { id: '1', emp_code: 'S001', name: 'สมชาย สายซ่อม', role: 'Staff', position: 'พนักงานคลัง' },
  { id: '2', emp_code: 'S002', name: 'สมหญิง ยิ่งรวย', role: 'Manager', position: 'ผู้จัดการ' },
  { id: '3', emp_code: 'S003', name: 'กิตติศักดิ์ รักดี', role: 'Staff', position: 'พนักงานสต็อก' },
  { id: '4', emp_code: 'M001', name: 'ช่างหนู เรซซิ่ง', role: 'Mechanic', position: 'หัวหน้าช่าง' },
  { id: '5', emp_code: 'EMP001', name: 'นายสมชาย รักดี', role: 'Staff', position: 'พนักงานคลัง' },
];

/**
 * ─── VEHICLE MOCKS ──────────────────────────────────────────────────────────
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
    stock_status: 'พร้อมขาย', 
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
    stock_status: 'พร้อมขาย', 
    condition: 'รถใหม่',
    status_date: '2026-04-15',
    contract_no: ''
  },
  { 
    id: 3, 
    chassis_no: 'REAL-CASE-TEST-001', 
    engine_no: 'ENG-999-XYZ', 
    license_plate: 'ชบ-999 ชลบุรี', 
    brand_name: 'YAMAHA', 
    model_name: 'XMAX 300', 
    color_name: 'แดง-ดำ', 
    warehouse_id: 'W03', 
    warehouse_name: 'คลังสาขาเชียงใหม่', 
    aging_days: 5, 
    stock_status: 'จองแล้ว', 
    condition: 'รถใหม่',
    status_date: '2026-05-10',
    contract_no: 'CNT-2026-8888',
    // Extra fields for edit detail page
    transfer_no: 'TRF-2026-005',
    transfer_date: '2026-05-01',
    ref_no: 'REF-AUTO-99',
    sale_type: 'H',
    grade_in: 'A+',
    grade_out: 'A',
    mileage: 15,
    key_no: 'KEY-X-001',
    vin_no: 'REAL-CASE-TEST-001',
    vehicle_registration: 'ชบ-999 ชลบุรี'
  },
];

/**
 * ─── WAREHOUSE MOCKS ────────────────────────────────────────────────────────
 */
export const MOCK_WAREHOUSES = [
  { id: 1, branch_id: 1, warehouse_code: 'W01', warehouse_name: 'คลังหลัก (Main)', type: 'MAIN' },
  { id: 2, branch_id: 1, warehouse_code: 'W02', warehouse_name: 'คลังหน้าร้าน (Showroom)', type: 'SHOWROOM' },
  { id: 3, branch_id: 2, warehouse_code: 'W03', warehouse_name: 'คลังสาขาเชียงใหม่', type: 'BRANCH' },
];

/**
 * ─── RECEIVE MOCKS ──────────────────────────────────────────────────────────
 */
export const MOCK_RECEIVE_ITEMS = [
  {
    id: 1,
    receive_id: 'RCV-2026-0001',
    receive_date: '2026-04-15',
    delivery_date: '2026-04-14',
    branch_id: 1,
    branch_name: 'สาขาเมืองเชียงใหม่',
    warehouse_id: 1,
    warehouse_name: 'คลังหลัก',
    supplier_id: 'CRD-001',
    creditor_name: 'บริษัท ดาวสว่าง จำกัด',
    delivery_no: 'DEL-001',
    condition: 'รถใหม่',
    status: 'received',
    created_by: 'system',
    created_date: '2026-04-15T08:00:00Z',
    remark: '',
    vehicles: [
      {
        id: 1,
        chassis_no: 'JF4SD54A234500001',
        engine_no: 'SD54E1234501',
        license_plate: '',
        brand: 'Honda',
        model_desc: 'CB150R',
        sub_model: '',
        color: 'สีดำ',
        type_code: '',
        engine_size: 150,
        manufacture_year: 2024,
        mileage: 0,
        location: 'ชั้น 1 ตรง A',
        sale_price_vat: 0,
      }
    ],
  },
  {
    id: 2,
    receive_id: 'RCV-2026-0002',
    receive_date: '2026-05-01',
    delivery_date: '2026-04-30',
    branch_id: 1,
    branch_name: 'สาขาเมืองเชียงใหม่',
    warehouse_id: 2,
    warehouse_name: 'คลังรถใหม่',
    supplier_id: 'CRD-002',
    creditor_name: 'บริษัท เอ.พี. ฮอนด้า จำกัด',
    delivery_no: 'DEL-888',
    condition: 'รถใหม่',
    status: 'received',
    created_by: 'admin',
    created_date: '2026-05-01T09:00:00Z',
    remark: 'รถทดสอบข้อมูลครบ',
    vehicles: [
      {
        id: 2,
        chassis_no: 'TE594ST5401',
        engine_no: 'AS6510ASTA',
        license_plate: '1กข-1234',
        brand: 'Yamaha',
        model_desc: 'XMAX 300',
        sub_model: 'Standard',
        color: 'สีน้ำเงิน-เทา',
        type_code: 'Scooter',
        engine_size: 300,
        manufacture_year: 2025,
        mileage: 125,
        location: 'โซน B2',
        sale_price_vat: 179000,
        contract_no: 'CON-2026-0099',
        sale_date: '2026-05-07',
        sale_type: 'H',
        vehicle_registration: 'เชียงใหม่ 1กข-1234',
        key_no: 'KEY-X99',
        product_group: 'รถครอบครัว',
        grade_in: 'A+',
        grade_out: 'A',
        receiver_code: 'EMP001',
        transfer_no: 'TRF-001',
        transfer_date: '2026-05-02',
        ref_no: 'REF-999'
      }
    ],
  },
  {
    id: 3,
    receive_id: 'RCV-2026-0005',
    receive_date: '2026-05-10',
    delivery_date: '2026-05-09',
    branch_id: 1,
    branch_name: 'สาขาเมืองเชียงใหม่',
    warehouse_id: 3,
    warehouse_name: 'คลังสาขาเชียงใหม่',
    supplier_id: 'CRD-005',
    creditor_name: 'บริษัท ไทยยามาฮ่ามอเตอร์ จำกัด',
    delivery_no: 'DLV-YMH-888',
    condition: 'รถใหม่',
    status: 'received',
    created_by: 'กิตติศักดิ์ รักดี (S003)',
    created_date: '2026-05-10T10:00:00Z',
    remark: 'รับรถ XMAX ข้อมูลพิเศษสำหรับทดสอบ Edit Detail',
    vehicles: [
      {
        id: 3,
        chassis_no: 'REAL-CASE-TEST-001',
        engine_no: 'ENG-999-XYZ',
        brand: 'Yamaha',
        model_desc: 'XMAX 300',
        color: 'แดง-ดำ',
        engine_size: 300,
        manufacture_year: 2025,
        mileage: 15,
        location: 'โซนพิเศษ A1',
        sale_price_vat: 185000,
        invoice_no: '', // ตั้งใจให้ว่างเพื่อโชว์ในหน้า Retroactive
        receive_condition: 'A+',
        source_from: 'พร้อมขาย'
      }
    ],
  },
];

/**
 * ─── COST MOCKS ─────────────────────────────────────────────────────────────
 */
export const MOCK_COST_ITEMS = [
  {
    id: 1,
    cost_code: 'CST-2026-0001',
    receive_ref_no: 'RCV-2026-0001',
    record_date: '2026-04-01',
    branch_id: 1,
    branch_name: 'สาขาเชียงใหม่',
    supplier_id: 'CR-001',
    creditor_name: 'บริษัท ฮอนด้า ออโตโมบิล (ประเทศไทย) จำกัด',
    receiver_id: 'EMP-001',
    payment_type: 2,
    credit_days: 30,
    tax_invoice_no: 'TAX-2026-00001',
    tax_invoice_date: '2026-04-01',
    tax_received_date: '2026-04-02',
    delivery_no: 'DLV-0001',
    delivery_date: '2026-04-01',
    due_date: '2026-05-01',
    vehicles: [
      {
        id: 1, chassis_no: 'MRHGB2120NY000001', engine_no: 'GB210E0000001',
        brand: 'Honda', model: 'PCX160', variant: 'Standard', product_type: 'สกู๊ตเตอร์',
        color: 'ขาว Pearl', cc: 160, quantity: 1, cost_price: 62000, sell_price_vat: 78000,
      }
    ],
    amount_before_tax: 127000,
    vat_rate: 7,
    vat_amount: 8890,
    total_amount_inc_tax: 135890,
    status: 'recorded',
    note: 'รายการทดสอบ',
    created_by: 'system',
    created_date: '2026-04-01T10:30:00Z',
  }
];

/**
 * ─── RECALL MOCKS ───────────────────────────────────────────────────────────
 */
export const MOCK_RECALL_HISTORY = [
  { id: 1, recall_no: 'RCL-260427-001', recall_date: '2026-04-27', from_branch_name: 'สาขาเชียงใหม่', total_vehicles: 5, status: 'completed' },
  { id: 2, recall_no: 'RCL-260426-045', recall_date: '2026-04-26', from_branch_name: 'สาขาขอนแก่น', total_vehicles: 2, status: 'completed' },
];

/**
 * ─── REPAIR MOCKS ───────────────────────────────────────────────────────────
 */
export const MOCK_REPAIR_ITEMS = [
  { id: 1, item_name: 'ยางนอก IRC NR77 80/90-14', quantity: 1, unit_cost: 650, item_vat: 45.5, total_inc_vat: 695.5 },
  { id: 2, item_name: 'ยางใน 2.50-14', quantity: 1, unit_cost: 120, item_vat: 8.4, total_inc_vat: 128.4 },
  { id: 3, item_name: 'น้ำมันเครื่องกึ่งสังเคราะห์ 0.8L', quantity: 1, unit_cost: 180, item_vat: 12.6, total_inc_vat: 192.6 },
  { id: 4, item_name: 'ค่าแรงเปลี่ยนยางและตรวจเช็คระยะ', quantity: 1, unit_cost: 250, item_vat: 17.5, total_inc_vat: 267.5 },
];

/**
 * ─── CANCEL LOG MOCKS ───────────────────────────────────────────────────────
 */
export const MOCK_CANCEL_LOGS = [
  { 
    id: 1, 
    cancel_date: '2026-04-28 10:45', 
    cancelled_by: 'สมชาย สายตรวจ', 
    ref_doc_no: 'RCV-2604001', 
    doc_date: '2026-04-25',
    chassis_no: 'JF4SD54A234500001',
    amount: 85000,
    contract_no: '-',
    cancel_reason: 'ระบุเลขตัวถังผิดพลาด ข้อมูลไม่ตรงตามใบส่งของ',
    doc_type: 'STOCK_RECEIVE'
  },
  { 
    id: 2, 
    cancel_date: '2026-04-27 15:20', 
    cancelled_by: 'วิภาวี ขยันเรียน', 
    ref_doc_no: 'TRN-2604002', 
    doc_date: '2026-04-26',
    chassis_no: 'JF4SD54A234500042',
    amount: 0,
    contract_no: 'CNT-2026-001',
    cancel_reason: 'ยกเลิกเนื่องจากคลังปลายทางเต็มกะทันหัน',
    doc_type: 'STOCK_TRANSFER'
  },
  { 
    id: 3, 
    cancel_date: '2026-04-25 09:12', 
    cancelled_by: 'สมชาย สายตรวจ', 
    ref_doc_no: 'RCV-2604003', 
    doc_date: '2026-04-24',
    chassis_no: 'JF4SD54A234500088',
    amount: 72000,
    contract_no: '-',
    cancel_reason: 'ลูกค้าเปลี่ยนใจ ยกเลิกรถคัน PCX 160',
    doc_type: 'STOCK_RECEIVE'
  },
];


// จังหวัด
export const MOCK_PROVINCES = [
  {
    province_code: '10',
    province_name: 'กรุงเทพมหานคร',
    is_active: true,
  },
  {
    province_code: '50',
    province_name: 'เชียงใหม่',
    is_active: true,
  },
  {
    province_code: '20',
    province_name: 'ชลบุรี',
    is_active: true,
  },
  {
    province_code: '83',
    province_name: 'ภูเก็ต',
    is_active: true,
  },
  {
    province_code: '40',
    province_name: 'ขอนแก่น',
    is_active: true,
  },
  {
    province_code: '30',
    province_name: 'นครราชสีมา',
    is_active: true,
  },
  {
    province_code: '71',
    province_name: 'กาญจนบุรี',
    is_active: true,
  },
  {
    province_code: '90',
    province_name: 'สงขลา',
    is_active: true,
  },
];

// อำเภอ (Districts)
export const MOCK_DISTRICTS = [
  { province_code: '10', district_code: '1001', district_name: 'พระนคร', is_active: true },
  { province_code: '10', district_code: '1002', district_name: 'ดุสิต', is_active: true },
  { province_code: '10', district_code: '1003', district_name: 'หนองจอก', is_active: true },
  { province_code: '10', district_code: '1004', district_name: 'บางรัก', is_active: true },
  { province_code: '10', district_code: '1005', district_name: 'บางเขน', is_active: true },
  { province_code: '10', district_code: '1006', district_name: 'บางกอกน้อย', is_active: true },
  { province_code: '10', district_code: '1007', district_name: 'ปทุมวัน', is_active: true },
  { province_code: '50', district_code: '5001', district_name: 'เมืองเชียงใหม่', is_active: true },
  { province_code: '50', district_code: '5002', district_name: 'สันทราย', is_active: true },
  { province_code: '50', district_code: '5003', district_name: 'สันกำแพง', is_active: true },
  { province_code: '50', district_code: '5004', district_name: 'หางดง', is_active: true },
  { province_code: '50', district_code: '5005', district_name: 'แม่แตง', is_active: true },
  { province_code: '50', district_code: '5006', district_name: 'แม่ริม', is_active: true },
  { province_code: '20', district_code: '2001', district_name: 'เมืองชลบุรี', is_active: true },
  { province_code: '20', district_code: '2002', district_name: 'บ้านบึง', is_active: true },
  { province_code: '20', district_code: '2003', district_name: 'เมืองพัทยา', is_active: true },
  { province_code: '20', district_code: '2004', district_name: 'ศรีราชา', is_active: true },
  { province_code: '40', district_code: '4001', district_name: 'เมืองขอนแก่น', is_active: true },
  { province_code: '40', district_code: '4002', district_name: 'บ้านฝาง', is_active: true },
  { province_code: '40', district_code: '4003', district_name: 'น้ำพอง', is_active: true },
  { province_code: '30', district_code: '3001', district_name: 'เมืองนครราชสีมา', is_active: true },
  { province_code: '30', district_code: '3002', district_name: 'โชคชัย', is_active: true },
  { province_code: '30', district_code: '3003', district_name: 'ปากช่อง', is_active: true },
];

// ตำบล (Sub-districts)
export const MOCK_SUB_DISTRICTS = [
  // Bangkok - Phra Nakhon
  { province_code: '10', district_code: '1001', sub_district_code: '100101', sub_district_name: 'พระบรมมหาราชวัง', postal_code: '10200', is_active: true },
  { province_code: '10', district_code: '1001', sub_district_code: '100102', sub_district_name: 'วัดราชบพิธ', postal_code: '10200', is_active: true },
  { province_code: '10', district_code: '1001', sub_district_code: '100103', sub_district_name: 'สำราญราษฎร์', postal_code: '10200', is_active: true },
  { province_code: '10', district_code: '1001', sub_district_code: '100104', sub_district_name: 'บวรนิเวศ', postal_code: '10200', is_active: true },
  { province_code: '10', district_code: '1001', sub_district_code: '100105', sub_district_name: 'เสาชิงช้า', postal_code: '10200', is_active: true },
  // Bangkok - Dusit
  { province_code: '10', district_code: '1002', sub_district_code: '100201', sub_district_name: 'สวนจิตรลดา', postal_code: '10300', is_active: true },
  { province_code: '10', district_code: '1002', sub_district_code: '100202', sub_district_name: 'สีลม', postal_code: '10300', is_active: true },
  { province_code: '10', district_code: '1002', sub_district_code: '100203', sub_district_name: 'ดุสิต', postal_code: '10300', is_active: true },
  { province_code: '10', district_code: '1002', sub_district_code: '100204', sub_district_name: 'วชิรพยาบาล', postal_code: '10300', is_active: true },
  // Bangkok - Bang Rak
  { province_code: '10', district_code: '1004', sub_district_code: '100401', sub_district_name: 'บางรัก', postal_code: '10500', is_active: true },
  { province_code: '10', district_code: '1004', sub_district_code: '100402', sub_district_name: 'มหาพฤฒาราม', postal_code: '10500', is_active: true },
  { province_code: '10', district_code: '1004', sub_district_code: '100403', sub_district_name: 'สุริยวงศ์', postal_code: '10500', is_active: true },
  { province_code: '10', district_code: '1004', sub_district_code: '100404', sub_district_name: 'บ้านหลังเลียบ', postal_code: '10500', is_active: true },
  // Chiang Mai - Muang
  { province_code: '50', district_code: '5001', sub_district_code: '500101', sub_district_name: 'พระกาฬ', postal_code: '50000', is_active: true },
  { province_code: '50', district_code: '5001', sub_district_code: '500102', sub_district_name: 'สุเทพ', postal_code: '50200', is_active: true },
  { province_code: '50', district_code: '5001', sub_district_code: '500103', sub_district_name: 'หายยา', postal_code: '50000', is_active: true },
  { province_code: '50', district_code: '5001', sub_district_code: '500104', sub_district_name: 'ศรีภูมิ', postal_code: '50200', is_active: true },
  { province_code: '50', district_code: '5001', sub_district_code: '500105', sub_district_name: 'ช้างม่อย', postal_code: '50300', is_active: true },
  { province_code: '50', district_code: '5001', sub_district_code: '500106', sub_district_name: 'ป่าตัน', postal_code: '50300', is_active: true },
  // Chiang Mai - San Sai
  { province_code: '50', district_code: '5002', sub_district_code: '500201', sub_district_name: 'เชียงม่วน', postal_code: '50210', is_active: true },
  { province_code: '50', district_code: '5002', sub_district_code: '500202', sub_district_name: 'ดอนแก้ว', postal_code: '50210', is_active: true },
  { province_code: '50', district_code: '5002', sub_district_code: '500203', sub_district_name: 'หนองหอย', postal_code: '50210', is_active: true },
  { province_code: '50', district_code: '5002', sub_district_code: '500204', sub_district_name: 'สันกลาง', postal_code: '50210', is_active: true },
  // Chiang Mai - San Kamphaeng
  { province_code: '50', district_code: '5003', sub_district_code: '500301', sub_district_name: 'สันทราย', postal_code: '50130', is_active: true },
  { province_code: '50', district_code: '5003', sub_district_code: '500302', sub_district_name: 'แม่เหียะ', postal_code: '50130', is_active: true },
  { province_code: '50', district_code: '5003', sub_district_code: '500303', sub_district_name: 'ต้นเปา', postal_code: '50130', is_active: true },
  // Chiang Mai - Hang Dong
  { province_code: '50', district_code: '5004', sub_district_code: '500401', sub_district_name: 'หางดง', postal_code: '50230', is_active: true },
  { province_code: '50', district_code: '5004', sub_district_code: '500402', sub_district_name: 'หนองแก', postal_code: '50230', is_active: true },
  { province_code: '50', district_code: '5004', sub_district_code: '500403', sub_district_name: 'บ้านแป้น', postal_code: '50230', is_active: true },
  { province_code: '50', district_code: '5004', sub_district_code: '500404', sub_district_name: 'สันผักหวาน', postal_code: '50230', is_active: true },
  // Chonburi - Muang
  { province_code: '20', district_code: '2001', sub_district_code: '200101', sub_district_name: 'บางประสงค์', postal_code: '20000', is_active: true },
  { province_code: '20', district_code: '2001', sub_district_code: '200102', sub_district_name: 'มาบโป่ง', postal_code: '20000', is_active: true },
  { province_code: '20', district_code: '2001', sub_district_code: '200103', sub_district_name: 'หนองไม้แก้ว', postal_code: '20000', is_active: true },
  // Chonburi - Bang Phli
  { province_code: '20', district_code: '2002', sub_district_code: '200201', sub_district_name: 'บางพลีใหญ่', postal_code: '20140', is_active: true },
  { province_code: '20', district_code: '2002', sub_district_code: '200202', sub_district_name: 'บางพลีน้อย', postal_code: '20140', is_active: true },
  // Khon Kaen - Muang
  { province_code: '40', district_code: '4001', sub_district_code: '400101', sub_district_name: 'ในเมือง', postal_code: '40000', is_active: true },
  { province_code: '40', district_code: '4001', sub_district_code: '400102', sub_district_name: 'ท่าพระ', postal_code: '40000', is_active: true },
  { province_code: '40', district_code: '4001', sub_district_code: '400103', sub_district_name: 'บึงเนียม', postal_code: '40000', is_active: true },
  // Nakhon Ratchasima - Muang
  { province_code: '30', district_code: '3001', sub_district_code: '300101', sub_district_name: 'ในเมือง', postal_code: '30000', is_active: true },
  { province_code: '30', district_code: '3001', sub_district_code: '300102', sub_district_name: 'อ้อมเขา', postal_code: '30000', is_active: true },
  { province_code: '30', district_code: '3001', sub_district_code: '300103', sub_district_name: 'โคกกรวด', postal_code: '30000', is_active: true },
  { province_code: '30', district_code: '3001', sub_district_code: '300104', sub_district_name: 'ไชยมงคล', postal_code: '30000', is_active: true },
  // Nakhon Ratchasima - Pak Chong
  { province_code: '30', district_code: '3003', sub_district_code: '300301', sub_district_name: 'ปากช่อง', postal_code: '30130', is_active: true },
  { province_code: '30', district_code: '3003', sub_district_code: '300302', sub_district_name: 'หนองสองห้อง', postal_code: '30130', is_active: true },
  { province_code: '30', district_code: '3003', sub_district_code: '300303', sub_district_name: 'กันเทียม', postal_code: '30130', is_active: true },
];