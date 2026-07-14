// Hook: useSalesOrder
// คำอธิบาย: บริหาร state และ logic ของฟอร์มการขายสด
// - ให้การจัดการฟิลด์, อุปกรณ์, ของขวัญ, รายการชำระเงิน และรายการทั้งหมด
// - คืนค่า helper functions สำหรับการเพิ่ม/แก้ไข/ลบ/ปิดการขาย

import { useMemo, useRef, useState } from 'react';
import type {
  SalesAccessoryItem,
  SalesOrderFormData,
  SalesOrderGiftItem,
  SalesOrderSummary,
} from '../types';
import { useDraftStorage } from '@/regionAPI/shared/useDraftStorage';
import { useAuth } from '@/regionAPI/auth/useAuth';
import { Alert } from '@/utils/alerts/sweetalert';

export interface SalesOrderDraftPayload {
  formData: SalesOrderFormData;
}

export const SALES_ORDER_DRAFT_STORAGE_KEY = 'draft_sl_sales_order';

// --- Types ---------------------------------------------------------------------

export type SalesOrderStatus = 'pending' | 'completed' | 'cancelled';

export type SalesOrderListItem = SalesOrderFormData & {
  id: number;
  status: SalesOrderStatus;
  netVehiclePrice: number;
  accessoryTotal: number;
  grand_total: number;
  balance: number;
  created_at: string;
  updated_at?: string;
};

// --- Constants -----------------------------------------------------------------

type GiftMasterItem = {
  id: string;
  nameTh: string;
  group: number;
};

const ALL_GIFT_ITEMS: GiftMasterItem[] = [];

const UI_GIFTS: SalesOrderGiftItem[] = ALL_GIFT_ITEMS
  .filter(item => item.group === 2)
  .map(item => ({
    id: Number(item.id.replace('GF-', '')),
    name: item.nameTh,
    quantity: 1,
    unitPrice: 0
  }));

const INITIAL_FORM: SalesOrderFormData = {
  // -- ?????? --
  saleDocumentNo: '',
  contractDate: new Date().toISOString().split('T')[0] ?? '',
  salesDate: new Date().toISOString().split('T')[0] ?? '',
  bookingNo: '',
  quotationNo: '',
  creditApprovalNo: '',
  approvalNo: '',
  invoiceNumber: '',
  invoiceDate: '',
  taxInvoiceNo: '',

  taxInvoiceDate: '',
  releaseDocumentNo: '',
  releaseNo: '',
  releaseDate: '',
  debitNoteNo: '',
  debitNoteAmount: 0,
  debitNoteDate: '',
  creditNoteAmount: 0,
  prorateDocumentNo: '',
  proratePolicyNo: '',
  insuranceDocumentNo: '',
  insurancePolicyNo: '',

  // -- ???? / ??????? --
  branch_id: 0,
  salesPersonId: '',
  salesPersonName: '',
  salespersonId: '',
  salespersonName: '',
  salespersonCommission: 0,
  externalCommission: 0,
  commission: 0,

  // -- ?????? --
  customerId: '',
  customerCode: '',
  customerName: '',
  customerPhone: '',
  prefix: '',
  firstName: '',
  lastName: '',

  // -- ?????? --
  productCode: '',
  productName: '',
  chassisNo: '',
  licensePlate: '',
  color: '',

  // -- ???? --
  vehiclePrice: 0,
  discount: 0,
  cashDiscount: 0,
  downPayment: 0,
  vatRate: 7,
  paidAmount: 0,
  creditTerm: 0,
  dueDate: '',

  // -- ???????????? --
  saleType: 'cash',
  vatType: 'include',
  paymentMethod: '',
  printAddress: '1',

  // -- ?????? / ?.?.? --
  hasInsurance: false,
  insurancePremium: 0,
  insuranceAmount: 0,
  insuranceCost: 0,
  hasCompulsory: false,
  compulsoryPremium: 0,
  prorateAmount: 0,
  prorateCost: 0,

  // -- ??????? / ?????? --
  salesActivity: '',
  referrer: '',
  referrerId: '',
  referrerName: '',
  referrerCommission: 0,
  giftValue: 0,
  otherExpenses: 0,
  remark: '',
  otherNotes: '',

  // -- ????????? --
  idCardReceived: false,
  contractSigned: false,

  // -- ?????? --
  accessories: [],
  gifts: UI_GIFTS,
  paymentItems: [],

  // -- ????? --
  order_type: '',
  order_code: '',
  order_date: '',
  first_name: '',
  last_name: '',
  brand: '',
  model: '',
  variant: '',
  color_name: '',
  size: '',
  grand_total: 0,
  salesperson_code: '',

  // -- ????????? --
  booking_code: '',
  booking_date: '',



};

// --- Helpers -------------------------------------------------------------------

const calcAccessoryTotal = (accessories: SalesAccessoryItem[]): number =>
  (accessories ?? []).reduce(
    (sum, a) => sum + (a.unit_price * a.quantity - a.discount),
    0,
  );

const calcPaymentTotal = (paymentItems: any[]): number =>
  (paymentItems ?? []).reduce(
    (sum, item) => sum + ((item.amount ?? 0) - (item.discount ?? 0)),
    0,
  );

const mapToListItem = (
  payload: SalesOrderFormData,
  id: number,
  status: SalesOrderStatus,
  existingCreatedAt?: string,
): SalesOrderListItem => {
  const accessoryTotal = calcAccessoryTotal(payload.accessories);
  const netVehiclePrice = (payload.vehiclePrice ?? 0) + accessoryTotal - (payload.cashDiscount ?? 0);
  const grand_total = netVehiclePrice;
  const paidFromItems = calcPaymentTotal(payload.paymentItems);
  const balance = Math.max(grand_total - paidFromItems, 0);

  return {
    ...payload,
    id,
    status,
    accessoryTotal,
    netVehiclePrice,
    grand_total,
    balance,
    created_at: existingCreatedAt ?? new Date().toISOString(),
    updated_at: existingCreatedAt ? new Date().toISOString() : undefined,
  };
};

const makeEmptyPaymentItem = () => ({
  id: Date.now(),
  paidBy: '',
  label: '',
  hasTax: false,
  amount: 0,
  discount: 0,
});

// ------------------------------------------------------------------------------
// HOOK
// ------------------------------------------------------------------------------

export const useSalesOrder = (draftStorageKey?: string) => {
  const { account } = useAuth();
  const userName = account
    ? `${account.acc_fname || ''} ${account.acc_lname || ''}`.trim() || account.acc_user || 'system'
    : 'system';

  const [formData, setFormData] = useState<SalesOrderFormData>({
    ...INITIAL_FORM,
    paymentItems: [makeEmptyPaymentItem()],
  });

  const [items, setItems] = useState<SalesOrderListItem[]>([]);

  const currentDraftIdRef = useRef<string | null>(null);
  // hooks can't be called conditionally — fall back to an unused key when the caller opts out of drafts.
  const draftStorage = useDraftStorage<SalesOrderDraftPayload>(draftStorageKey ?? 'draft_sl_sales_order_unused');

  const saveDraft = () => {
    if (!draftStorageKey) return;
    if (!formData.firstName || !formData.lastName) {
      Alert.warning('ไม่สามารถบันทึกร่าง', 'กรุณากรอกชื่อ-นามสกุลลูกค้าก่อนบันทึกร่าง');
      return;
    }
    if (!currentDraftIdRef.current) {
      currentDraftIdRef.current = `draft-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    }
    const customerName = `${formData.firstName} ${formData.lastName}`.trim();
    const draftName = `ร่าง: ${formData.saleDocumentNo || 'ยังไม่มีเลขที่'} - ${customerName} (${new Date().toLocaleDateString('th-TH')} ${new Date().toLocaleTimeString('th-TH')})`;
    draftStorage.saveDraft(currentDraftIdRef.current, draftName, { formData }, userName);
    Alert.success('สำเร็จ', 'บันทึกฉบับร่างเรียบร้อยแล้ว');
  };

  const loadDraft = (draftId: string) => {
    const draft = draftStorage.loadDraft(draftId);
    if (!draft) return;
    currentDraftIdRef.current = draftId;
    setFormData(draft.payload.formData);
  };

  // -- Summary (derived) --------------------------------------------------------

  const summary = useMemo<SalesOrderSummary>(() => {
    const giftTotal = (formData.gifts ?? []).reduce(
      (sum, item) => sum + item.quantity * item.unitPrice,
      0,
    );
    const accessoryTotal = calcAccessoryTotal(formData.accessories);
    const netVehiclePrice =
      (formData.vehiclePrice ?? 0) + accessoryTotal - (formData.cashDiscount ?? 0) - (formData.discount ?? 0);
    const insuranceTotal =
      (formData.hasInsurance ? (formData.insurancePremium ?? 0) : 0) +
      (formData.hasCompulsory ? (formData.compulsoryPremium ?? 0) : 0);
    const totalDue = netVehiclePrice + giftTotal + insuranceTotal;
    const paidFromItems = calcPaymentTotal(formData.paymentItems);
    const balance = Math.max(totalDue - paidFromItems, 0);

    return { giftTotal, netVehiclePrice, insuranceTotal, totalDue, balance };
  }, [formData]);

  // -- Form Field Setter --------------------------------------------------------

  const setField = <K extends keyof SalesOrderFormData>(
    key: K,
    value: SalesOrderFormData[K],
  ) => {
    setFormData((prev) => ({ ...prev, [key]: value }));
  };

  // -- Gift Items ---------------------------------------------------------------

  const addGiftItem = () => {
    setFormData((prev) => ({
      ...prev,
      gifts: [...(prev.gifts ?? []), { id: Date.now(), name: '', quantity: 1, unitPrice: 0 }],
    }));
  };

  const setGiftItem = (id: number, patch: Partial<Omit<SalesOrderGiftItem, 'id'>>) => {
    setFormData((prev) => ({
      ...prev,
      gifts: (prev.gifts ?? []).map((g) => (g.id === id ? { ...g, ...patch } : g)),
    }));
  };

  const removeGiftItem = (id: number) => {
    setFormData((prev) => ({
      ...prev,
      gifts: (prev.gifts ?? []).filter((g) => g.id !== id),
    }));
  };

  // -- Accessories --------------------------------------------------------------

  const addAccessory = (item: Omit<SalesAccessoryItem, 'id'>) => {
    setFormData((prev) => ({
      ...prev,
      accessories: [...(prev.accessories ?? []), { ...item, id: Date.now() }],
    }));
  };

  const removeAccessory = (id: number) => {
    setFormData((prev) => ({
      ...prev,
      accessories: (prev.accessories ?? []).filter((a) => a.id !== id),
    }));
  };

  // -- Payment Items ------------------------------------------------------------

  const addPaymentItem = () => {
    setFormData((prev) => ({
      ...prev,
      paymentItems: [...(prev.paymentItems ?? []), makeEmptyPaymentItem()],
    }));
  };

  const updatePaymentItem = (idx: number, patch: Partial<(typeof formData.paymentItems)[number]>) => {
    setFormData((prev) => ({
      ...prev,
      paymentItems: (prev.paymentItems ?? []).map((item, i) =>
        i === idx ? { ...item, ...patch } : item,
      ),
    }));
  };

  const removePaymentItem = (idx: number) => {
    setFormData((prev) => ({
      ...prev,
      paymentItems: (prev.paymentItems ?? []).filter((_, i) => i !== idx),
    }));
  };

  // -- Form Actions -------------------------------------------------------------

  const resetForm = () => {
    currentDraftIdRef.current = null;
    setFormData({ ...INITIAL_FORM, paymentItems: [makeEmptyPaymentItem()] });
  };

  const submitOrder = (): SalesOrderFormData => ({ ...formData });

  // -- List CRUD ----------------------------------------------------------------

  const addItem = (payload: SalesOrderFormData) => {
    setItems((prev) => [...prev, mapToListItem(payload, Date.now(), 'pending')]);
  };

  const updateItem = (id: number, payload: SalesOrderFormData) => {
    setItems((prev) =>
      prev.map((item) =>
        item.id === id
          ? mapToListItem(payload, id, item.status, item.created_at)
          : item,
      ),
    );
  };

  const deleteItem = (id: number) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
  };

  const completeItem = (id: number) => {
    setItems((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, status: 'completed', updated_at: new Date().toISOString() } : item,
      ),
    );
  };

  const cancelItem = (id: number) => {
    setItems((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, status: 'cancelled', updated_at: new Date().toISOString() } : item,
      ),
    );
  };

  // -- Return -------------------------------------------------------------------

  return {
    // state
    formData,
    summary,
    items,
    // form
    setField,
    resetForm,
    submitOrder,
    // gifts
    addGiftItem,
    setGiftItem,
    removeGiftItem,
    // accessories
    addAccessory,
    removeAccessory,
    // payment items
    addPaymentItem,
    updatePaymentItem,
    removePaymentItem,
    // list CRUD
    addItem,
    updateItem,
    deleteItem,
    completeItem,
    cancelItem,
    // drafts
    drafts: draftStorage.drafts,
    saveDraft,
    loadDraft,
    deleteDraft: draftStorage.deleteDraft,
  };
};
