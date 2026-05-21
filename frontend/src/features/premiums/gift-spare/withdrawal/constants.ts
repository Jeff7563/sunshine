export interface ContractMock {
  contractNo: string;
  freebies: { code: string; name: string; qty: number }[];
}

export const CONTRACTS_UI_ONLY: ContractMock[] = [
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
];

export const INQUIRY_RECORDS_UI_ONLY = [
    { id: 1, docNo: '01PK-260400265', date: '2024-04-22', customer: 'นางสาว ดวงดาว ดาวค้างฟ้า', total: 1845, status: 'เบิกแล้ว' },
    { id: 2, docNo: '01PK-260400264', date: '2024-04-21', customer: 'นาย ดาวอังคาร อยู่ดาวนาแม็ก', total: 1250, status: 'เบิกแล้ว' },
];

export const INITIAL_WITHDRAWAL_RECORDS = [
    { id: 1, docNo: '01PK-260400265', date: '22/04/2026', customer: 'นางสาว ดวงดาว ดาวค้างฟ้า', total: 1845.00, status: 'เบิกแล้ว' },
    { id: 2, docNo: '01PK-260400264', date: '21/04/2026', customer: 'นาย ดาวอังคาร อยู่ดาวนาแม็ก', total: 1250.00, status: 'เบิกแล้ว' },
];

export const INITIAL_WITHDRAWAL_ITEMS = [
    { code: '16700-KWW-641', orderQty: 1, receiveQty: 1, net: 1, bo: 'N', free: 'N', unitPrice: 2000, disc1: 10, disc2: 0, disc3: 0, total: 1800, name: 'ชุดปั๊มน้ำมันเชื้อเพลิง110รุ่นกลาง' },
    { code: '17572-KWB-600', orderQty: 1, receiveQty: 1, net: 1, bo: 'N', free: 'N', unitPrice: 50, disc1: 10, disc2: 0, disc3: 0, total: 45, name: 'โอริงปั๊มน้ำมัน' },
];

export const INITIAL_FORM_STATE = {
    saleType: 'retail', // retail | wholesale
    saleTypeCode: '02',
    docNo: '01PK-260400265',
    date: '2026-04-22',
    branch: '01',
    salePerson: 'SP137',
    customerCode: '01ARS0010716',
    customerName: 'นางสาว ดวงดาว ดาวค้างฟ้า',
    campaignCode: '',
    tankNo: '',
    fromHistory: false,
    discountRule: 'A',
    shippingLocation: '',
    vatType: 'exclude', // include | exclude
    discountItemBaht: false,
    remark: '',
    invoiceRef: '01CS-260400243',
    vatRate: 0.00,
    discountRate: 0.00,
    saleLevel: '2',
    autoInvoice: false,
    contractNo: ''
};
