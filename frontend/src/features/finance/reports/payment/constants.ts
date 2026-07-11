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

export const MOCK_PAYMENT_RECORD_ROWS: PaymentByRecordDateRow[] = [
  {
    id: 1,
    branch: '12 เต่างอย',
    recordDate: '2026-07-11',
    receiptNo: 'RCP-20260711-001',
    referenceNo: 'REF-001',
    contractNo: 'HP-2400123',
    customerName: 'นายสมชาย ใจดี',
    paidBy: 'เงินสด',
    paidFor: 'ค่างวด',
    amount: 3500,
    recordedBy: 'user01',
    receivingBranch: '12 เต่างอย',
  },
  {
    id: 2,
    branch: '12 เต่างอย',
    recordDate: '2026-07-11',
    receiptNo: 'RCP-20260711-002',
    referenceNo: 'REF-002',
    contractNo: 'HP-2400456',
    customerName: 'นางวิไล การเงิน',
    paidBy: 'โอนเงิน',
    paidFor: 'ค่างวด',
    amount: 4200,
    recordedBy: 'user02',
    receivingBranch: '12 เต่างอย',
  },
];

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

export const MOCK_CONTRACT_LOOKUP = [
  {
    contract_no: 'HP-2400123',
    branch: '12 เต่างอย',
    customer_name: 'นายสมชาย ใจดี',
    sales_type: 'hire_purchase' as PaymentContractSalesType,
  },
  {
    contract_no: 'HP-2400456',
    branch: '12 เต่างอย',
    customer_name: 'นางวิไล การเงิน',
    sales_type: 'hire_purchase' as PaymentContractSalesType,
  },
  {
    contract_no: 'CS-2400789',
    branch: '11 สำนักงานใหญ่',
    customer_name: 'บริษัท ตัวอย่าง จำกัด',
    sales_type: 'cash_credit' as PaymentContractSalesType,
  },
];

export const MOCK_PAYMENT_CONTRACT_ROWS: PaymentByContractNoRow[] = [
  {
    id: 1,
    contractNo: 'HP-2400123',
    receiptNo: 'RCP-001',
    paymentDate: '2026-07-10',
    chequeNo: '-',
    chequeDate: '-',
    paidBy: 'เงินสด',
    paidFor: 'ค่างวด',
    amount: 3500,
    salesType: 'ขายผ่อนเช่าซื้อ',
  },
  {
    id: 2,
    contractNo: 'HP-2400123',
    receiptNo: 'RCP-002',
    paymentDate: '2026-06-10',
    chequeNo: 'CHQ-8899',
    chequeDate: '2026-06-12',
    paidBy: 'เช็ค',
    paidFor: 'ค่างวด',
    amount: 3500,
    salesType: 'ขายผ่อนเช่าซื้อ',
  },
];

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

export const MOCK_CUSTOMER_LOOKUP = [
  { customer_code: 'C001234', customer_name: 'นายสมชาย ใจดี' },
  { customer_code: 'C005678', customer_name: 'นางวิไล การเงิน' },
  { customer_code: 'C009999', customer_name: 'บริษัท ตัวอย่าง จำกัด' },
];

export const MOCK_PAYMENT_CUSTOMER_ROWS: PaymentByCustomerRow[] = [
  {
    id: 1,
    customerCode: 'C001234',
    customerName: 'นายสมชาย ใจดี',
    contractNo: 'HP-2400123',
    receiptNo: 'RCP-001',
    paymentDate: '2026-07-10',
    chequeDate: '-',
    paidBy: 'เงินสด',
    paidFor: 'ค่างวด',
    amount: 3500,
  },
  {
    id: 2,
    customerCode: 'C001234',
    customerName: 'นายสมชาย ใจดี',
    contractNo: 'HP-2400123',
    receiptNo: 'RCP-002',
    paymentDate: '2026-06-10',
    chequeDate: '2026-06-12',
    paidBy: 'เช็ค',
    paidFor: 'ค่างวด',
    amount: 3500,
  },
  {
    id: 3,
    customerCode: 'C005678',
    customerName: 'นางวิไล การเงิน',
    contractNo: 'HP-2400456',
    receiptNo: 'RCP-003',
    paymentDate: '2026-07-08',
    chequeDate: '-',
    paidBy: 'โอนเงิน',
    paidFor: 'ค่างวด',
    amount: 4200,
  },
];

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

export const MOCK_PAYMENT_AFTER_CURRENT_ROWS: PaymentAfterCurrentDateRow[] = [
  {
    id: 1,
    branch: '12 เต่างอย',
    tempReceiptNo: 'TMP-20260712-001',
    receiptNo: 'RCP-20260712-001',
    recordDate: '2026-07-12',
    paymentDate: '2026-07-12',
    receiptDate: '2026-07-12',
    checkDate: '-',
    depositDate: '2026-07-13',
    receivingBranch: '12 เต่างอย',
    paidBy: 'เงินสด',
    paidFor: 'ค่างวด',
    amount: 3500,
    recordedBy: 'user01',
  },
  {
    id: 2,
    branch: '12 เต่างอย',
    tempReceiptNo: 'TMP-20260715-002',
    receiptNo: 'RCP-20260715-002',
    recordDate: '2026-07-15',
    paymentDate: '2026-07-15',
    receiptDate: '2026-07-15',
    checkDate: '2026-07-16',
    depositDate: '2026-07-17',
    receivingBranch: '12 เต่างอย',
    paidBy: 'เช็ค',
    paidFor: 'ค่างวด',
    amount: 4200,
    recordedBy: 'user02',
  },
];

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

export const MOCK_PAYMENT_BILL_RECEIPT_ROWS: PaymentByBillReceiptDateRow[] = [
  {
    id: 1,
    branch: '12 เต่างอย',
    receiptNo: 'BIL-20260711-001',
    receiptDate: '2026-07-11',
    recordDate: '2026-07-11',
    cancelDate: '-',
    paymentDate: '2026-07-11',
    paymentCategory: 'installment_vehicle',
    paymentCategoryLabel: 'ขายรถเงินผ่อน',
    paidBy: 'เงินสด',
    amount: 3500,
  },
  {
    id: 2,
    branch: '12 เต่างอย',
    receiptNo: 'BIL-20260711-002',
    receiptDate: '2026-07-11',
    recordDate: '2026-07-11',
    cancelDate: '-',
    paymentDate: '2026-07-11',
    paymentCategory: 'deposit',
    paymentCategoryLabel: 'เงินมัดจำ',
    paidBy: 'โอนเงิน',
    amount: 5000,
  },
  {
    id: 3,
    branch: '12 เต่างอย',
    receiptNo: 'BIL-20260710-003',
    receiptDate: '2026-07-10',
    recordDate: '2026-07-10',
    cancelDate: '-',
    paymentDate: '2026-07-10',
    paymentCategory: 'spare_parts',
    paymentCategoryLabel: 'ขายอะไหล่',
    paidBy: 'เงินสด',
    amount: 1200,
  },
];
