// Mock contract data for Premiums Withdrawal
// Maps contract numbers to the freebies (gift items) associated with the purchase.

export interface ContractMock {
  contractNo: string;
  freebies: { code: string; name: string; qty: number }[];
}

export const MOCK_CONTRACTS: ContractMock[] = [
  {
    contractNo: 'CN-2604-1001',
    freebies: [
      { code: 'GF-0001', name: 'หมวกกันน็อกเต็มใบ', qty: 1 },
      { code: 'GF-0002', name: 'เสื้อกันฝน', qty: 1 },
    ],
  },
  {
    contractNo: 'CN-2604-1002',
    freebies: [{ code: 'GF-0002', name: 'เสื้อกันฝน', qty: 1 }],
  },
  // Additional contracts can be added here
];

export const MOCK_SALE_TYPES = [
    { code: '01', name: 'ขายสด' },
    { code: '02', name: 'ขายผ่อน' },
];

export const MOCK_BRANCHES = [
    { code: '01', name: 'สำนักงานใหญ่' },
    { code: '02', name: 'สาขารัชดาภิเษก' },
    { code: '03', name: 'สาขาบางนา' },
];

export const MOCK_EMPLOYEES = [
    { code: 'SP137', name: 'สมพร ใจดี' },
    { code: 'SP044', name: 'วิไลวรรณ ขยัน' },
];

export const MOCK_CUSTOMERS = [
    { code: '01ARS0010716', name: 'นางสาว ดวงดาว ดาวค้างฟ้า', phone: '081-123-4567' },
    { code: '02CUS0020822', name: 'นาย สมชาย สายสมร', phone: '089-987-6543' },
];

export const MOCK_VEHICLES = [
    { tankNo: 'MLH-2024-001', model: 'Honda Wave 110i' },
    { tankNo: 'MLH-2024-002', model: 'Yamaha Finn' },
];

export const MOCK_CAMPAIGNS = [
    { code: 'CAMP-FREE-HELMET', name: 'แถมหมวกกันน็อค' },
    { code: 'CAMP-SUMMER', name: 'โปรโมชั่นซัมเมอร์ 2024' },
];

export const MOCK_LOCATIONS = [
    { location: 'คลังสินค้ารัชดา (WH1)' },
    { location: 'ส่งที่บ้านลูกค้า' },
];
