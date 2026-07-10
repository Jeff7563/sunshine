import { useCallback, useState } from 'react';
import type {
  AccessoryRow,
  ContractDetailsData,
  OutstandingContractState,
  OutstandingContractTabId,
  OutstandingSearchFilters,
  PurchaseRow,
  GuaranteeRow,
  VehicleProductDetails,
  PaymentListRow,
  PaymentListSummary,
  BuyerDetailsData,
  BuyerAddressRow,
  GuarantorTabData,
  GuarantorRecord,
  StatusChangeTabData,
  StatusChangeRow,
  OtherDebtorTabData,
  OtherDebtorRow,
  OtherDebtorPaymentRow,
  CollectionTabData,
  CollectionTrackingRow,
  LegalTabData,
  LegalCaseRow,
  SuspensionTabData,
  SuspensionDetails,
  SuspensionScheduleRow,
  ViewMode,
} from '../types';

const EMPTY_FILTERS: OutstandingSearchFilters = {
  customer_id: '',
  contract_no: '',
  chassis_no: '',
  license_plate: '',
  show_bad_debt: false,
};

const MOCK_PURCHASE: PurchaseRow = {
  id: 1,
  contract_no: '1101-220156',
  customer_id: '11ARS0000765',
  debtor_type: 'ล/น',
  branch: '11 สำนักงานใหญ่',
  sale_date: '15/03/2024',
  sale_price: 46800,
  paid_amount: 15600,
  remaining_balance: 31200,
  flag: '',
};

const MOCK_GUARANTEE: GuaranteeRow = {
  id: 1,
  contract_no: '1101-220156',
  buyer_id: '11ARS0000765',
  buyer_first_name: 'คำพอ',
  buyer_last_name: 'อุดมไร่',
  chassis_no: 'MH1JM4110MK123456',
  sale_date: '15/03/2024',
  remaining_balance: 31200,
};

const MOCK_PRODUCT: VehicleProductDetails = {
  contract_no: '1101-220156',
  branch: '11 สำนักงานใหญ่',
  chassis_no: 'MH1JM4110MK123456',
  license_plate: '1กข 1234',
  insurance_policy_no: 'POL-2024-001234',
  compulsory_insurance_no: 'PRB-2024-567890',
  brand: 'Honda',
  color: 'แดง',
  manufacturing_year: '2024',
  key_no: 'K-001',
  engine_no: 'JM41E-1234567',
  registration_date: '20/03/2024',
  insurance_start_date: '15/03/2024',
  compulsory_start_date: '15/03/2024',
  model: 'Wave 125i',
  size_cc: '125',
  creditor_company: 'บริษัท ซันไชน์ มอเตอร์ จำกัด',
  reference_no: 'REF-1101-220156',
  registration_fee: 1500,
  registration_expiry_date: '19/03/2027',
  insurance_expiry_date: '14/03/2025',
  compulsory_expiry_date: '14/03/2025',
  body_type: 'รถจักรยานยนต์',
  condition: 'ใหม่',
  product_type: 'รถจักรยานยนต์',
  registration_renewal_date: '',
};

const MOCK_ACCESSORIES: AccessoryRow[] = [
  { id: 1, code: 'ACC-001', name: 'กล่องหนังใส่เอกสาร', unit_price: 350, quantity: 1, total_price: 350 },
  { id: 2, code: 'ACC-002', name: 'หมวกกันน็อค', unit_price: 890, quantity: 1, total_price: 890 },
];

const MOCK_CONTRACT: ContractDetailsData = {
  as_of_date: new Date().toISOString().split('T')[0] ?? '',
  contract_no: '1101-220156',
  branch: '11 สำนักงานใหญ่',
  contract_date: '15/03/2024',
  selling_price: 46800,
  paid_amount: 15600,
  remaining_balance: 31200,
  hire_purchase_price: 52000,
  hire_purchase_price_alt: 52000,
  interest_rate: 1.25,
  cheque_collection: 0,
  last_payment_date: '01/06/2026',
  last_payment_amount: 1300,
  down_payment: 5000,
  down_payment_paid: 5000,
  outstanding_down_payment: 0,
  outstanding_installment_amount: 31200,
  outstanding_from_installment: '13',
  outstanding_to_installment: '36',
  outstanding_installments: 24,
  installment_amount: 1300,
  report_as_of_date: new Date().toLocaleDateString('th-TH'),
  due_date: '01/07/2026',
  other_outstanding: 0,
  registration_expiry_date: '19/03/2027',
  contract_status: 'ปกติ',
  total_installments: 36,
  penalty_calc_method: 'คำนวณตามอัตรา',
  payment_method: 'รายเดือน',
  cash_discount_calc_method: 'ตามนโยบาย',
  late_penalty_rate: 0.5,
  allowed_delay_days: 7,
  contract_print_address: 'ที่อยู่ตามทะเบียนบ้าน',
  credit_officer: 'สมชาย ใจดี',
  bill_collector: 'BC-001',
  checker: 'admin',
  contract_grade: 'A',
  user_id: '67165',
  salesperson: 'สมหญิง ขายดี',
  seizure_date: '',
  remarks: '',
};

const MOCK_PAYMENT_ROWS: PaymentListRow[] = [
  {
    id: 1,
    receipt_no: '11RC-260601-001',
    receipt_date: '01/06/2026',
    paid_by: 'เงินสด',
    paid_for: 'รับชำระค่างวด',
    cheque_no: '',
    cheque_date: '',
    reference_no: '',
    debtor_deduction: 1300,
    discount: 0,
    penalty_paid: 0,
    penalty_discount: 0,
  },
  {
    id: 2,
    receipt_no: '11RC-260501-002',
    receipt_date: '01/05/2026',
    paid_by: 'เงินสด',
    paid_for: 'รับชำระค่างวด',
    cheque_no: '',
    cheque_date: '',
    reference_no: '',
    debtor_deduction: 1300,
    discount: 0,
    penalty_paid: 0,
    penalty_discount: 0,
  },
  {
    id: 3,
    receipt_no: '11RC-260401-003',
    receipt_date: '01/04/2026',
    paid_by: 'เช็ค',
    paid_for: 'รับชำระค่างวด',
    cheque_no: 'CHQ-001234',
    cheque_date: '05/04/2026',
    reference_no: 'REF-260401',
    debtor_deduction: 1300,
    discount: 50,
    penalty_paid: 0,
    penalty_discount: 0,
  },
];

const buildPaymentSummary = (contractNo: string, branch: string): PaymentListSummary => ({
  contract_no: contractNo,
  branch,
  sale_price: 46800,
  paid_amount: 15600,
  remaining_balance: 31200,
  pending_cheque: 1300,
  net_after_cheque: 29900,
});

const MOCK_BUYER: BuyerDetailsData = {
  customer_id: '11ARS0000765',
  group: 'A',
  grade: '1',
  birth_date: '15/05/1985',
  nickname: 'พอ',
  id_card_type: 'บัตรประชาชน',
  id_card_no: '1-2345-67890-12-3',
  id_issued_by: 'อำเภอเมืองอุดรธานี',
  id_issue_date: '10/06/2015',
  id_expiry_date: '14/05/2030',
  age: 41,
  occupation: 'เกษตรกร',
  workplace: 'ฟาร์มอุดมไร่ อ.เมือง จ.อุดรธานี',
  credit_limit: 100000,
  member_no: 'MB-001234',
  mobile: '081-234-5678',
  monthly_income: 25000,
  special_annual_income: 50000,
  mailing_address_code: '1',
  remarks: '',
  address_remarks: '',
};

const MOCK_BUYER_ADDRESSES: BuyerAddressRow[] = [
  {
    id: 1,
    address_no: '1',
    house_no: '123/4',
    soi: 'ซอย 5',
    road: 'ถนนศรีสุข',
    village: 'บ้านดอนแดง',
    sub_district: 'หมากแข้ง',
    district: 'เมืองอุดรธานี',
    province: 'อุดรธานี',
    postal_code: '41000',
  },
  {
    id: 2,
    address_no: '2',
    house_no: '56',
    soi: '',
    road: 'ถนนโพศร',
    village: '',
    sub_district: 'หมากแข้ง',
    district: 'เมืองอุดรธานี',
    province: 'อุดรธานี',
    postal_code: '41000',
  },
];

const MOCK_GUARANTORS: GuarantorRecord[] = [
  {
    id: 1,
    guarantor_no: '1',
    customer_id: '11ARS0000456',
    title: 'นาย',
    first_name: 'สมชาย',
    last_name: 'ใจดี',
    relationship: 'พี่น้อง',
    group: 'B',
    grade: '2',
    birth_date: '20/08/1980',
    nickname: 'ชาย',
    id_card_type: 'บัตรประชาชน',
    id_card_no: '1-9876-54321-09-8',
    id_issued_by: 'อำเภอเมืองอุดรธานี',
    id_issue_date: '15/03/2018',
    id_expiry_date: '19/08/2025',
    age: 45,
    occupation: 'รับจ้างทั่วไป',
    workplace: 'ร้านซ่อมรถ อ.เมือง จ.อุดรธานี',
    credit_limit: 50000,
    member_no: 'MB-005678',
    mobile: '089-876-5432',
    monthly_income: 18000,
    special_annual_income: 20000,
    mailing_address_code: '1',
    remarks: '',
    address_remarks: '',
    addresses: [
      {
        id: 1,
        address_no: '1',
        house_no: '88/9',
        soi: 'ซอย 3',
        road: 'ถนนโพศร',
        village: '',
        sub_district: 'หมากแข้ง',
        district: 'เมืองอุดรธานี',
        province: 'อุดรธานี',
        postal_code: '41000',
      },
    ],
  },
  {
    id: 2,
    guarantor_no: '2',
    customer_id: '11ARS0000789',
    title: 'นาง',
    first_name: 'สมหญิง',
    last_name: 'ใจดี',
    relationship: 'ภรรยา',
    group: 'B',
    grade: '2',
    birth_date: '05/12/1982',
    nickname: 'หญิง',
    id_card_type: 'บัตรประชาชน',
    id_card_no: '1-1122-33445-66-7',
    id_issued_by: 'อำเภอเมืองอุดรธานี',
    id_issue_date: '20/01/2019',
    id_expiry_date: '04/12/2027',
    age: 43,
    occupation: 'ค้าขาย',
    workplace: 'ตลาดสดหมากแข้ง',
    credit_limit: 30000,
    member_no: 'MB-005679',
    mobile: '086-123-4567',
    monthly_income: 15000,
    special_annual_income: 10000,
    mailing_address_code: '1',
    remarks: '',
    address_remarks: '',
    addresses: [
      {
        id: 1,
        address_no: '1',
        house_no: '88/9',
        soi: 'ซอย 3',
        road: 'ถนนโพศร',
        village: '',
        sub_district: 'หมากแข้ง',
        district: 'เมืองอุดรธานี',
        province: 'อุดรธานี',
        postal_code: '41000',
      },
    ],
  },
];

const buildGuarantorTabData = (contractNo: string, branch: string): GuarantorTabData => ({
  contract_no: contractNo,
  branch,
  guarantors: MOCK_GUARANTORS,
});

const MOCK_STATUS_CHANGES: StatusChangeRow[] = [
  {
    id: 1,
    change_date: '30/12/2014',
    from_status: '',
    to_status: 'ป',
    from_collector: '',
    to_collector: 'พัชร โคตะ[CF121]',
    changed_by: 'ธาวนฤมล ยางธิสาร[CO001]',
    remarks: 'เปลี่ยนสถานะสัญญาเป็นปกติ',
  },
  {
    id: 2,
    change_date: '30/12/2014',
    from_status: 'ป',
    to_status: 'P',
    from_collector: 'พัชร โคตะ[CF121]',
    to_collector: 'พัชร โคตะ[CF121]',
    changed_by: 'ธาวนฤมล ยางธิสาร[CO001]',
    remarks: 'ปรับรหัสสถานะ',
  },
  {
    id: 3,
    change_date: '15/06/2015',
    from_status: 'P',
    to_status: 'ป',
    from_collector: 'พัชร โคตะ[CF121]',
    to_collector: 'สมชาย ใจดี[CF105]',
    changed_by: 'admin[AD001]',
    remarks: 'โอนพนักงานเก็บเงิน',
  },
  {
    id: 4,
    change_date: '01/03/2020',
    from_status: 'ป',
    to_status: 'ป',
    from_collector: 'สมชาย ใจดี[CF105]',
    to_collector: 'สมหญิง ขายดี[CF088]',
    changed_by: 'สมชาย ใจดี[CF105]',
    remarks: 'เปลี่ยนพนักงานเก็บเงิน',
  },
];

const buildStatusChangeTabData = (contractNo: string, branch: string): StatusChangeTabData => ({
  contract_no: contractNo,
  branch,
  rows: MOCK_STATUS_CHANGES,
});

const MOCK_OTHER_DEBTORS: OtherDebtorRow[] = [
  {
    id: 1,
    other_debtor_contract_no: '11OD-240001',
    contract_no: '1101-220156',
    branch: '11 สำนักงานใหญ่',
    setup_amount: 3500,
    paid_amount: 2000,
    remaining_balance: 1500,
    pending_cheque: 500,
    net_after_cheque: 1000,
    outstanding_for: 'ค่าทำทะเบียน',
    payment_detail: 'ค่าทำทะเบียนรถจักรยานยนต์',
  },
  {
    id: 2,
    other_debtor_contract_no: '11OD-240002',
    contract_no: '1101-220156',
    branch: '11 สำนักงานใหญ่',
    setup_amount: 1200,
    paid_amount: 1200,
    remaining_balance: 0,
    pending_cheque: 0,
    net_after_cheque: 0,
    outstanding_for: 'ค่าประกัน',
    payment_detail: 'ค่าประกันภัยชั้น 1',
  },
];

const MOCK_OTHER_DEBTOR_PAYMENTS: OtherDebtorPaymentRow[] = [
  {
    id: 1,
    other_debtor_contract_no: '11OD-240001',
    receipt_no: '11RC-260301-010',
    tax_invoice_no: '11TI-260301-010',
    payment_date: '15/03/2026',
    paid_by: 'เงินสด',
    paid_amount: 1500,
    record_date: '15/03/2026',
    contract_status: 'ปกติ',
    cancel_date: '',
  },
  {
    id: 2,
    other_debtor_contract_no: '11OD-240001',
    receipt_no: '11RC-260201-008',
    tax_invoice_no: '11TI-260201-008',
    payment_date: '10/02/2026',
    paid_by: 'เช็ค',
    paid_amount: 500,
    record_date: '10/02/2026',
    contract_status: 'ปกติ',
    cancel_date: '',
  },
  {
    id: 3,
    other_debtor_contract_no: '11OD-240002',
    receipt_no: '11RC-260115-005',
    tax_invoice_no: '11TI-260115-005',
    payment_date: '15/01/2026',
    paid_by: 'เงินสด',
    paid_amount: 1200,
    record_date: '15/01/2026',
    contract_status: 'ปกติ',
    cancel_date: '',
  },
];

const buildOtherDebtorTabData = (contractNo: string): OtherDebtorTabData => ({
  contract_no: contractNo,
  debtors: MOCK_OTHER_DEBTORS.map((row) => ({ ...row, contract_no: contractNo })),
  payments: MOCK_OTHER_DEBTOR_PAYMENTS,
});

const MOCK_COLLECTION_ROWS: CollectionTrackingRow[] = [
  {
    id: 1,
    contract_no: '1101-220156',
    sequence_no: 1,
    contact_date: '05/03/2026',
    contact_name: 'นายคำพอ อุดมไร่',
    contact_type: 'โทรศัพท์',
    recorder_code: 'CF121',
    record_date: '05/03/2026',
    remarks: 'ติดต่อลูกค้าแจ้งเตือนค่างวดค้างชำระ ลูกค้ารับทราบ',
  },
  {
    id: 2,
    contract_no: '1101-220156',
    sequence_no: 2,
    contact_date: '15/03/2026',
    contact_name: 'นายคำพอ อุดมไร่',
    contact_type: 'เยี่ยมบ้าน',
    recorder_code: 'CF105',
    record_date: '15/03/2026',
    remarks: 'เยี่ยมบ้านลูกค้า นัดชำระภายในสัปดาห์หน้า',
  },
  {
    id: 3,
    contract_no: '1101-220156',
    sequence_no: 3,
    contact_date: '01/04/2026',
    contact_name: 'นายคำพอ อุดมไร่',
    contact_type: 'SMS',
    recorder_code: 'CF088',
    record_date: '01/04/2026',
    remarks: 'ส่ง SMS แจ้งเตือนครบกำหนดชำระ',
  },
  {
    id: 4,
    contract_no: '1101-220156',
    sequence_no: 4,
    contact_date: '10/04/2026',
    contact_name: 'นายคำพอ อุดมไร่',
    contact_type: 'โทรศัพท์',
    recorder_code: 'CF121',
    record_date: '10/04/2026',
    remarks: 'ลูกค้าแจ้งชำระแล้ว รอตรวจสอบยอด',
  },
];

const buildCollectionTabData = (contractNo: string): CollectionTabData => ({
  contract_no: contractNo,
  rows: MOCK_COLLECTION_ROWS.map((row) => ({ ...row, contract_no: contractNo })),
});

const MOCK_LEGAL_ROWS: LegalCaseRow[] = [
  {
    id: 1,
    litigation_account_no: '01LB-160900008',
    black_case_no: 'ฟ.1234/2559',
    case_file_date: '15/09/2016',
    sub_status: 'ดำเนินการ',
    details: 'ฟ้องเรียกชำระหนี้ค่างวดค้างชำระ',
    case_officer: 'นายสมศักดิ์ กฎหมาย[LG001]',
    case_close_no: '',
    red_case_no: '',
    case_close_date: '',
    close_reason_code: '',
    close_details: '',
  },
  {
    id: 2,
    litigation_account_no: '01LB-151000007',
    black_case_no: 'ฟ.5678/2558',
    case_file_date: '10/10/2015',
    sub_status: 'ปิดแฟ้ม',
    details: 'ฟ้องเรียกชำระหนี้ — ปิดแฟ้มแล้ว',
    case_officer: 'นางสาววิไล ยุติธรรม[LG002]',
    case_close_no: '01LC-160300001',
    red_case_no: 'แดงที่ 1234/2559',
    case_close_date: '20/03/2016',
    close_reason_code: '01',
    close_details: 'ลูกค้าชำระหนี้ครบถ้วน',
  },
];

const buildLegalTabData = (contractNo: string): LegalTabData => ({
  contract_no: contractNo,
  rows: MOCK_LEGAL_ROWS,
});

const MOCK_SUSPENSION_SCHEDULE_BEFORE: SuspensionScheduleRow[] = [
  {
    id: 1,
    installment_no: 13,
    due_date: '01/01/2026',
    installment_amount: 1300,
    installment_tax: 84.11,
    installment_value: 1384.11,
    paid_amount: 0,
    principal: 1100,
    interest: 200,
    invoice_no: '',
    invoice_date: '',
  },
  {
    id: 2,
    installment_no: 14,
    due_date: '01/02/2026',
    installment_amount: 1300,
    installment_tax: 84.11,
    installment_value: 1384.11,
    paid_amount: 0,
    principal: 1120,
    interest: 180,
    invoice_no: '',
    invoice_date: '',
  },
  {
    id: 3,
    installment_no: 15,
    due_date: '01/03/2026',
    installment_amount: 1300,
    installment_tax: 84.11,
    installment_value: 1384.11,
    paid_amount: 0,
    principal: 1140,
    interest: 160,
    invoice_no: '',
    invoice_date: '',
  },
];

const MOCK_SUSPENSION_SCHEDULE_CURRENT: SuspensionScheduleRow[] = [
  {
    id: 1,
    installment_no: 13,
    due_date: '01/04/2026',
    installment_amount: 1300,
    installment_tax: 84.11,
    installment_value: 1384.11,
    paid_amount: 0,
    principal: 1100,
    interest: 200,
    invoice_no: '11TI-260401-001',
    invoice_date: '01/04/2026',
  },
  {
    id: 2,
    installment_no: 14,
    due_date: '01/05/2026',
    installment_amount: 1300,
    installment_tax: 84.11,
    installment_value: 1384.11,
    paid_amount: 0,
    principal: 1120,
    interest: 180,
    invoice_no: '',
    invoice_date: '',
  },
  {
    id: 3,
    installment_no: 15,
    due_date: '01/06/2026',
    installment_amount: 1300,
    installment_tax: 84.11,
    installment_value: 1384.11,
    paid_amount: 0,
    principal: 1140,
    interest: 160,
    invoice_no: '',
    invoice_date: '',
  },
];

const MOCK_SUSPENSION_DETAILS: SuspensionDetails = {
  method: 'พักชำระหนี้ตามคำขอลูกค้า',
  sequence_no: 1,
  request_date: '15/03/2026',
  approval_no: '11SP-260315-001',
  approver: 'ผู้จัดการสาขา',
  suspension_months: 3,
  first_installment_due: '01/01/2026',
  due_after_suspension: '01/04/2026',
  start_installment_no: 13,
  end_installment_no: 15,
  requested_amount: 4152.33,
  remarks: 'ลูกค้าขอพักชำระเนื่องจากประสบภัยธรรมชาติ',
};

const buildSuspensionTabData = (contractNo: string): SuspensionTabData => ({
  contract_no: contractNo,
  details: MOCK_SUSPENSION_DETAILS,
  before_suspension: MOCK_SUSPENSION_SCHEDULE_BEFORE,
  current_schedule: MOCK_SUSPENSION_SCHEDULE_CURRENT,
});

const matchesSearch = (filters: OutstandingSearchFilters): boolean => {
  const keys = [
    filters.customer_id.trim(),
    filters.contract_no.trim(),
    filters.chassis_no.trim(),
    filters.license_plate.trim(),
  ];
  return keys.some(Boolean);
};

export const useOutstandingContract = () => {
  const [viewMode, setViewMode] = useState<ViewMode>('dashboard');
  const [filters, setFilters] = useState<OutstandingSearchFilters>(EMPTY_FILTERS);
  const [activeTab, setActiveTab] = useState<OutstandingContractTabId>('outstanding');
  const [hasSearched, setHasSearched] = useState(false);
  const [loading, setLoading] = useState(false);
  const [customerTitle, setCustomerTitle] = useState('');
  const [customerFirstName, setCustomerFirstName] = useState('');
  const [customerLastName, setCustomerLastName] = useState('');
  const [purchaseRows, setPurchaseRows] = useState<PurchaseRow[]>([]);
  const [guaranteeRows, setGuaranteeRows] = useState<GuaranteeRow[]>([]);
  const [productDetails, setProductDetails] = useState<VehicleProductDetails | null>(null);
  const [accessories, setAccessories] = useState<AccessoryRow[]>([]);
  const [contractDetails, setContractDetails] = useState<ContractDetailsData | null>(null);
  const [paymentListRows, setPaymentListRows] = useState<PaymentListRow[]>([]);
  const [paymentListSummary, setPaymentListSummary] = useState<PaymentListSummary | null>(null);
  const [buyerDetails, setBuyerDetails] = useState<BuyerDetailsData | null>(null);
  const [buyerAddresses, setBuyerAddresses] = useState<BuyerAddressRow[]>([]);
  const [guarantorTabData, setGuarantorTabData] = useState<GuarantorTabData | null>(null);
  const [statusChangeTabData, setStatusChangeTabData] = useState<StatusChangeTabData | null>(null);
  const [otherDebtorTabData, setOtherDebtorTabData] = useState<OtherDebtorTabData | null>(null);
  const [collectionTabData, setCollectionTabData] = useState<CollectionTabData | null>(null);
  const [legalTabData, setLegalTabData] = useState<LegalTabData | null>(null);
  const [suspensionTabData, setSuspensionTabData] = useState<SuspensionTabData | null>(null);

  const setFilter = useCallback(<K extends keyof OutstandingSearchFilters>(
    key: K,
    value: OutstandingSearchFilters[K],
  ) => {
    setFilters((prev: OutstandingSearchFilters) => ({ ...prev, [key]: value }));
  }, []);

  const loadMockData = useCallback((nextFilters: OutstandingSearchFilters) => {
    const contractNo = nextFilters.contract_no.trim() || MOCK_PURCHASE.contract_no;
    const customerId = nextFilters.customer_id.trim() || MOCK_PURCHASE.customer_id;

    setCustomerTitle('นาย');
    setCustomerFirstName('คำพอ');
    setCustomerLastName('อุดมไร่');
    setPurchaseRows([{ ...MOCK_PURCHASE, contract_no: contractNo, customer_id: customerId }]);
    setGuaranteeRows([{ ...MOCK_GUARANTEE, contract_no: contractNo, buyer_id: customerId }]);
    setProductDetails({ ...MOCK_PRODUCT, contract_no: contractNo });
    setAccessories(MOCK_ACCESSORIES);
    setContractDetails({
      ...MOCK_CONTRACT,
      contract_no: contractNo,
      as_of_date: new Date().toISOString().split('T')[0] ?? '',
    });
    setPaymentListRows(MOCK_PAYMENT_ROWS);
    setPaymentListSummary(buildPaymentSummary(contractNo, MOCK_PRODUCT.branch));
    setBuyerDetails({ ...MOCK_BUYER, customer_id: customerId });
    setBuyerAddresses(MOCK_BUYER_ADDRESSES);
    setGuarantorTabData(buildGuarantorTabData(contractNo, MOCK_PRODUCT.branch));
    setStatusChangeTabData(buildStatusChangeTabData(contractNo, MOCK_PRODUCT.branch));
    setOtherDebtorTabData(buildOtherDebtorTabData(contractNo));
    setCollectionTabData(buildCollectionTabData(contractNo));
    setLegalTabData(buildLegalTabData(contractNo));
    setSuspensionTabData(buildSuspensionTabData(contractNo));
  }, []);

  const handleSearch = useCallback(async () => {
    if (!matchesSearch(filters)) return;
    setLoading(true);
    await new Promise((r) => setTimeout(r, 300));
    loadMockData(filters);
    setHasSearched(true);
    setLoading(false);
  }, [filters, loadMockData]);

  const handleReset = useCallback(() => {
    setFilters(EMPTY_FILTERS);
    setHasSearched(false);
    setCustomerTitle('');
    setCustomerFirstName('');
    setCustomerLastName('');
    setPurchaseRows([]);
    setGuaranteeRows([]);
    setProductDetails(null);
    setAccessories([]);
    setContractDetails(null);
    setPaymentListRows([]);
    setPaymentListSummary(null);
    setBuyerDetails(null);
    setBuyerAddresses([]);
    setGuarantorTabData(null);
    setStatusChangeTabData(null);
    setOtherDebtorTabData(null);
    setCollectionTabData(null);
    setLegalTabData(null);
    setSuspensionTabData(null);
    setActiveTab('outstanding');
  }, []);

  const updateContractDetails = useCallback((patch: Partial<ContractDetailsData>) => {
    setContractDetails((prev: ContractDetailsData | null) => (prev ? { ...prev, ...patch } : prev));
  }, []);

  const handleNewInquiry = useCallback(() => {
    handleReset();
    setViewMode('inquiry');
  }, [handleReset]);

  const handleViewInquiry = useCallback(async (contractNo: string, customerId: string) => {
    setFilters((prev) => ({ ...prev, contract_no: contractNo, customer_id: customerId }));
    setViewMode('inquiry');
    setLoading(true);
    await new Promise((r) => setTimeout(r, 300));
    loadMockData({ ...EMPTY_FILTERS, contract_no: contractNo, customer_id: customerId });
    setHasSearched(true);
    setLoading(false);
  }, [loadMockData]);

  const handleBackToDashboard = useCallback(() => {
    setViewMode('dashboard');
  }, []);

  const state: OutstandingContractState = {
    filters,
    activeTab,
    hasSearched,
    loading,
    customerTitle,
    customerFirstName,
    customerLastName,
    purchaseRows,
    guaranteeRows,
    productDetails,
    accessories,
    contractDetails,
    paymentListRows,
    paymentListSummary,
    buyerDetails,
    buyerAddresses,
    guarantorTabData,
    statusChangeTabData,
    otherDebtorTabData,
    collectionTabData,
    legalTabData,
    suspensionTabData,
  };

  return {
    ...state,
    viewMode,
    setViewMode,
    setFilter,
    setActiveTab,
    handleSearch,
    handleReset,
    updateContractDetails,
    handleNewInquiry,
    handleViewInquiry,
    handleBackToDashboard,
  };
};

export type UseOutstandingContractReturn = ReturnType<typeof useOutstandingContract>;
