/**
 * โ”€โ”€โ”€ ORGANIZATION MOCKS โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€
 * Internal structure: Branches, Warehouses, and Staff.
 */

export const MOCK_BRANCHES = [
  {
    id: 1,
    branch_id: 1,
    branch_code: 'BR001',
    branch_name: 'เธชเธฒเธเธฒเธชเธณเธเธฑเธเธเธฒเธเนเธซเธเน (HQ)',
    wherework_id: 1,
    wherework_name: 'เธชเธณเธเธฑเธเธเธฒเธเนเธซเธเน',
    branch_status: 1,
    zone_id: 1,
    zone_name: 'เธ เธฒเธเธเธฅเธฒเธ',
    province_id: 1,
    province_name: 'เธเธฃเธธเธเน€เธ—เธเธกเธซเธฒเธเธเธฃ',
    is_active: true
  },
  {
    id: 2,
    branch_id: 2,
    branch_code: 'BR002',
    branch_name: 'เธชเธฒเธเธฒเน€เธเธตเธขเธเนเธซเธกเน',
    wherework_id: 2,
    wherework_name: 'เธชเธฒเธเธฒเน€เธเธตเธขเธเนเธซเธกเน',
    branch_status: 1,
    zone_id: 2,
    zone_name: 'เธ เธฒเธเน€เธซเธเธทเธญ',
    province_id: 38,
    province_name: 'เน€เธเธตเธขเธเนเธซเธกเน',
    is_active: true
  },
  {
    id: 3,
    branch_id: 3,
    branch_code: 'BR003',
    branch_name: 'เธชเธฒเธเธฒเธเธญเธเนเธเนเธ',
    wherework_id: 3,
    wherework_name: 'เธชเธฒเธเธฒเธเธญเธเนเธเนเธ',
    branch_status: 1,
    zone_id: 2,
    zone_name: 'เธ เธฒเธเน€เธซเธเธทเธญ',
    province_id: 40,
    province_name: 'เธเธญเธเนเธเนเธ',
    is_active: true
  },
  {
    id: 4,
    branch_id: 4,
    branch_code: 'BR004',
    branch_name: 'เธชเธฒเธเธฒเธ เธนเน€เธเนเธ•',
    wherework_id: 4,
    wherework_name: 'เธชเธฒเธเธฒเธ เธนเน€เธเนเธ•',
    branch_status: 0,
    zone_id: 4,
    zone_name: 'เธ เธฒเธเนเธ•เน',
    province_id: 82,
    province_name: 'เธ เธนเน€เธเนเธ•',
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
  { id: 1, branch_id: 1, branch_name: 'เธชเธฒเธเธฒเธชเธณเธเธฑเธเธเธฒเธเนเธซเธเน (HQ)', warehouse_code: 'W01', warehouse_name: 'เธเธฅเธฑเธเธซเธฅเธฑเธ (Main)', type: 'MAIN', is_active: true },
  { id: 2, branch_id: 1, branch_name: 'เธชเธฒเธเธฒเธชเธณเธเธฑเธเธเธฒเธเนเธซเธเน (HQ)', warehouse_code: 'W02', warehouse_name: 'เธเธฅเธฑเธเธซเธเนเธฒเธฃเนเธฒเธ (Showroom)', type: 'SHOWROOM', is_active: true },
  { id: 3, branch_id: 2, branch_name: 'เธชเธฒเธเธฒเน€เธเธตเธขเธเนเธซเธกเน', warehouse_code: 'W03', warehouse_name: 'เธเธฅเธฑเธเธชเธฒเธเธฒเน€เธเธตเธขเธเนเธซเธกเน', type: 'BRANCH', is_active: true },
  { id: 4, branch_id: 1, branch_name: 'เธชเธฒเธเธฒเธชเธณเธเธฑเธเธเธฒเธเนเธซเธเน (HQ)', warehouse_code: 'SW01', warehouse_name: 'เธเธฅเธฑเธเธขเนเธญเธข A', type: 'SUB', is_active: true },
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
  { id: '1', emp_code: 'S001', employee_code: 'S001', name: 'เธชเธกเธเธฒเธข เธชเธฒเธขเธเนเธญเธก', employee_name: 'เธชเธกเธเธฒเธข เธชเธฒเธขเธเนเธญเธก', display_name: 'เธชเธกเธเธฒเธข เธชเธฒเธขเธเนเธญเธก', role: 'Staff', position: 'เธเธเธฑเธเธเธฒเธเธเธฅเธฑเธ', is_active: true },
  { id: '2', emp_code: 'S002', employee_code: 'S002', name: 'เธชเธกเธซเธเธดเธ เธขเธดเนเธเธฃเธงเธข', employee_name: 'เธชเธกเธซเธเธดเธ เธขเธดเนเธเธฃเธงเธข', display_name: 'เธชเธกเธซเธเธดเธ เธขเธดเนเธเธฃเธงเธข', role: 'Manager', position: 'เธเธนเนเธเธฑเธ”เธเธฒเธฃ', is_active: true },
  { id: '3', emp_code: 'S003', employee_code: 'S003', name: 'เธเธดเธ•เธ•เธดเธจเธฑเธเธ”เธดเน เธฃเธฑเธเธ”เธต', employee_name: 'เธเธดเธ•เธ•เธดเธจเธฑเธเธ”เธดเน เธฃเธฑเธเธ”เธต', display_name: 'เธเธดเธ•เธ•เธดเธจเธฑเธเธ”เธดเน เธฃเธฑเธเธ”เธต', role: 'Staff', position: 'เธเธเธฑเธเธเธฒเธเธชเธ•เนเธญเธ', is_active: true },
  { id: '4', emp_code: 'M001', employee_code: 'M001', name: 'เธเนเธฒเธเธซเธเธน เน€เธฃเธเธเธดเนเธ', employee_name: 'เธเนเธฒเธเธซเธเธน เน€เธฃเธเธเธดเนเธ', display_name: 'เธเนเธฒเธเธซเธเธน เน€เธฃเธเธเธดเนเธ', role: 'Mechanic', position: 'เธซเธฑเธงเธซเธเนเธฒเธเนเธฒเธ', is_active: true },
];

export const MOCK_DEPARTMENTS = [
  { id: 1, dept_name: 'เธเนเธฒเธขเธเธฒเธข', is_active: true },
  { id: 2, dept_name: 'เธเนเธฒเธขเธเธฑเธเธเธต', is_active: true },
  { id: 3, dept_name: 'เธเนเธฒเธขเธชเธ•เนเธญเธ', is_active: true },
  { id: 4, dept_name: 'เธเนเธฒเธขเธเนเธญเธกเธเธณเธฃเธธเธ', is_active: true },
];

export const MOCK_COMPANIES = [
  {
    id: 1,
    license_key: 'LIC001',
    company_name: 'เธเธฃเธดเธฉเธฑเธ— เธกเธญเน€เธ•เธญเธฃเนเน€เธงเธขเน เธเธณเธเธฑเธ”',
    address_line: '123 เธ–เธเธเธชเธธเธเธธเธกเธงเธดเธ— เธเธฃเธธเธเน€เธ—เธเธฏ',
    phone_number: '02-123-4567',
    tax_id: '0105551234567',
    email: 'contact@motorway.co.th',
    is_active: true
  },
  {
    id: 2,
    license_key: 'LIC002',
    company_name: 'เธเธฃเธดเธฉเธฑเธ— เนเธ—เธขเนเธฃเน€เธ”เธญเธฃเน เธเธณเธเธฑเธ”',
    address_line: '456 เธ–เธเธเธเธซเธฅเนเธขเธเธดเธ เธเธฃเธธเธเน€เธ—เธเธฏ',
    phone_number: '02-987-6543',
    tax_id: '0105557654321',
    email: 'info@thairider.co.th',
    is_active: true
  },
  {
    id: 3,
    license_key: 'LIC003',
    company_name: 'เธเธฃเธดเธฉเธฑเธ— เธชเธเธตเธ”เธงเธฑเธข เธเธณเธเธฑเธ”',
    address_line: '789 เธ–เธเธเน€เธเธเธฃเธเธธเธฃเธต เธเธฃเธธเธเน€เธ—เธเธฏ',
    phone_number: '02-456-7890',
    tax_id: '0105559876543',
    email: 'sales@speedway.co.th',
    is_active: true
  },
];
