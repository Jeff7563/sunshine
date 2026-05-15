/**
 * ─── ORGANIZATION MOCKS ─────────────────────────────────────────────────────
 * Internal structure: Branches, Warehouses, and Staff.
 */

export const MOCK_BRANCHES = [
  { 
    id: 1, 
    branch_id: 1, 
    branch_code: 'BR001', 
    branch_name: 'สาขาสำนักงานใหญ่ (HQ)', 
    address: '123 ถ.วิภาวดีรังสิต แขวงจตุจักร เขตจตุจักร กรุงเทพฯ 10900', 
    org_type: 'สำนักงานใหญ่',
    company_name: 'บริษัท ซันไชน์ มอเตอร์ จำกัด',
    branch_order: 1,
    branch_code_short: 'HQ',
    province: 'กรุงเทพมหานคร',
    phone_number: '02-123-4567',
    email: 'hq@sunshine.co.th',
    is_active: true 
  },
  { 
    id: 2, 
    branch_id: 2, 
    branch_code: 'BR002', 
    branch_name: 'สาขาเชียงใหม่', 
    address: '45/1 ถ.ห้วยแก้ว ต.สุเทพ อ.เมือง จ.เชียงใหม่ 50200', 
    org_type: 'สาขา',
    company_name: 'บริษัท ซันไชน์ มอเตอร์ จำกัด',
    branch_order: 2,
    branch_code_short: 'CM',
    province: 'เชียงใหม่',
    phone_number: '053-123-456',
    email: 'chiangmai@sunshine.co.th',
    is_active: true 
  },
  { 
    id: 3, 
    branch_id: 3, 
    branch_code: 'BR003', 
    branch_name: 'สาขาขอนแก่น', 
    address: '99/9 ถ.มิตรภาพ ต.ในเมือง อ.เมือง จ.ขอนแก่น 40000', 
    org_type: 'สาขา',
    company_name: 'บริษัท ซันไชน์ มอเตอร์ จำกัด',
    branch_order: 3,
    branch_code_short: 'KK',
    province: 'ขอนแก่น',
    phone_number: '043-123-456',
    email: 'khonkaen@sunshine.co.th',
    is_active: true 
  },
];

export const INITIAL_BRANCH_FORM = {
  branch_code: '',
  branch_name: '',
  address: '',
  org_type: '',
  company_name: '',
  branch_order: '',
  branch_code_short: '',
  province: '',
  phone_number: '',
  email: '',
  is_active: true,
};

export const MOCK_WAREHOUSES = [
  { id: 1, branch_id: 1, branch_name: 'สาขาสำนักงานใหญ่ (HQ)', warehouse_code: 'W01', warehouse_name: 'คลังหลัก (Main)', type: 'MAIN', is_active: true },
  { id: 2, branch_id: 1, branch_name: 'สาขาสำนักงานใหญ่ (HQ)', warehouse_code: 'W02', warehouse_name: 'คลังหน้าร้าน (Showroom)', type: 'SHOWROOM', is_active: true },
  { id: 3, branch_id: 2, branch_name: 'สาขาเชียงใหม่', warehouse_code: 'W03', warehouse_name: 'คลังสาขาเชียงใหม่', type: 'BRANCH', is_active: true },
  { id: 4, branch_id: 1, branch_name: 'สาขาสำนักงานใหญ่ (HQ)', warehouse_code: 'SW01', warehouse_name: 'คลังย่อย A', type: 'SUB', is_active: true },
];

export const INITIAL_WAREHOUSE_FORM = {
  branch_id: '',
  warehouse_code: '',
  warehouse_name: '',
  type: '',
  is_active: true,
};

export const MOCK_STAFF = [
  { id: '1', emp_code: 'S001', employee_code: 'S001', name: 'สมชาย สายซ่อม', employee_name: 'สมชาย สายซ่อม', display_name: 'สมชาย สายซ่อม', role: 'Staff', position: 'พนักงานคลัง', is_active: true },
  { id: '2', emp_code: 'S002', employee_code: 'S002', name: 'สมหญิง ยิ่งรวย', employee_name: 'สมหญิง ยิ่งรวย', display_name: 'สมหญิง ยิ่งรวย', role: 'Manager', position: 'ผู้จัดการ', is_active: true },
  { id: '3', emp_code: 'S003', employee_code: 'S003', name: 'กิตติศักดิ์ รักดี', employee_name: 'กิตติศักดิ์ รักดี', display_name: 'กิตติศักดิ์ รักดี', role: 'Staff', position: 'พนักงานสต็อก', is_active: true },
  { id: '4', emp_code: 'M001', employee_code: 'M001', name: 'ช่างหนู เรซซิ่ง', employee_name: 'ช่างหนู เรซซิ่ง', display_name: 'ช่างหนู เรซซิ่ง', role: 'Mechanic', position: 'หัวหน้าช่าง', is_active: true },
];

export const MOCK_DEPARTMENTS = [
  { id: 1, dept_name: 'ฝ่ายขาย', is_active: true },
  { id: 2, dept_name: 'ฝ่ายบัญชี', is_active: true },
  { id: 3, dept_name: 'ฝ่ายสต็อก', is_active: true },
  { id: 4, dept_name: 'ฝ่ายซ่อมบำรุง', is_active: true },
];
