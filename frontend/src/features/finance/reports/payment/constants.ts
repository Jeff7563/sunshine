import type {
  PaymentDateCriteria,
  PaymentReportFormat,
  PaymentReportPrinter,
  PaymentReportSortBy,
  PaymentSystemSummary,
  PaymentTypeFilter,
} from './types';

export const PAYMENT_REPORT_FORMAT_OPTIONS: { val: PaymentReportFormat; label: string }[] = [
  { val: 'one_line', label: 'แสดงรายการหนึ่งบรรทัด' },
  { val: 'all_items', label: 'แสดงรายการทั้งหมด' },
  { val: 'summary_by_payment', label: 'สรุปตามการรับชำระ' },
];

export const PAYMENT_DATE_CRITERIA_OPTIONS: { val: PaymentDateCriteria; label: string }[] = [
  { val: 'receipt_date', label: 'ตามวันที่ใบรับ (TmBilDt)' },
  { val: 'actual_pay_date', label: 'ตามวันที่รับจริง (PayDt)' },
];

export const PAYMENT_REPORT_PRINTER_OPTIONS: { val: PaymentReportPrinter; label: string }[] = [
  { val: 'dot_matrix', label: 'Dot Matrix' },
  { val: 'laser', label: 'Laser Print' },
];

export const PAYMENT_REPORT_SORT_OPTIONS: { val: PaymentReportSortBy; label: string }[] = [
  { val: 'temp_receipt', label: 'ใบรับเงินชั่วคราว' },
  { val: 'receipt_date', label: 'วันที่ใบรับ' },
  { val: 'deposit_date', label: 'วันที่นำฝาก' },
  { val: 'contract_no', label: 'เลขที่สัญญา' },
  { val: 'receipt', label: 'ใบเสร็จรับเงิน' },
  { val: 'check_date', label: 'วันที่เช็ค' },
  { val: 'receiving_branch', label: 'สาขาที่รับ' },
];

export const PAYMENT_SYSTEM_SUMMARY_OPTIONS: { val: PaymentSystemSummary; label: string }[] = [
  { val: 'finance_001_009', label: 'รับที่การเงิน (Payfor 001-009)' },
  { val: 'parts_ic', label: 'รับที่ระบบอะไหล่ (IC)' },
  { val: 'service_sv', label: 'รับที่ระบบศูนย์บริการ (SV)' },
  { val: 'other_ar', label: 'รับที่ระบบลูกหนี้อื่น (AR)' },
  { val: 'finance_gt009', label: 'รับที่การเงิน (Payfor >009 ..)' },
  { val: 'ic_sv_ar', label: 'IC+SV+AR(051,052,053,054,062,063)' },
  { val: 'all', label: 'ทั้งหมด' },
];

export const PAYMENT_TYPE_FILTER_OPTIONS: { val: PaymentTypeFilter; label: string }[] = [
  { val: 'cash', label: 'สด' },
  { val: 'credit', label: 'เครดิต' },
  { val: 'all', label: 'ทั้งหมด' },
];

export const MOCK_PAYMENT_REPORT_ROWS = [
  {
    id: 1,
    branch: '12 เต่างอย',
    receiptNo: 'TMP-20260711-001',
    receiptDate: '2026-07-11',
    payDate: '2026-07-11',
    contractNo: 'HP-2400123',
    customerName: 'นายสมชาย ใจดี',
    paidBy: 'เงินสด',
    paidFor: 'ค่างวด',
    amount: 3500,
    paymentType: 'สด',
    recordedBy: 'user01',
  },
  {
    id: 2,
    branch: '12 เต่างอย',
    receiptNo: 'TMP-20260711-002',
    receiptDate: '2026-07-11',
    payDate: '2026-07-11',
    contractNo: 'HP-2400456',
    customerName: 'นางวิไล การเงิน',
    paidBy: 'โอนเงิน',
    paidFor: 'ค่างวด',
    amount: 4200,
    paymentType: 'เครดิต',
    recordedBy: 'user02',
  },
];
