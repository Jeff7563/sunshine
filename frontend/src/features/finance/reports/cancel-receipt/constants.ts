import type {
  CancelChequeReceiptRow,
  CancelChequeReceiptStatus,
  CancelTempReceiptDateCriteria,
  CancelTempReceiptPrinter,
  CancelTempReceiptRow,
  CancelTempReceiptSortBy,
  CancelTempReceiptSystemSummary,
} from './types';

export const CANCEL_TEMP_PRINTER_OPTIONS: { val: CancelTempReceiptPrinter; label: string }[] = [
  { val: 'dot_matrix', label: 'Dot Matrix' },
  { val: 'laser', label: 'Laser Print' },
];

export const CANCEL_TEMP_SORT_OPTIONS: { val: CancelTempReceiptSortBy; label: string }[] = [
  { val: 'branch_code', label: 'รหัสสาขา' },
  { val: 'cheque_no', label: 'เลขที่เช็ค' },
  { val: 'record_date', label: 'วันที่บันทึก' },
  { val: 'payment_date', label: 'วันที่รับชำระ' },
];

export const CANCEL_TEMP_DATE_CRITERIA_OPTIONS: {
  val: CancelTempReceiptDateCriteria;
  label: string;
}[] = [
  { val: 'cancel_date', label: 'วันยกเลิก' },
  { val: 'temp_receipt_date', label: 'วันที่ใบรับชั่วคราว' },
];

export const CANCEL_TEMP_SYSTEM_SUMMARY_OPTIONS: {
  val: CancelTempReceiptSystemSummary;
  label: string;
}[] = [
  { val: 'finance_001_009', label: 'รับที่การเงิน (Payfor 001-009)' },
  { val: 'parts_ic', label: 'รับที่ระบบอะไหล่ (IC)' },
  { val: 'service_sv', label: 'รับที่ระบบศูนย์บริการ (SV)' },
  { val: 'other_ar', label: 'รับที่ระบบลูกหนี้อื่น (AR)' },
  { val: 'finance_gt009', label: 'รับที่การเงิน (Payfor >009 ..)' },
  { val: 'ic_sv_ar', label: 'IC+SV+AR(051,052,053,054,062,063)' },
  { val: 'all', label: 'ทั้งหมด' },
];

export const MOCK_PAID_FOR_LOOKUP = [
  { code: '001', name: 'ค่างวด' },
  { code: '002', name: 'เงินดาวน์' },
  { code: '010', name: 'ค่าธรรมเนียม' },
];

export const MOCK_CANCEL_TEMP_RECEIPT_ROWS: CancelTempReceiptRow[] = [
  {
    id: 1,
    branchCode: '12',
    branchName: 'เต่างอย',
    tempReceiptNo: 'TMP-20260713-001',
    cancelDate: '2026-07-13',
    tempReceiptDate: '2026-07-12',
    recordDate: '2026-07-12',
    paymentDate: '2026-07-12',
    chequeNo: '-',
    paidFor: 'ค่างวด',
    userId: 'user01',
    amount: 3500,
  },
  {
    id: 2,
    branchCode: '12',
    branchName: 'เต่างอย',
    tempReceiptNo: 'TMP-20260713-002',
    cancelDate: '2026-07-13',
    tempReceiptDate: '2026-07-11',
    recordDate: '2026-07-11',
    paymentDate: '2026-07-11',
    chequeNo: 'CHQ-7788',
    paidFor: 'เงินดาวน์',
    userId: 'user02',
    amount: 10000,
  },
  {
    id: 3,
    branchCode: '11',
    branchName: 'สำนักงานใหญ่',
    tempReceiptNo: 'TMP-20260710-003',
    cancelDate: '2026-07-10',
    tempReceiptDate: '2026-07-09',
    recordDate: '2026-07-09',
    paymentDate: '2026-07-09',
    chequeNo: '-',
    paidFor: 'ค่างวด',
    userId: 'user01',
    amount: 4200,
  },
];

export const CANCEL_CHEQUE_STATUS_OPTIONS: {
  val: CancelChequeReceiptStatus;
  label: string;
}[] = [
  { val: 'not_cancelled', label: 'ยังไม่ยกเลิกใบรับ' },
  { val: 'cancelled', label: 'ยกเลิกใบรับแล้ว' },
];

export const MOCK_CANCEL_CHEQUE_RECEIPT_ROWS: CancelChequeReceiptRow[] = [
  {
    id: 1,
    branchCode: '12',
    branchName: 'เต่างอย',
    receiptNo: 'RCP-20260713-001',
    receiptDate: '2026-07-13',
    recordDate: '2026-07-13',
    paymentDate: '2026-07-13',
    chequeNo: 'CHQ-1001',
    userId: 'user01',
    receiptStatus: 'not_cancelled',
    receiptStatusLabel: 'ยังไม่ยกเลิกใบรับ',
    amount: 5500,
  },
  {
    id: 2,
    branchCode: '12',
    branchName: 'เต่างอย',
    receiptNo: 'RCP-20260713-002',
    receiptDate: '2026-07-13',
    recordDate: '2026-07-12',
    paymentDate: '2026-07-12',
    chequeNo: 'CHQ-1002',
    userId: 'user02',
    receiptStatus: 'cancelled',
    receiptStatusLabel: 'ยกเลิกใบรับแล้ว',
    amount: 8000,
  },
  {
    id: 3,
    branchCode: '11',
    branchName: 'สำนักงานใหญ่',
    receiptNo: 'RCP-20260710-003',
    receiptDate: '2026-07-10',
    recordDate: '2026-07-10',
    paymentDate: '2026-07-10',
    chequeNo: 'CHQ-0999',
    userId: 'user01',
    receiptStatus: 'not_cancelled',
    receiptStatusLabel: 'ยังไม่ยกเลิกใบรับ',
    amount: 3200,
  },
];
