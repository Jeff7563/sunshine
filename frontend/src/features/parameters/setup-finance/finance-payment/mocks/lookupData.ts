import type { ChartOfAccount, PaymentItemCodeLookup } from '../types';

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
  { account_code: '7001', account_name: 'ค่าธรรมเนียมโอนเงิน', account_type: 'Outbound', account_group: 'ค่าใช้จ่าย' },
  { account_code: '8001', account_name: 'บัญชีรับเงินมัดจำ', account_type: 'Inbound', account_group: 'สินทรัพย์หมุนเวียน' },
  { account_code: '8002', account_name: 'บัญชีจ่ายเงินคืนมัดจำ', account_type: 'Outbound', account_group: 'สินทรัพย์หมุนเวียน' },
  { account_code: '9001', account_name: 'เงินรับไม่ระบุรายการ (Suspense)', account_type: 'Inbound', account_group: 'สินทรัพย์หมุนเวียน' },
];

export const PAYMENT_ITEM_CODE_LOOKUP_DATA: PaymentItemCodeLookup[] = [
  { code: 'TRF001', name: 'ค่าธรรมเนียมโอน', description: 'ค่าธรรมเนียมการโอนเงินผ่านธนาคาร' },
  { code: 'INS001', name: 'ค่าธรรมเนียมติดตั้ง', description: 'ค่าใช้จ่ายในการติดตั้งอุปกรณ์' },
  { code: 'DOC001', name: 'ค่าเอกสาร', description: 'ค่าใช้จ่ายด้านเอกสารและงานบริการ' },
  { code: 'REG001', name: 'ค่าธรรมเนียมจดทะเบียน', description: 'ค่าธรรมเนียมการจดทะเบียนยานพาหนะ' },
  { code: 'INSU001', name: 'ค่าประกันภัย', description: 'ค่าประกันภัยรถยนต์' },
  { code: 'SER001', name: 'ค่าบริการอื่นๆ', description: 'ค่าบริการเพิ่มเติมที่ไม่ระบุประเภท' },
];
