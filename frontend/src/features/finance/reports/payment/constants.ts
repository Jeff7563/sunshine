import type {
  PaymentAfterCurrentDateRow,
  PaymentAfterCurrentDateType,
  PaymentAfterCurrentSortBy,
  PaymentBillCategory,
  PaymentBillCategoryFlags,
  PaymentBillDateCriteria,
  PaymentByBillReceiptDateRow,
  PaymentByContractNoRow,
  PaymentByCustomerRow,
  PaymentByRecordDateRow,
  PaymentContractSalesType,
  PaymentContractSortBy,
  PaymentCustomerSortBy,
  PaymentDateCriteria,
  PaymentRecordReportFormat,
  PaymentRecordSortBy,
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

// ยังไม่ได้เชื่อมต่อ backend — เว้นว่างไว้ ดีกว่าโชว์ข้อมูลปลอมให้เข้าใจผิดว่าเป็นของจริง
export const MOCK_PAYMENT_REPORT_ROWS = [];

export const PAYMENT_RECORD_REPORT_FORMAT_OPTIONS: { val: PaymentRecordReportFormat; label: string }[] = [
  { val: 'all_items', label: 'แสดงรายการทั้งหมด' },
  { val: 'summary_by_payment', label: 'สรุปตามการรับชำระ' },
];

export const PAYMENT_RECORD_SORT_COLUMNS: { val: PaymentRecordSortBy; label: string }[][] = [
  [
    { val: 'date_receipt_no', label: 'วันที่,เลขที่ใบรับเงิน' },
    { val: 'receipt', label: 'เลขที่ใบเสร็จรับเงิน' },
    { val: 'reference_no', label: 'เลขที่ใบอ้างอิง' },
  ],
  [
    { val: 'check_date', label: 'วันที่เช็ค' },
    { val: 'deposit_date', label: 'วันที่นำฝาก' },
    { val: 'receiving_branch', label: 'สาขาที่รับ' },
  ],
  [
    { val: 'contract_no', label: 'เลขที่สัญญา' },
  ],
];

// ยังไม่ได้เชื่อมต่อ backend — เว้นว่างไว้ ดีกว่าโชว์ตัวเลขปลอมให้เข้าใจผิดว่าเป็นข้อมูลจริง
// ยังไม่ได้เชื่อมต่อ backend — เว้นว่างไว้ ดีกว่าโชว์ข้อมูลปลอมให้เข้าใจผิดว่าเป็นของจริง
export const MOCK_PAYMENT_RECORD_ROWS: PaymentByRecordDateRow[] = [];

export const PAYMENT_CONTRACT_SORT_OPTIONS: { val: PaymentContractSortBy; label: string }[] = [
  { val: 'receipt_no', label: 'เลขที่ใบรับ' },
  { val: 'payment_date', label: 'วันที่รับชำระ' },
  { val: 'cheque_no', label: 'เลขที่เช็ค' },
  { val: 'cheque_date', label: 'วันที่เช็ค' },
];

export const PAYMENT_CONTRACT_SALES_TYPE_COLUMNS: { val: PaymentContractSalesType; label: string }[][] = [
  [
    { val: 'cash_credit', label: 'ขายสด/เครดิต' },
    { val: 'hire_purchase', label: 'ขายผ่อนเช่าซื้อ' },
    { val: 'finance_sale', label: 'ขายไฟแนนซ์' },
  ],
  [
    { val: 'wholesale_agent', label: 'ขายส่งเอเย่นต์' },
    { val: 'accessory_sale', label: 'ขายอุปกรณ์เสริม' },
    { val: 'other_debtors', label: 'ลูกหนี้อื่น' },
  ],
];

// ยังไม่ได้เชื่อมต่อ backend — เว้นว่างไว้ ดีกว่าโชว์ข้อมูลปลอมให้เข้าใจผิดว่าเป็นของจริง
export const MOCK_CONTRACT_LOOKUP = [];

// ยังไม่ได้เชื่อมต่อ backend — เว้นว่างไว้ ดีกว่าโชว์ตัวเลขปลอมให้เข้าใจผิดว่าเป็นข้อมูลจริง
// ยังไม่ได้เชื่อมต่อ backend — เว้นว่างไว้ ดีกว่าโชว์ข้อมูลปลอมให้เข้าใจผิดว่าเป็นของจริง
export const MOCK_PAYMENT_CONTRACT_ROWS: PaymentByContractNoRow[] = [];

export const PAYMENT_CUSTOMER_SORT_COLUMNS: { val: PaymentCustomerSortBy; label: string }[][] = [
  [
    { val: 'receipt_no', label: 'เลขที่ใบรับ' },
    { val: 'contract_no', label: 'เลขที่สัญญา' },
  ],
  [
    { val: 'payment_date', label: 'วันที่รับชำระ' },
    { val: 'cheque_date', label: 'วันที่เช็ค' },
  ],
];

// ยังไม่ได้เชื่อมต่อ backend — เว้นว่างไว้ ดีกว่าโชว์ข้อมูลปลอมให้เข้าใจผิดว่าเป็นของจริง
export const MOCK_CUSTOMER_LOOKUP = [];

// ยังไม่ได้เชื่อมต่อ backend — เว้นว่างไว้ ดีกว่าโชว์ตัวเลขปลอมให้เข้าใจผิดว่าเป็นข้อมูลจริง
// ยังไม่ได้เชื่อมต่อ backend — เว้นว่างไว้ ดีกว่าโชว์ข้อมูลปลอมให้เข้าใจผิดว่าเป็นของจริง
export const MOCK_PAYMENT_CUSTOMER_ROWS: PaymentByCustomerRow[] = [];

export const PAYMENT_AFTER_CURRENT_DATE_TYPE_OPTIONS: { val: PaymentAfterCurrentDateType; label: string }[] = [
  { val: 'record_date', label: 'บันทึก' },
  { val: 'payment_date', label: 'รับชำระ' },
];

export const PAYMENT_AFTER_CURRENT_SORT_OPTIONS: { val: PaymentAfterCurrentSortBy; label: string }[] = [
  { val: 'temp_receipt', label: 'ใบรับเงินชั่วคราว' },
  { val: 'receipt', label: 'ใบเสร็จรับเงิน' },
  { val: 'receipt_date', label: 'วันที่ใบรับ' },
  { val: 'check_date', label: 'วันที่เช็ค' },
  { val: 'deposit_date', label: 'วันที่นำฝาก' },
  { val: 'receiving_branch', label: 'สาขาที่รับ' },
];

// ยังไม่ได้เชื่อมต่อ backend — เว้นว่างไว้ ดีกว่าโชว์ตัวเลขปลอมให้เข้าใจผิดว่าเป็นข้อมูลจริง
// ยังไม่ได้เชื่อมต่อ backend — เว้นว่างไว้ ดีกว่าโชว์ข้อมูลปลอมให้เข้าใจผิดว่าเป็นของจริง
export const MOCK_PAYMENT_AFTER_CURRENT_ROWS: PaymentAfterCurrentDateRow[] = [];

export const PAYMENT_BILL_DATE_CRITERIA_OPTIONS: { val: PaymentBillDateCriteria; label: string }[] = [
  { val: 'receipt_date', label: 'ตามวันที่รับเงิน (TmBilDt)' },
  { val: 'record_date', label: 'ตามวันที่บันทึก (INPDT)' },
  { val: 'cancel_date', label: 'ตามวันที่ยกเลิก (CANDT)' },
  { val: 'actual_pay_date', label: 'ตามวันที่รับจริง (PAYDT)' },
];

export const PAYMENT_BILL_CATEGORY_COLUMNS: { key: PaymentBillCategory; label: string }[][] = [
  [
    { key: 'booking', label: 'การจอง' },
    { key: 'cash_vehicle', label: 'ขายรถเงินสด' },
    { key: 'installment_vehicle', label: 'ขายรถเงินผ่อน' },
    { key: 'spare_parts', label: 'ขายอะไหล่' },
  ],
  [
    { key: 'finance_sale', label: 'ขายไฟแนนซ์' },
    { key: 'agent_wholesale', label: 'ขายส่งเอเย่นต์' },
    { key: 'finance_commission', label: 'คอมไฟแนนซ์' },
    { key: 'registration_insurance', label: 'ทะเบียน + พ.ร.บ' },
  ],
  [
    { key: 'other_debtors', label: 'ลูกหนี้อื่น' },
    { key: 'deposit', label: 'เงินมัดจำ' },
    { key: 'service_fee', label: 'ค่าบริการ' },
    { key: 'prepaid_refund', label: 'รับคืนเงินจ่ายล่วงหน้า' },
  ],
];

export const DEFAULT_PAYMENT_BILL_CATEGORY_FLAGS = (): PaymentBillCategoryFlags => ({
  booking: false,
  cash_vehicle: false,
  installment_vehicle: false,
  spare_parts: false,
  finance_sale: false,
  agent_wholesale: false,
  finance_commission: false,
  registration_insurance: false,
  other_debtors: false,
  deposit: false,
  service_fee: false,
  prepaid_refund: false,
});

// ยังไม่ได้เชื่อมต่อ backend — เว้นว่างไว้ ดีกว่าโชว์ตัวเลขปลอมให้เข้าใจผิดว่าเป็นข้อมูลจริง
// ยังไม่ได้เชื่อมต่อ backend — เว้นว่างไว้ ดีกว่าโชว์ข้อมูลปลอมให้เข้าใจผิดว่าเป็นของจริง
export const MOCK_PAYMENT_BILL_RECEIPT_ROWS: PaymentByBillReceiptDateRow[] = [];
