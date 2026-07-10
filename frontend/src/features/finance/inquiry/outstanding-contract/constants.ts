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

export const MOCK_CUSTOMER_LOOKUP = [
  { code: '11ARS0000765', name: 'นายคำพอ อุดมไร่', title: 'นาย', first_name: 'คำพอ', last_name: 'อุดมไร่' },
  { code: '11ARS0000123', name: 'นางสาวสมใจ ใจดี', title: 'นางสาว', first_name: 'สมใจ', last_name: 'ใจดี' },
];

export const MOCK_CONTRACT_LOOKUP = [
  { contract_no: '1101-220156', customer_id: '11ARS0000765', chassis_no: 'MH1JM4110MK123456', license_plate: '1กข 1234' },
  { contract_no: '1102-230045', customer_id: '11ARS0000123', chassis_no: 'MH1JM4110MK654321', license_plate: '2ขค 5678' },
];
