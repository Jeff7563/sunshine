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
    setActiveTab('outstanding');
  }, []);

  const updateContractDetails = useCallback((patch: Partial<ContractDetailsData>) => {
    setContractDetails((prev: ContractDetailsData | null) => (prev ? { ...prev, ...patch } : prev));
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
  };

  return {
    ...state,
    setFilter,
    setActiveTab,
    handleSearch,
    handleReset,
    updateContractDetails,
  };
};

export type UseOutstandingContractReturn = ReturnType<typeof useOutstandingContract>;
