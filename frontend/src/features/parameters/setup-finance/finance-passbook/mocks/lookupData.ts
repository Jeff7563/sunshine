import type { BankLookup, ChartOfAccount } from '../types';

export const BANK_LOOKUP_DATA: BankLookup[] = [
  { bank_code: 'KBANK', bank_name: 'ธนาคารกสิกรไทย', bank_description: 'Kasikornbank' },
  { bank_code: 'SCB', bank_name: 'ธนาคารไทยพาณิชย์', bank_description: 'Siam Commercial Bank' },
  { bank_code: 'BBL', bank_name: 'ธนาคารกรุงเทพ', bank_description: 'Bangkok Bank' },
  { bank_code: 'KTB', bank_name: 'ธนาคารกรุงไทย', bank_description: 'Krungthai Bank' },
  { bank_code: 'BAY', bank_name: 'ธนาคารกรุงศรีอยุธยา', bank_description: 'Bank of Ayudhya' },
  { bank_code: 'CIMB', bank_name: 'ธนาคารซีไอเอ็มบีไทย', bank_description: 'CIMB Thai Bank' },
  { bank_code: 'UOB', bank_name: 'ธนาคารยูโอบี', bank_description: 'United Overseas Bank' },
  { bank_code: 'TMB', bank_name: 'ธนาคารทีทีบี', bank_description: 'TMBThanachart Bank' },
];

export const CHART_OF_ACCOUNTS_DATA: ChartOfAccount[] = [
  { account_code: '1001', account_name: 'เงินสด', account_type: 'Inbound', account_group: 'สินทรัพย์หมุนเวียน' },
  { account_code: '1002', account_name: 'เงินฝากธนาคารกรุงไทย', account_type: 'Inbound', account_group: 'สินทรัพย์หมุนเวียน' },
  { account_code: '1003', account_name: 'เงินฝากธนาคารกสิกรไทย', account_type: 'Inbound', account_group: 'สินทรัพย์หมุนเวียน' },
  { account_code: '1004', account_name: 'เงินฝากธนาคารไทยพาณิชย์', account_type: 'Inbound', account_group: 'สินทรัพย์หมุนเวียน' },
  { account_code: '1005', account_name: 'เงินฝากธนาคารกรุงเทพ', account_type: 'Inbound', account_group: 'สินทรัพย์หมุนเวียน' },
  { account_code: '1006', account_name: 'เงินฝากธนาคารกรุงศรีอยุธยา', account_type: 'Inbound', account_group: 'สินทรัพย์หมุนเวียน' },
  { account_code: '2001', account_name: 'ยอดขายสด', account_type: 'Outbound', account_group: 'รายได้' },
  { account_code: '2002', account_name: 'ยอดขายเครดิต', account_type: 'Outbound', account_group: 'รายได้' },
  { account_code: '2003', account_name: 'ยอดโอนเงิน', account_type: 'Outbound', account_group: 'รายได้' },
  { account_code: '3001', account_name: 'เจ้าหนี้ลูกค้า - เครดิต', account_type: 'Outbound', account_group: 'หนี้สิน' },
  { account_code: '4001', account_name: 'บัญชีเงินโอนรับ', account_type: 'Inbound', account_group: 'สินทรัพย์หมุนเวียน' },
  { account_code: '5001', account_name: 'บัญชีเงินโอนจ่าย', account_type: 'Outbound', account_group: 'สินทรัพย์หมุนเวียน' },
  { account_code: '6001', account_name: 'ค่าธรรมเนียมบัตรเครดิต', account_type: 'Outbound', account_group: 'ค่าใช้จ่าย' },
  { account_code: '7001', account_name: 'ค่าธรรมเนียมโอนเงิน', account_type: 'Outbound', account_group: 'ค่าใช้จ่าย' },
  { account_code: '8001', account_name: 'บัญชีรับเงินมัดจำ', account_type: 'Inbound', account_group: 'สินทรัพย์หมุนเวียน' },
  { account_code: '8002', account_name: 'บัญชีจ่ายเงินคืนมัดจำ', account_type: 'Outbound', account_group: 'สินทรัพย์หมุนเวียน' },
  { account_code: '9001', account_name: 'เงินรับไม่ระบุรายการ (Suspense)', account_type: 'Inbound', account_group: 'สินทรัพย์หมุนเวียน' },
];
