import { useState, useMemo, useCallback, useRef, useEffect } from 'react';
import type {
  SalesInstallmentContractFormData,
  SalesAccessoryItem,
  SalesInstallmentCollateral,
  SalesInstallmentGuarantor,
} from '@/regionAPI/sl/sl_sales_installment/type';
import {
  calcAccessorySummary,
  findDefaultIdCardAddressType,
  freebiesToAccessories,
  loadVehicleGiftSets,
  matchVehicleGiftSet,
} from '@/regionAPI/sl/sl_sales_shared/utils/accessoryHelpers';
import type { CtmAddressTypeRecord } from '@/regionAPI/ctm/ctm_address_type/types';
import type { PrFreebieRecord } from '@/regionAPI/pr/pr_freebie/types';
import { useDraftStorage } from '@/regionAPI/shared/useDraftStorage';
import { useAuth } from '@/regionAPI/auth/useAuth';

let _gid = 1;
let _cid = 1;

export interface InstallmentContractDraftPayload {
  formData: SalesInstallmentContractFormData;
  guarantors: SalesInstallmentGuarantor[];
  collaterals: SalesInstallmentCollateral[];
}

export const INSTALLMENT_CONTRACT_DRAFT_STORAGE_KEY = 'draft_sl_installment_contract';

export const emptyForm: SalesInstallmentContractFormData = {
  contract_no: '',
  contract_date: new Date().toISOString().split('T')[0] ?? '',
  branch_id: 0,
  booking_no: '',
  quotation_no: '',
  credit_approval_no: '',
  customer_id: '',
  prefix: '',
  first_name: '',
  last_name: '',
  id_card_no: '',
  phone: '',
  address: '',
  salesperson_code: '',
  finance_staff_code: '',
  finance_company: '',
  lease_term_months: 36,
  installment_interval_months: 1,
  monthly_installment: 0,
  down_payment: 0,
  interest_rate: 0,
  tax_rate: 7,
  product_type: '',
  brand: '',
  model: '',
  variant: '',
  color: '',
  size: '',
  chassis_no: '',
  engine_no: '',
  vehicle_status: '',
  vehicle_price: 0,
  vehicle_discount: 0,
  installment_price_with_accessories: 0,
  storefront_price_with_vat: 0,
  net_cash_price: 0,
  delivery_date: '',
  actual_delivery_date: '',
  accessories: [],
  remark: '',
  vatType: 'exclusive',
  printAddress: '',
  license_plate: '',
  payment_method: '',
  warehouse_code: '',
  chassisNo: '',
  down_payment_receipt: '',
  down_payment_receipt_date: '',
  first_monthly_payment: 0,
  last_monthly_payment: 0,
  next_monthly_payment: 0,
  interest_amount: 0,
  first_payment_date: '',
  last_payment_date: '',
  delivery_order_no: '',
  delivery_order_date: '',
  salesperson_name: '',
  collection_zone_code: '',
  collection_zone_name: '',
  collector_code: '',
  collector_name: '',
  inspector_code: '',
  inspector_name: '',
  sales_district: '',
  sales_region: '',
  late_payment_grace_period: 0,
  late_payment_penalty_rate: 0,
  effective_interest_rate: 0,
  effective_interest_rate_monthly: 0,
  hire_purchase_interest_rate_monthly: 0,
  sales_commission: 0,
  sales_activity_code: '',
  sales_activity_name: '',
  referrer_name: '',
  interest_calculation_method: '',
  discount_calculation_method: '',
  external_referrer_commission: 0,
  other_expenses: 0,
  remarks: '',
  paymentItems: [
    { id: Date.now(), paidBy: '', label: '', hasTax: false, amount: 0, discount: 0 },
  ],
};

export const emptyAccessory: Omit<SalesAccessoryItem, 'id'> = {
  code: '',
  name: '',
  is_gift: 'N',
  quantity: 1,
  unit_price: 0,
  discount: 0,
  source: 'internal',
};

export function useInstallmentContractForm(
  items: any[],
  addItem: (data: any) => void,
  updateItem: (id: number, data: any) => void,
  deleteItem: (id: number) => void,
  completeItem: (id: number) => void,
  fireOnTop: (title: string, text: string, icon: 'warning'|'success') => void,
  swalFire: any,
  setViewMode: (mode: 'dashboard'|'contract_form') => void,
  setActiveTab: (tab: any) => void,
  addressTypes: CtmAddressTypeRecord[] = [],
  freebieCatalog: PrFreebieRecord[] = [],
) {
  const { account } = useAuth();
  const userName = account
    ? `${account.acc_fname || ''} ${account.acc_lname || ''}`.trim() || account.acc_user || 'system'
    : 'system';
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formData, setFormData] = useState<SalesInstallmentContractFormData>({ ...emptyForm });
  const [newAcc, setNewAcc] = useState<Omit<SalesAccessoryItem, 'id'>>({ ...emptyAccessory });
  const [selectedG, setSelectedG] = useState<number | null>(null);
  const [selectedC, setSelectedC] = useState<number | null>(null);
  const [guarantors, setGuarantors] = useState<SalesInstallmentGuarantor[]>([]);
  const [collaterals, setCollaterals] = useState<SalesInstallmentCollateral[]>([]);
  const [isTransactionActive, setIsTransactionActive] = useState<boolean>(false);

  const currentDraftIdRef = useRef<string | null>(null);
  const { drafts, saveDraft: saveDraftRecord, loadDraft: loadDraftRecord, deleteDraft } =
    useDraftStorage<InstallmentContractDraftPayload>(INSTALLMENT_CONTRACT_DRAFT_STORAGE_KEY);

  const saveDraft = () => {
    if (!formData.first_name && !formData.last_name) {
      fireOnTop('ไม่สามารถบันทึกร่าง', 'กรุณากรอกชื่อลูกค้าก่อนบันทึกร่าง', 'warning');
      return;
    }
    if (!currentDraftIdRef.current) {
      currentDraftIdRef.current = `draft-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    }
    const customerName = `${formData.first_name || ''} ${formData.last_name || ''}`.trim() || 'ไม่ระบุชื่อ';
    const draftName = `ร่าง: ${formData.contract_no || 'ยังไม่มีเลขที่'} - ${customerName} (${new Date().toLocaleDateString('th-TH')} ${new Date().toLocaleTimeString('th-TH')})`;
    saveDraftRecord(currentDraftIdRef.current, draftName, { formData, guarantors, collaterals }, userName);
    fireOnTop('สำเร็จ', 'บันทึกฉบับร่างเรียบร้อยแล้ว', 'success');
  };

  const loadDraft = (draftId: string) => {
    const draft = loadDraftRecord(draftId);
    if (!draft) return;
    currentDraftIdRef.current = draftId;
    setFormData(draft.payload.formData);
    setGuarantors(draft.payload.guarantors);
    setCollaterals(draft.payload.collaterals);
    setEditingId(null);
    setIsTransactionActive(true);
    fireOnTop('สำเร็จ', 'โหลดข้อมูลฉบับร่างเรียบร้อยแล้ว', 'success');
  };

  // Modal states
  const [modals, setModals] = useState<Record<string, boolean>>({
    chassis: false,
    branch: false,
    customer: false,
    booking: false,
    quotation: false,
    creditApproval: false,
    prefix: false,
    salesperson: false,
    financeStaff: false,
    financeCompany: false,
    leaseTerm: false,
    productType: false,
    vehicleStatus: false,
    printAddress: false,
    customerDetail: false,
    chassisDetail: false,
    guarantorAddress: false,
    accessory: false,
    freebie_set: false,
  });

  const [accessoryModalContext, setAccessoryModalContext] = useState<{ isGift: boolean; type: 'internal' | 'external' }>({
    isGift: false,
    type: 'internal',
  });

  const appliedGiftSetKeyRef = useRef<string>('');

  const setModal = (key: string, val: boolean) => {
    setModals((p) => ({ ...p, [key]: val }));
  };

  const set = (patch: Partial<SalesInstallmentContractFormData>) =>
    setFormData((p) => ({ ...p, ...patch }));

  const setField = <K extends keyof SalesInstallmentContractFormData>(
    field: K,
    value: SalesInstallmentContractFormData[K],
  ) => {
    setFormData((p) => ({ ...p, [field]: value }));
  };

  const paymentItems: any[] = formData.paymentItems ?? [
    { id: Date.now(), paidBy: '', label: '', hasTax: false, amount: 0, discount: 0 },
  ];

  const updatePaymentItem = (idx: number, key: string, val: any) => {
    setField('paymentItems', paymentItems.map((item: any, i: number) => i === idx ? { ...item, [key]: val } : item));
  };

  // ── Computed Totals ──────────────────────────────────────────────────────────
  const accessorySummary = useMemo(
    () => calcAccessorySummary(formData.accessories, formData.tax_rate, formData.paidOnBehalf),
    [formData.accessories, formData.tax_rate, formData.paidOnBehalf],
  );
  const {
    accessoryTotal, giftTotal, giftVat, nonGiftTotal, paidOnBehalf, totalWithGift,
  } = accessorySummary;
  const vehicleNet = formData.vehicle_price - formData.vehicle_discount;
  const grandTotal = vehicleNet + accessoryTotal;

  const applyDefaultPrintAddress = useCallback(() => {
    const defaultType = findDefaultIdCardAddressType(addressTypes);
    if (!defaultType) return;
    setFormData((p) => ({
      ...p,
      printAddress: p.printAddress || String(defaultType.code),
      printAddressLabel: p.printAddressLabel || defaultType.name,
    }));
  }, [addressTypes]);

  useEffect(() => {
    if (addressTypes.length > 0) {
      applyDefaultPrintAddress();
    }
  }, [addressTypes, applyDefaultPrintAddress]);

  useEffect(() => {
    if (!formData.brand || !formData.model || freebieCatalog.length === 0) return;
    const giftKey = `${formData.brand}|${formData.model}`;
    if (appliedGiftSetKeyRef.current === giftKey) return;

    const matchedSet = matchVehicleGiftSet(loadVehicleGiftSets(), formData.brand, formData.model);
    if (!matchedSet?.freebie_ids?.length) return;

    const newItems = freebiesToAccessories(freebieCatalog, matchedSet.freebie_ids).map((item) => ({
      ...item,
      id: Date.now() + Math.random(),
    }));

    if (newItems.length === 0) return;
    appliedGiftSetKeyRef.current = giftKey;
    setFormData((p) => ({ ...p, accessories: [...p.accessories, ...newItems] }));
  }, [formData.brand, formData.model, freebieCatalog]);

  const openAccessoryLookup = (ctx: { isGift: boolean; type: 'internal' | 'external' }) => {
    setAccessoryModalContext(ctx);
    setModal('accessory', true);
  };

  const addAccessoryFromCatalog = (
    row: PrFreebieRecord,
    opts?: { isGift?: boolean; type?: 'internal' | 'external'; forcePending?: boolean },
  ) => {
    const isGift = opts?.isGift ?? accessoryModalContext.isGift;
    const type = opts?.type ?? accessoryModalContext.type;
    const stockRemain = 0;
    const shouldPending = opts?.forcePending || (isGift && stockRemain <= 0);

    setFormData((p) => ({
      ...p,
      accessories: [
        ...p.accessories,
        {
          id: Date.now(),
          code: row.freebie_code,
          name: row.freebie_name,
          is_gift: isGift ? 'Y' : 'N',
          quantity: 1,
          unit_price: Number(row.amount ?? 0),
          discount: 0,
          source: type,
          type,
          stock_remain: stockRemain,
          status: shouldPending ? 'pending' : 'normal',
        },
      ],
    }));
    setModal('accessory', false);
  };

  const applyFreebieSet = (freebieIds: number[]) => {
    const newItems = freebiesToAccessories(freebieCatalog, freebieIds).map((item) => ({
      ...item,
      id: Date.now() + Math.random(),
    }));
    setFormData((p) => ({ ...p, accessories: [...p.accessories, ...newItems] }));
    setModal('freebie_set', false);
  };

  const resetForm = () => {
    appliedGiftSetKeyRef.current = '';
    currentDraftIdRef.current = null;
    setFormData({ ...emptyForm });
    setNewAcc({ ...emptyAccessory });
    setGuarantors([]);
    setCollaterals([]);
    setEditingId(null);
    applyDefaultPrintAddress();
  };

  const updateCollateral = (id: number, key: keyof SalesInstallmentCollateral, val: string) =>
    setCollaterals((p) => p.map((c) => (c.id === id ? { ...c, [key]: val } : c)));

  const updateGuarantor = (id: number, key: keyof SalesInstallmentGuarantor, val: string) =>
    setGuarantors((p) => p.map((g) => (g.id === id ? { ...g, [key]: val } : g)));

  const addCollateral = () => {
    const r: SalesInstallmentCollateral = { id: _cid++, code: '', detail: '', note: '' };
    setCollaterals((p) => [...p, r]);
    setSelectedC(r.id);
  };

  const removeGuarantor = (ids?: number | number[]) => {
    const targetIds = Array.isArray(ids)
      ? ids
      : ids != null
        ? [ids]
        : selectedG !== null
          ? [selectedG]
          : [];
    if (targetIds.length === 0) return;
    setGuarantors((p) => p.filter((g) => !targetIds.includes(g.id)));
    if (selectedG !== null && targetIds.includes(selectedG)) setSelectedG(null);
  };

  const removeCollateral = (ids?: number | number[]) => {
    const targetIds = Array.isArray(ids)
      ? ids
      : ids != null
        ? [ids]
        : selectedC !== null
          ? [selectedC]
          : [];
    if (targetIds.length === 0) return;
    setCollaterals((p) => p.filter((c) => !targetIds.includes(c.id)));
    if (selectedC !== null && targetIds.includes(selectedC)) setSelectedC(null);
  };

  const addGuarantor = () => {
    const r: SalesInstallmentGuarantor = { id: _gid++, code: '', name: '', relation: '' };
    setGuarantors((p) => [...p, r]);
    setSelectedG(r.id);
  };

  const removeAccessory = (id: number) =>
    setFormData((p) => ({ ...p, accessories: p.accessories.filter((a) => a.id !== id) }));

  // ── Open New / Edit ───────────────────────────────────────────────────────────
  const openNew = () => {
    setEditingId(null);
    appliedGiftSetKeyRef.current = '';
    currentDraftIdRef.current = null;
    const defaultType = findDefaultIdCardAddressType(addressTypes);
    setFormData({
      ...emptyForm,
      printAddress: defaultType ? String(defaultType.code) : '',
      printAddressLabel: defaultType ? defaultType.name : '',
    });
    setActiveTab('customer');
    setViewMode('contract_form');
    setIsTransactionActive(true);
  };

  const openEdit = (id: number) => {
    const item = items.find((i) => i.id === id);
    if (!item) return;
    setEditingId(id);
    const { id: _id, status, grand_total, ...rest } = item;
    setFormData(rest);
    setActiveTab('customer');
    setViewMode('contract_form');
    setIsTransactionActive(true);
  };

  const handleSubmit = async () => {
    if (!formData.contract_no || !formData.contract_date || !formData.branch_id) {
      fireOnTop('ข้อมูลไม่ครบ', 'กรุณากรอกข้อมูลให้ครบถ้วน', 'warning'); return;
    }
    if (!formData.first_name || !formData.last_name) {
      fireOnTop('ข้อมูลไม่ครบ', 'กรุณากรอกชื่อ-นามสกุลลูกค้า', 'warning'); return;
    }

    const { showSalesConfirmAlert } = await import('@/utils/alerts/salesConfirmAlert');

    const headerFields = [
      { label: 'สาขา', value: String(formData.branch_id) || '-' },
      { label: 'เลขที่สัญญา', value: formData.contract_no || '-' },
      { label: 'วันที่ทำสัญญา', value: formData.contract_date || '-' },
      { label: 'ชื่อ-นามสกุลลูกค้า', value: (formData.first_name || formData.last_name) ? `${formData.first_name} ${formData.last_name}` : '-' },
      { label: 'พนักงานขาย', value: formData.salesperson_code || '-' },
    ];

    const summaryItems = [
      { label: 'จำนวนงวด (เดือน)', value: Number(formData.lease_term_months || 0) },
      { label: 'ยอดผ่อนต่องวด', value: Number(formData.monthly_installment || 0) },
      { label: 'เงินดาวน์', value: Number(formData.down_payment || 0) },
      { label: 'ยอดจัดไฟแนนซ์ทั้งหมด', value: Number(grandTotal || 0), isTotal: true, colorClass: 'text-indigo-600' }
    ];

    const result = await showSalesConfirmAlert({
      title: editingId ? 'ยืนยันแก้ไขสัญญาเช่าซื้อ' : 'ยืนยันบันทึกสัญญาเช่าซื้อ',
      headerTitle: 'ข้อมูลสัญญาเช่าซื้อ',
      headerFields,
      summaryItems,
      note: 'กรุณาตรวจสอบความถูกต้องของข้อมูลลูกค้าและรายละเอียดสัญญาก่อนยืนยันบันทึก'
    });

    if (result.isConfirmed) {
      if (editingId) {
        updateItem(editingId, formData);
        fireOnTop('สำเร็จ', 'แก้ไขสัญญาเช่าซื้อเรียบร้อย', 'success');
      } else {
        addItem(formData);
        fireOnTop('สำเร็จ', 'บันทึกสัญญาเช่าซื้อเรียบร้อย', 'success');
      }
      setViewMode('dashboard');
    }
  };

  const handleDelete = async (id: number) => {
    const r = await swalFire({
      title: 'ยืนยันการยกเลิก', text: 'ต้องการยกเลิกสัญญาเช่าซื้อนี้?', icon: 'warning',
      showCancelButton: true, confirmButtonColor: '#ef4444', cancelButtonColor: '#6b7280',
      confirmButtonText: 'ยกเลิกสัญญา', cancelButtonText: 'ไม่',
    });
    if (r.isConfirmed) { deleteItem(id); swalFire('ยกเลิกแล้ว', '', 'success'); }
  };

  const handleComplete = async (id: number) => {
    const r = await swalFire({
      title: 'ยืนยันการปิดสัญญา', text: 'ต้องการปิดสัญญาเช่าซื้อนี้?', icon: 'question',
      showCancelButton: true, confirmButtonColor: '#10b981', cancelButtonColor: '#6b7280',
      confirmButtonText: 'ปิดสัญญา', cancelButtonText: 'ยกเลิก',
    });
    if (r.isConfirmed) { completeItem(id); swalFire('สำเร็จ', 'ปิดสัญญาเช่าซื้อเรียบร้อย', 'success'); }
  };

  const addAccessory = (source: 'internal' | 'external') => {
    if (!newAcc.code || !newAcc.name) {
      fireOnTop('ข้อมูลไม่ครบ', 'กรุณากรอกรหัสและชื่ออุปกรณ์', 'warning'); return;
    }
    setFormData((p) => ({ ...p, accessories: [...p.accessories, { ...newAcc, id: Date.now(), source }] }));
    setNewAcc({ ...emptyAccessory });
  };

  return {
    editingId, formData, newAcc, selectedG, selectedC, guarantors, collaterals, modals,
    paymentItems, accessoryTotal, giftTotal, giftVat, nonGiftTotal, paidOnBehalf, totalWithGift, grandTotal,
    set, setField, setModal, setNewAcc,
    updatePaymentItem,
    resetForm, updateCollateral, updateGuarantor, addCollateral, removeCollateral,
    addGuarantor, removeGuarantor, removeAccessory, addAccessory,
    openAccessoryLookup, addAccessoryFromCatalog, applyFreebieSet, accessoryModalContext,
    openEdit, openNew, handleSubmit, handleDelete, handleComplete,
    setSelectedG, setSelectedC, isTransactionActive, setIsTransactionActive,
    drafts, saveDraft, loadDraft, deleteDraft,
  };
}
