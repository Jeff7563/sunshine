/**
 * contractFormTypes.ts — UI prop types ของ sales-installment (type-only, ไม่มี runtime)
 *
 * หน้าที่:
 *   รวม type ของ props ที่ page/hook ส่งลง component ลูก (ฟอร์ม + แท็บ + section)
 *   ให้ tab ต่าง ๆ ใช้ type ชุดเดียวกัน ไม่ต้องประกาศซ้ำ และ type-check ได้ตอน refactor
 *
 * ไฟล์นี้ไม่ใช่:
 *   - API / domain types → อยู่ที่ regionAPI/sl/sl_sales_installment/type
 *   - form state / business logic → อยู่ที่ useInstallmentContractForm + InstallmentContractPageShell
 *
 * แยก 2 ชุดชัดเจน — คนละฟอร์ม คนละ shape อย่าสลับใช้ข้าม workflow:
 *   1) Contract form     → InstallmentContractFormProps (snake_case, ทำสัญญาเช่าซื้อ)
 *   2) Credit / price calc → PriceCalculationSectionProps (camelCase, คำนวณราคาขาย)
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
// 1) Contract form — หน้าทำสัญญาเช่าซื้อ / hire-purchase (SalesInstallmentContract)
//
// ใช้โดย: InstallmentContractForm + tabs (Customer / Vehicle / Conditions / …)
// formData: SalesInstallmentContractFormData จาก regionAPI (snake_case)
// setters / totals / lookup: มาจาก useInstallmentContractForm + page shell
// ═══════════════════════════════════════════════════════════════════════════

/** แถว lookup แบบ code + name (เขตเก็บเงิน, พนักงานเก็บ, เซลล์, ฯลฯ) */
export type CodeNameRow = { code: string; name: string };

/** แถวลูกค้าสำหรับ modal เลือกลูกค้า */
export type CustomerLookupRow = {
  customerCode: string;
  customerName: string;
  prefix?: string;
  firstName?: string;
  lastName?: string;
  phone?: string;
};

export type ContractPaymentItem = SalesInstallmentContractFormData['paymentItems'][number];

/** อัปเดตหลาย field พร้อมกัน (partial patch) */
export type ContractFormSet = (patch: Partial<SalesInstallmentContractFormData>) => void;
/** อัปเดตทีละ field แบบ type-safe ตาม key ของ formData */
export type ContractFormSetField = <K extends keyof SalesInstallmentContractFormData>(
  field: K,
  value: SalesInstallmentContractFormData[K],
) => void;
export type ContractSetModal = (key: string, open: boolean) => void;
export type ContractOpenAccessoryLookup = (ctx: {
  isGift: boolean;
  type: 'internal' | 'external';
}) => void;

/**
 * Props รวมของฟอร์มสัญญาเช่าซื้อ — ส่งจาก page shell ลง InstallmentContractForm
 * แล้วกระจายต่อไปยังแต่ละ tab; เพิ่ม field ใหม่ที่นี่ก่อน แล้วค่อยต่อที่ tab ที่เกี่ยวข้อง
 */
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
  bookingLookupData?: { booking_no?: string }[];
  creditLookupData?: { credit_approval_no?: string }[];
  collectionZoneLookupData?: CodeNameRow[];
  collectorLookupData?: CodeNameRow[];
  inspectorLookupData?: CodeNameRow[];
  salespersonCodeNameLookupData?: CodeNameRow[];
  salesActivityLookupData?: CodeNameRow[];
};

/** re-export ให้ tab import จากที่เดียว ไม่ต้องไล่ไป regionAPI โดยตรง */
export type { SalesAccessoryItem, SalesInstallmentContractFormData };

// ═══════════════════════════════════════════════════════════════════════════
// 2) Credit request — แท็บคำนวณราคาขาย (CreditRequest/tabs/price-calculation)
//
// คนละ workflow กับสัญญาเช่าซื้อด้านบน — อย่าเอา InstallmentContractFormProps มาใช้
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
