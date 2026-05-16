/**
 * ─── PARTNER MOCKS ─────────────────────────────────────────────────────────
 * External entities: Creditors, Finance, and Insurance companies.
 */

export const MOCK_CREDITORS = [
  {
    id: 1,
    creditor_id: 'CRD-001',
    creditor_code: 'CRD-001',
    supplier_id: 'CRD-001',
    creditor_name: 'บริษัท ดาวสว่าง จำกัด',
    creditorName: 'บริษัท ดาวสว่าง จำกัด',
    creditorType: 'legal-entity',
    address: 'เขตวัฒนา กรุงเทพมหานคร 10110',
    phone: '02-111-2222',
    email: 'info@supplierthai.com',
    creditDays: 30,
    discount: 2.0,
    accountCode: 'ACCT-SUP-001',
    debtorAccountCode: 'DEBT-SUP-001',
    taxId: '1112223334445',
    organizationType: 'head-office',
    defaultPaymentMethod: 'credit',
    type: 'Main',
    is_active: true,
  },
  {
    id: 2,
    creditor_id: 'CRD-002',
    creditor_code: 'CRD-002',
    supplier_id: 'CRD-002',
    creditor_name: 'สมชาย ใจดี',
    creditorName: 'สมชาย ใจดี',
    creditorType: 'individual',
    address: '222 หมู่ 1 ตำบลหนองปรือ อำเภอเมือง จังหวัดนนทบุรี 11000',
    phone: '089-123-4567',
    email: 'somchai@example.com',
    creditDays: 15,
    discount: 1.5,
    accountCode: 'ACCT-IND-002',
    debtorAccountCode: 'DEBT-IND-002',
    taxId: '1234567890123',
    organizationType: 'branch',
    branch: 'สาขาปทุมธานี',
    defaultPaymentMethod: 'cash',
    type: 'Supplier',
    is_active: true,
  },
];

export const INITIAL_CREDITOR_FORM = {
  creditorType: 'individual',
  creditorName: '',
  address: '',
  phone: '',
  email: '',
  creditDays: '',
  discount: '',
  accountCode: '',
  debtorAccountCode: '',
  taxId: '',
  organizationType: 'head-office',
  defaultPaymentMethod: 'cash',
};

export const MOCK_FINANCE_COMPANIES = [
  { id: 1, finance_id: 'FIN-001', finance_name: 'กรุงศรี ออโต้', is_active: true },
  { id: 2, finance_id: 'FIN-002', finance_name: 'ไทยพาณิชย์ ลีสซิ่ง', is_active: true },
  { id: 3, finance_id: 'FIN-003', finance_name: 'ธนชาต', is_active: true },
];

export const MOCK_INSURANCE_COMPANIES = [
  { id: 1, insurance_id: 'INS-001', insurance_name: 'วิริยะประกันภัย', is_active: true },
  { id: 2, insurance_id: 'INS-002', insurance_name: 'โตเกียวมารีน', is_active: true },
  { id: 3, insurance_id: 'INS-003', insurance_name: 'กรุงเทพประกันภัย', is_active: true },
];

export const MOCK_VENDORS = [
  { 
    id: 1, 
    vendor_id: 1, 
    vendor_name: 'บริษัท ขายดี จำกัด', 
    address: '99/1 ถนนลาดพร้าว แขวงจอมพล เขตจตุจักร กรุงเทพฯ 10900',
    phone_no: '02-123-4567',
    tax_id: '1234567890123',
    vendor_type: 'goods',
    default_payment_method: 'cash',
    is_active: true 
  },
  { 
    id: 2, 
    vendor_id: 2, 
    vendor_name: 'หจก. บริการเยี่ยม', 
    address: '55 หมู่ 4 ตำบลท่าทราย อำเภอเมือง จังหวัดนนทบุรี 11000',
    phone_no: '081-999-8888',
    tax_id: '9876543210987',
    vendor_type: 'service',
    default_payment_method: 'transfer',
    is_active: true 
  },
];

export const MOCK_CUSTOMER_GROUPS = [
  { id: 1, groupCode: 'G001', groupName: 'ลูกค้ารายย่อย',    discount: 0    },
  { id: 2, groupCode: 'G002', groupName: 'ลูกค้ารายใหญ่',    discount: 5.0  },
  { id: 3, groupCode: 'G003', groupName: 'ลูกค้าระดับ VIP',  discount: 10.0 },
  { id: 4, groupCode: 'G004', groupName: 'ลูกค้าโครงการ',    discount: 8.0  },
  { id: 5, groupCode: 'G005', groupName: 'ลูกค้าราคาบริษัท', discount: 7.5  },
];

export const INITIAL_CUSTOMER_GROUP_FORM = {
  groupCode: '',
  groupName: '',
  discount: 0,
};

export const MOCK_CUSTOMER_GRADES = [
  { id: 1, grade: 'A', details: 'ลูกค้าระดับดีเยี่ยม', shouldGrantCredit: true,  remarks: 'ให้เครดิตสูงสุด' },
  { id: 2, grade: 'B', details: 'ลูกค้าระดับดี',        shouldGrantCredit: true,  remarks: 'ให้เครดิตปานกลาง' },
  { id: 3, grade: 'C', details: 'ลูกค้าระดับปกติ',      shouldGrantCredit: true,  remarks: 'ให้เครดิตต่ำ' },
  { id: 4, grade: 'D', details: 'ลูกค้ามีความเสี่ยง',   shouldGrantCredit: false, remarks: 'ไม่ให้เครดิต' },
  { id: 5, grade: 'F', details: 'ลูกค้าแย่มาก',         shouldGrantCredit: false, remarks: 'ติดบัญชีดำ' },
];

export const INITIAL_CUSTOMER_GRADE_FORM = {
  grade: '',
  details: '',
  shouldGrantCredit: true,
  remarks: '',
};

export const MOCK_FINANCE_COMPANIES_DETAIL = [
  {
    id: 1,
    financeCode: "FIN001",
    financeName: "บริษัท ไฟแนนซ์ กรุงเทพ จำกัด",
    address1: "789 ถนนสาทรแขวงสามเสนใน",
    address2: "กรุงเทพมหานคร 10500",
    phone: "02-555-1234",
    taxId: "4567890123456",
    organizationType: "head-office",
    insuranceCommission: 5.0,
    compulsoryInsuranceCommission: 3.0,
    salesStaffCommission: 2.0,
    compulsoryInsuranceSalesStaffCommission: 1.5,
  },
  {
    id: 2,
    financeCode: "FIN002",
    financeName: "บริษัท ไฟแนนซ์ กรุงเทพ จำกัด",
    address1: "321 ถนนสาทรแขวงสามเสนใน",
    address2: "อำเภอเมือง จังหวัดชลบุรี 20000",
    phone: "03-877-6543",
    taxId: "6543210987654",
    organizationType: "branch",
    branch: "สาขาใต้",
    insuranceCommission: 4.0,
    compulsoryInsuranceCommission: 2.5,
    salesStaffCommission: 2.0,
    compulsoryInsuranceSalesStaffCommission: 1.5,
  },
];

export const INITIAL_FINANCE_COMPANY_FORM = {
  financeCode: "",
  financeName: "",
  address1: "",
  address2: "",
  phone: "",
  financeCommission: 0,
  debtorAccountCode: "",
  taxId: "",
  organizationType: "head-office",
  branch: "",
  commissionCalculationMethod: "installment-years",
  fixYears: undefined,
};

export const MOCK_INSURANCE_COMPANIES_DETAIL = [
  {
    id: 1,
    companyCode: 'INS001',
    companyName: 'วิริยะประกันภัย',
    address1: '123 ถนนรัชดาภิเษก',
    address2: 'แขวงดินแดง เขตดินแดง กทม. 10400',
    phone: '02-123-4567',
    taxId: '1234567890123',
    organizationType: 'head-office',
    insuranceCommission: 5.0,
    compulsoryInsuranceCommission: 3.0,
    salesStaffCommission: 2.0,
    compulsoryInsuranceSalesStaffCommission: 1.5,
    is_active: true,
  },
];

export const INITIAL_INSURANCE_COMPANY_FORM = {
  companyCode: '',
  companyName: '',
  address1: '',
  address2: '',
  phone: '',
  taxId: '',
  organizationType: 'head-office',
  insuranceCommission: 5.0,
  compulsoryInsuranceCommission: 3.0,
  salesStaffCommission: 2.0,
  compulsoryInsuranceSalesStaffCommission: 1.5,
  is_active: true,
};

export const MOCK_CUSTOMERS = [
  { id: 'CUST-001', name: 'สมชาย ใจดี', phone: '081-111-2222', address: 'กรุงเทพฯ' },
  { id: 'CUST-002', name: 'สมหญิง รักดี', phone: '082-222-3333', address: 'เชียงใหม่' },
  { id: 'CUST-003', name: 'วิชัย ชนะภัย', phone: '083-333-4444', address: 'ขอนแก่น' },
];
