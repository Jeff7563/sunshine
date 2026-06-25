/**
 * โ”€โ”€โ”€ ORGANIZATION MOCKS โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€
 * Internal structure: Branches, Warehouses, and Staff.
 */

export const MOCK_BRANCHES = [
  {
    id: 1,
    branch_id: 1,
    branch_code: 'BR001',
    branch_name: 'สาขาสํานักงานใหญ่ (HQ)',
    wherework_id: 1,
    wherework_name: 'สํานักงานใหญ่',
    branch_status: 1,
    zone_id: 1,
    zone_name: 'ภาคกลาง',
    province_id: 1,
    province_name: 'กรุงเทพมหานคร',
    is_active: true
  },
  {
    id: 2,
    branch_id: 2,
    branch_code: 'BR002',
    branch_name: 'สาขาเชียงใหม่',
    wherework_id: 2,
    wherework_name: 'สาขาเชียงใหม่',
    branch_status: 1,
    zone_id: 2,
    zone_name: 'ภาคเหนือ',
    province_id: 38,
    province_name: 'เชียงใหม่',
    is_active: true
  },
  {
    id: 3,
    branch_id: 3,
    branch_code: 'BR003',
    branch_name: 'สาขาขอนแก่น',
    wherework_id: 3,
    wherework_name: 'สาขาขอนแก่น',
    branch_status: 1,
    zone_id: 2,
    zone_name: 'ภาคตะวันออกเฉียงเหนือ',
    province_id: 40,
    province_name: 'ขอนแก่น',
    is_active: true
  },
  {
    id: 4,
    branch_id: 4,
    branch_code: 'BR004',
    branch_name: 'สาขาภูเก็ต',
    wherework_id: 4,
    wherework_name: 'สาขาภูเก็ต',
    branch_status: 0,
    zone_id: 4,
    zone_name: 'ภาคใต้',
    province_id: 82,
    province_name: 'ภูเก็ต',
    is_active: false
  },
];

export const INITIAL_BRANCH_FORM = {
  branch_code: '',
  branch_name: '',
  wherework_id: null,
  wherework_name: '',
  branch_status: 1,
  zone_id: null,
  zone_name: '',
  province_id: null,
  province_name: '',
  is_active: true,
};

export const MOCK_WAREHOUSES = [
  { id: 1, branch_id: 1, branch_name: 'สาขาสํานักงานใหญ่ (HQ)', warehouse_code: 'W01', warehouse_name: 'คลังหลัก (Main)', type: 'MAIN', is_active: true },
  { id: 2, branch_id: 1, branch_name: 'สาขาสํานักงานใหญ่ (HQ)', warehouse_code: 'W02', warehouse_name: 'คลังหน้าร้าน (Showroom)', type: 'SHOWROOM', is_active: true },
  { id: 3, branch_id: 2, branch_name: 'สาขาเชียงใหม่', warehouse_code: 'W03', warehouse_name: 'คลังสาขาเชียงใหม่', type: 'BRANCH', is_active: true },
  { id: 4, branch_id: 1, branch_name: 'สาขาสํานักงานใหญ่ (HQ)', warehouse_code: 'SW01', warehouse_name: 'คลังย่อย A', type: 'SUB', is_active: true },
];

export const INITIAL_WAREHOUSE_FORM = {
  company_os_id: '',
  branch_id: '',
  warehouse_code: '',
  warehouse_name: '',
  location: '',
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

export const MOCK_COMPANIES = [
  {
    id: 1,
    license_key: 'LIC001',
    company_name: 'บริษัท มอเตอร์เวย์ จำกัด',
    address_line: '123 ถนนสุขุมวิท กรุงเทพฯ',
    phone_number: '02-123-4567',
    tax_id: '0105551234567',
    email: 'contact@motorway.co.th',
    is_active: true
  },
  {
    id: 2,
    license_key: 'LIC002',
    company_name: 'บริษัท ไทยไรเดอร์ จำกัด',
    address_line: '456 ถนนพหลโยธิน กรุงเทพฯ',
    phone_number: '02-987-6543',
    tax_id: '0105557654321',
    email: 'info@thairider.co.th',
    is_active: true
  },
  {
    id: 3,
    license_key: 'LIC003',
    company_name: 'บริษัท สปีดเวย์ จำกัด',
    address_line: '789 ถนนเพชรบุรี กรุงเทพฯ',
    phone_number: '02-456-7890',
    tax_id: '0105559876543',
    email: 'sales@speedway.co.th',
    is_active: true
  },
];
