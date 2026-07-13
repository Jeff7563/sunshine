import type { OutstandingContractTabId } from './types';

export const OUTSTANDING_CONTRACT_TABS: { id: OutstandingContractTabId; label: string }[] = [
  { id: 'outstanding', label: 'ยอดค้างชำระ' },
  { id: 'product', label: 'รายละเอียดสินค้า' },
  { id: 'contract', label: 'รายละเอียดสัญญา' },
  { id: 'payments', label: 'รายการรับชำระเงิน' },
  { id: 'buyer', label: 'รายละเอียดผู้ซื้อ' },
  { id: 'guarantor', label: 'รายละเอียดผู้ค้ำ' },
  { id: 'status-change', label: 'เปลี่ยนสถานะสัญญา' },
  { id: 'other-debtor', label: 'ลูกหนี้อื่น' },
  { id: 'collection', label: 'การติดตามหนี้' },
  { id: 'legal', label: 'กฎหมาย' },
  { id: 'suspension', label: 'ตารางรายการพักชำระหนี้' },
];

export const IMPLEMENTED_TABS = new Set<OutstandingContractTabId>([
  'outstanding',
  'product',
  'contract',
  'payments',
  'buyer',
  'guarantor',
  'status-change',
  'other-debtor',
  'collection',
  'legal',
  'suspension',
]);

export const formatMoney = (value: number): string =>
  value.toLocaleString('th-TH', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export interface CustomerLookupRow {
  code: string;
  name: string;
}

export interface ContractLookupRow {
  contract_no: string;
  customer_id: string;
  chassis_no: string;
  license_plate: string;
}

// ยังไม่ได้เชื่อมต่อ backend — เว้นว่างไว้ ดีกว่าโชว์ข้อมูลปลอมให้เข้าใจผิดว่าเป็นของจริง
export const MOCK_CUSTOMER_LOOKUP: CustomerLookupRow[] = [];

// ยังไม่ได้เชื่อมต่อ backend — เว้นว่างไว้ ดีกว่าโชว์ข้อมูลปลอมให้เข้าใจผิดว่าเป็นของจริง
export const MOCK_CONTRACT_LOOKUP: ContractLookupRow[] = [];
