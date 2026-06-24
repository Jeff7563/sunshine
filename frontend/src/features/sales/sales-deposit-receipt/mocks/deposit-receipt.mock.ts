export interface DepositPart {
  id: string;
  part_code: string;
  part_name: string;
  quantity: number;
  unit_price: number;
  total_price: number;
}

export interface DepositTypeMapping {
  deposit_type_code: string;
  deposit_name: string;
  payment_code: string;
  payment_name: string;
}

export interface DepositReceipt {
  id: string;
  branch_code: string;
  deposit_date: string;
  deposit_doc_no: string; // ดึงเลขที่ใบรับมัดจำมารับเงิน
  sales_type: string;
  contract_no: string;
  customer_code: string;
  customer_name: string;
  
  deposit_category: 'spare_parts' | 'repair' | 'license_plate' | 'daily'; // อะไหล่, ค่าซ่อม, จองเลขทะเบียน, รายวัน
  
  tax_system: 'vat' | 'no_vat'; // มี VAT / ไม่มี VAT
  tax_rate: number; // 7%
  amount_before_tax: number;
  vat_amount: number;
  total_amount: number;
  
  tax_invoice_no: string;
  tax_invoice_date: string;
  
  ref_receipt_no: string;
  receipt_date: string;
  remarks: string;
  
  parts: DepositPart[];
  branch_name?: string;
  salesperson_name?: string;
  deposit_type?: string;
  ref_doc_no?: string;
  payment_method?: string;
}

export const MOCK_DEPOSIT_MAPPINGS: DepositTypeMapping[] = [
  {
    deposit_type_code: 'DP01',
    deposit_name: 'มัดจำอะไหล่',
    payment_code: 'PAY001',
    payment_name: 'รับชำระเงินมัดจำอะไหล่หน้าศูนย์'
  },
  {
    deposit_type_code: 'DP02',
    deposit_name: 'มัดจำค่าซ่อม',
    payment_code: 'PAY002',
    payment_name: 'รับชำระเงินมัดจำค่าซ่อม'
  },
  {
    deposit_type_code: 'DP03',
    deposit_name: 'มัดจำจองเลขทะเบียน',
    payment_code: 'PAY003',
    payment_name: 'รับชำระเงินมัดจำจองเลขทะเบียน'
  },
  {
    deposit_type_code: 'DP04',
    deposit_name: 'มัดจำรายวัน',
    payment_code: 'PAY004',
    payment_name: 'รับชำระเงินมัดจำรายวัน'
  }
];

export const MOCK_DEPOSIT_RECEIPT: DepositReceipt = {
  id: 'REC-202606-001',
  branch_code: 'BKK-001',
  deposit_date: '2026-06-05',
  deposit_doc_no: 'DEP-202606-105',
  sales_type: 'เงินสด',
  contract_no: '',
  customer_code: 'CUST-8890',
  customer_name: 'นาย สมชาย รักดี',
  
  deposit_category: 'spare_parts',
  
  tax_system: 'vat',
  tax_rate: 7,
  amount_before_tax: 2000,
  vat_amount: 140,
  total_amount: 2140,
  
  tax_invoice_no: 'TAX-202606-880',
  tax_invoice_date: '2026-06-05',
  
  ref_receipt_no: '',
  receipt_date: '2026-06-05',
  remarks: 'ลูกค้ามัดจำค่าอะไหล่สำหรับซ่อมรถรอบหน้า',
  
  parts: [
    {
      id: 'p1',
      part_code: 'PT-901',
      part_name: 'ไส้กรองน้ำมันเครื่อง V2',
      quantity: 1,
      unit_price: 500,
      total_price: 500
    },
    {
      id: 'p2',
      part_code: 'PT-882',
      part_name: 'น้ำมันเครื่องเกรดพรีเมียม 1L',
      quantity: 3,
      unit_price: 500,
      total_price: 1500
    }
  ]
};

export const MOCK_CUSTOMERS = [
  { customer_code: 'CUST-8890', customer_name: 'นาย สมชาย รักดี', phone: '081-123-4567' },
  { customer_code: 'CUST-8891', customer_name: 'นางสาว สมหญิง รักสวย', phone: '082-234-5678' },
  { customer_code: 'CUST-8892', customer_name: 'นาย สมศักดิ์ ใจกล้า', phone: '083-345-6789' },
  { customer_code: 'CUST-8893', customer_name: 'บริษัท เอบีซี จำกัด', phone: '02-123-4567' },
];

export const MOCK_PARTS = [
  { part_code: 'PT-901', part_name: 'ไส้กรองน้ำมันเครื่อง V2', unit_price: 500 },
  { part_code: 'PT-882', part_name: 'น้ำมันเครื่องเกรดพรีเมียม 1L', unit_price: 500 },
  { part_code: 'PT-105', part_name: 'ผ้าเบรคหน้า ชุดละ', unit_price: 1200 },
  { part_code: 'PT-204', part_name: 'หัวเทียน', unit_price: 150 },
  { part_code: 'PT-301', part_name: 'แบตเตอรี่ 12V', unit_price: 2500 },
];

export const MOCK_BRANCHES = [
  { branch_code: 'BKK-001', branch_name: 'สาขากรุงเทพฯ (สำนักงานใหญ่)' },
  { branch_code: 'BKK-002', branch_name: 'สาขาบางนา' },
  { branch_code: 'CNX-001', branch_name: 'สาขาเชียงใหม่' },
  { branch_code: 'PKT-001', branch_name: 'สาขาภูเก็ต' },
];
