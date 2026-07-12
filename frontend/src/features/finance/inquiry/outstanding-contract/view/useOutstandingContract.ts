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

// ยังไม่ได้เชื่อมต่อ backend — เว้นว่างไว้ ดีกว่าโชว์ตัวเลขปลอมให้เข้าใจผิดว่าเป็นข้อมูลจริง
const MOCK_ACCESSORIES: AccessoryRow[] = [];

// ยังไม่ได้เชื่อมต่อ backend — เว้นว่างไว้ ดีกว่าโชว์ตัวเลขปลอมให้เข้าใจผิดว่าเป็นข้อมูลจริง
const MOCK_PAYMENT_ROWS: PaymentListRow[] = [];

// ยังไม่ได้เชื่อมต่อ backend — เว้นว่างไว้ ดีกว่าโชว์ตัวเลขปลอมให้เข้าใจผิดว่าเป็นข้อมูลจริง
const MOCK_BUYER_ADDRESSES: BuyerAddressRow[] = [];

// ยังไม่ได้เชื่อมต่อ backend — เว้นว่างไว้ ดีกว่าโชว์ตัวเลขปลอมให้เข้าใจผิดว่าเป็นข้อมูลจริง
const MOCK_GUARANTORS: GuarantorRecord[] = [];

// ยังไม่ได้เชื่อมต่อ backend — เว้นว่างไว้ ดีกว่าโชว์ตัวเลขปลอมให้เข้าใจผิดว่าเป็นข้อมูลจริง
const MOCK_STATUS_CHANGES: StatusChangeRow[] = [];

// ยังไม่ได้เชื่อมต่อ backend — เว้นว่างไว้ ดีกว่าโชว์ตัวเลขปลอมให้เข้าใจผิดว่าเป็นข้อมูลจริง
const MOCK_OTHER_DEBTORS: OtherDebtorRow[] = [];

// ยังไม่ได้เชื่อมต่อ backend — เว้นว่างไว้ ดีกว่าโชว์ตัวเลขปลอมให้เข้าใจผิดว่าเป็นข้อมูลจริง
const MOCK_OTHER_DEBTOR_PAYMENTS: OtherDebtorPaymentRow[] = [];

// ยังไม่ได้เชื่อมต่อ backend — เว้นว่างไว้ ดีกว่าโชว์ตัวเลขปลอมให้เข้าใจผิดว่าเป็นข้อมูลจริง
const MOCK_COLLECTION_ROWS: CollectionTrackingRow[] = [];

// ยังไม่ได้เชื่อมต่อ backend — เว้นว่างไว้ ดีกว่าโชว์ตัวเลขปลอมให้เข้าใจผิดว่าเป็นข้อมูลจริง
const MOCK_LEGAL_ROWS: LegalCaseRow[] = [];

// ยังไม่ได้เชื่อมต่อ backend — เว้นว่างไว้ ดีกว่าโชว์ตัวเลขปลอมให้เข้าใจผิดว่าเป็นข้อมูลจริง
const MOCK_SUSPENSION_SCHEDULE_BEFORE: SuspensionScheduleRow[] = [];

// ยังไม่ได้เชื่อมต่อ backend — เว้นว่างไว้ ดีกว่าโชว์ตัวเลขปลอมให้เข้าใจผิดว่าเป็นข้อมูลจริง
const MOCK_SUSPENSION_SCHEDULE_CURRENT: SuspensionScheduleRow[] = [];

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

  // ยังไม่ได้เชื่อมต่อระบบสัญญาจริง — เดิมฟังก์ชันนี้เสกข้อมูลปลอมขึ้นมาให้ทุกการค้นหา
  // (ชื่อผู้ซื้อ ยอดหนี้ ประวัติชำระ) ซึ่งผู้ใช้แยกไม่ออกว่าไม่ใช่ของจริง จึงล้างข้อมูลแทน
  const clearResults = useCallback(() => {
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
  }, []);

  const handleSearch = useCallback(async () => {
    if (!matchesSearch(filters)) return;
    setLoading(true);
    clearResults();
    setHasSearched(true);
    setLoading(false);
  }, [filters, clearResults]);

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
