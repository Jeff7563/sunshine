import type { ChartOfAccount, PaymentCodeLookup } from '../types';

export const CHART_OF_ACCOUNTS_DATA: ChartOfAccount[] = [
  { account_code: '1001', account_name: 'เงินสด', account_type: 'Inbound', account_group: 'สินทรัพย์หมุนเวียน' },
  { account_code: '1002', account_name: 'เงินฝากธนาคารกรุงไทย', account_type: 'Inbound', account_group: 'สินทรัพย์หมุนเวียน' },
  { account_code: '1003', account_name: 'เงินฝากธนาคารกสิกรไทย', account_type: 'Inbound', account_group: 'สินทรัพย์หมุนเวียน' },
  { account_code: '1004', account_name: 'เงินฝากธนาคารไทยพาณิชย์', account_type: 'Inbound', account_group: 'สินทรัพย์หมุนเวียน' },
  { account_code: '2001', account_name: 'ยอดขายสด', account_type: 'Outbound', account_group: 'รายได้' },
  { account_code: '2002', account_name: 'ยอดขายเครดิต', account_type: 'Outbound', account_group: 'รายได้' },
  { account_code: '2003', account_name: 'ยอดโอนเงิน', account_type: 'Outbound', account_group: 'รายได้' },
  { account_code: '3001', account_name: 'เจ้าหนี้ลูกค้า - เครดิต', account_type: 'Outbound', account_group: 'หนี้สิน' },
  { account_code: '4001', account_name: 'บัญชีเงินโอนรับ', account_type: 'Inbound', account_group: 'สินทรัพย์หมุนเวียน' },
  { account_code: '5001', account_name: 'บัญชีเงินโอนจ่าย', account_type: 'Outbound', account_group: 'สินทรัพย์หมุนเวียน' },
  { account_code: '6001', account_name: 'ค่าธรรมเนียมบัตรเครดิต', account_type: 'Outbound', account_group: 'ค่าใช้จ่าย' },
];

export const PAYMENT_CODE_LOOKUP_DATA: PaymentCodeLookup[] = [
  { code: 'CASH', name: 'เงินสด', description: 'การชำระเงินด้วยเงินสด' },
  { code: 'CRD', name: 'บัตรเครดิต', description: 'การชำระเงินด้วยบัตรเครดิต' },
  { code: 'TRF', name: 'โอนเงิน', description: 'การโอนเงินผ่านธนาคาร' },
  { code: 'CHEQ', name: 'เช็ค', description: 'การชำระเงินด้วยเช็ค' },
  { code: 'QR', name: 'QR Code', description: 'การชำระเงินผ่าน QR Code' },
];
