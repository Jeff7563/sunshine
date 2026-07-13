/**
 * UI prop types สำหรับ sales-installment
 * แยก 2 ชุดชัดเจน — คนละฟอร์ม คนละ shape อย่าสลับใช้ข้าม workflow
 */
import type {
  SalesAccessoryItem,
  SalesInstallmentCollateral,
  SalesInstallmentContractFormData,
  SalesInstallmentGuarantor,
} from '@/regionAPI/sl/sl_sales_installment/type';
import type { BranchItem } from '@/regionAPI/og/og_branch/types';
import type { PrFreebieRecord } from '@/regionAPI/pr/pr_freebie/types';

// ═══════════════════════════════════════════════════════════════════════════
// Contract form — หน้าทำสัญญาเช่าซื้อ / hire-purchase (SalesInstallmentContract)
// formData: SalesInstallmentContractFormData (snake_case)
// ═══════════════════════════════════════════════════════════════════════════

export type CodeNameRow = { code: string; name: string };

export type CustomerLookupRow = {
  customerCode: string;
  customerName: string;
  prefix?: string;
  firstName?: string;
  lastName?: string;
  phone?: string;
};

export type ContractPaymentItem = SalesInstallmentContractFormData['paymentItems'][number];

export type ContractFormSet = (patch: Partial<SalesInstallmentContractFormData>) => void;
export type ContractFormSetField = <K extends keyof SalesInstallmentContractFormData>(
  field: K,
  value: SalesInstallmentContractFormData[K],
) => void;
export type ContractSetModal = (key: string, open: boolean) => void;
export type ContractOpenAccessoryLookup = (ctx: {
  isGift: boolean;
  type: 'internal' | 'external';
}) => void;

export type InstallmentContractFormProps = {
  formData: SalesInstallmentContractFormData;
  set: ContractFormSet;
  setField: ContractFormSetField;
  activeBranches: BranchItem[];
  removeAccessory: (id: number) => void;
  accessoryTotal: number;
  giftTotal: number;
  giftVat: number;
  nonGiftTotal: number;
  paidOnBehalf: number;
  totalWithGift: number;
  updatePaymentItem: (idx: number, key: string, val: string | number | boolean) => void;
  paymentItems: ContractPaymentItem[];
  guarantors: SalesInstallmentGuarantor[];
  selectedG: number | null;
  updateGuarantor: (id: number, key: keyof SalesInstallmentGuarantor, value: string) => void;
  addGuarantor: () => void;
  removeGuarantor: (ids?: number | number[]) => void;
  setSelectedG: (id: number | null) => void;
  collaterals: SalesInstallmentCollateral[];
  selectedC: number | null;
  updateCollateral: (id: number, key: keyof SalesInstallmentCollateral, value: string) => void;
  addCollateral: () => void;
  removeCollateral: (ids?: number | number[]) => void;
  setSelectedC: (id: number | null) => void;
  setModal: ContractSetModal;
  openAccessoryLookup: ContractOpenAccessoryLookup;
  freebieCatalog?: PrFreebieRecord[];
  grandTotal: number;
  onNewCustomerClick?: () => void;
  customerLookupData?: CustomerLookupRow[];
  collectionZoneLookupData?: CodeNameRow[];
  collectorLookupData?: CodeNameRow[];
  inspectorLookupData?: CodeNameRow[];
  salespersonCodeNameLookupData?: CodeNameRow[];
  salesActivityLookupData?: CodeNameRow[];
};

export type { SalesAccessoryItem, SalesInstallmentContractFormData };

// ═══════════════════════════════════════════════════════════════════════════
// Credit request — แท็บคำนวณราคาขาย (CreditRequest/tabs/price-calculation)
// formData: credit-request shape (camelCase) — ยังเป็น any จนกว่าจะผูก useCreditRequestForm
// ═══════════════════════════════════════════════════════════════════════════

export type PriceCalcSetNum = (key: string) => (e: React.ChangeEvent<HTMLInputElement>) => void;

export type PriceCalculationSectionProps = {
  formData: any;
  setField: (key: string, value: unknown) => void;
  setModalOpen?: (key: string, open: boolean) => void;
  setActiveTradeInIndex?: (index: number) => void;
  setNum: PriceCalcSetNum;
  readOnly?: boolean;
  roundOptions?: { value: string; label: string }[];
  handleCalculate?: () => void;
  showUserModal?: boolean;
  setShowUserModal?: (v: boolean) => void;
};
