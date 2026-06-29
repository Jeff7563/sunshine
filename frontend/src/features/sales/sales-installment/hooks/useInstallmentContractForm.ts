import { useMemo, useState } from 'react';
import type {
  SalesInstallmentContractFormData,
  SalesAccessoryItem,
  SalesInstallmentCollateral,
  SalesInstallmentGuarantor,
} from '../type';

const accessoryGross = (acc: SalesAccessoryItem) =>
  Number(acc.quantity ?? 0) * Number(acc.unit_price ?? 0) - Number(acc.discount ?? 0);

const splitVat = (
  gross: number,
  taxRate: number,
  vatType: 'inclusive' | 'exclusive',
) => {
  if (gross <= 0) return { net: 0, vat: 0, price: 0 };
  if (vatType === 'inclusive') {
    const net = gross / (1 + taxRate / 100);
    return { net, vat: gross - net, price: gross };
  }
  const net = gross;
  const vat = gross * (taxRate / 100);
  return { net, vat, price: gross + vat };
};

let _gid = 1;
let _cid = 1;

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
  vatType: 'inclusive',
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
  late_payment_grace_period: 7,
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
  gift_type: 'I',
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
  setActiveTab: (tab: any) => void
) {
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formData, setFormData] = useState<SalesInstallmentContractFormData>({ ...emptyForm });
  const [newAcc, setNewAcc] = useState<Omit<SalesAccessoryItem, 'id'>>({ ...emptyAccessory });
  const [selectedG, setSelectedG] = useState<number | null>(null);
  const [selectedC, setSelectedC] = useState<number | null>(null);
  const [selectedAccessoryId, setSelectedAccessoryId] = useState<number | null>(null);
  const [guarantors, setGuarantors] = useState<SalesInstallmentGuarantor[]>([]);
  const [collaterals, setCollaterals] = useState<SalesInstallmentCollateral[]>([]);
  const [isTransactionActive, setIsTransactionActive] = useState<boolean>(false);

  // Modal states
  const [modals, setModals] = useState<Record<string, boolean>>({
    chassis: false, branch: false, customer: false, booking: false, quotation: false,
    creditApproval: false, prefix: false, salesperson: false, financeStaff: false,
    financeCompany: false, leaseTerm: false, productType: false, vehicleStatus: false,
    collectionZone: false, collector: false, inspector: false, salesActivity: false,
  });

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
  const accessorySummary = useMemo(() => {
    const taxRate = formData.tax_rate ?? 7;
    const vatType = formData.vatType ?? 'inclusive';
    let giftNet = 0;
    let giftVat = 0;
    let giftPrice = 0;
    let equipmentNet = 0;
    let equipmentVat = 0;
    let equipmentPrice = 0;
    let accessoryTotal = 0;

    for (const acc of formData.accessories) {
      const gross = accessoryGross(acc);
      accessoryTotal += gross;
      const { net, vat, price } = splitVat(gross, taxRate, vatType);
      if (acc.is_gift === 'Y') {
        giftNet += net;
        giftVat += vat;
        giftPrice += price;
      } else {
        equipmentNet += net;
        equipmentVat += vat;
        equipmentPrice += price;
      }
    }

    return {
      accessoryTotal,
      giftNet,
      giftVat,
      giftPrice,
      equipmentNet,
      equipmentVat,
      equipmentPrice,
      totalDiscountAndGift: giftPrice,
    };
  }, [formData.accessories, formData.tax_rate, formData.vatType]);

  const accessoryTotal = accessorySummary.accessoryTotal;
  const vehicleNet = formData.vehicle_price - formData.vehicle_discount;
  const grandTotal = vehicleNet + accessoryTotal;

  // ── Helpers ──────────────────────────────────────────────────────────────────
  const resetForm = () => {
    setFormData({ ...emptyForm });
    setNewAcc({ ...emptyAccessory });
    setGuarantors([]);
    setCollaterals([]);
    setSelectedAccessoryId(null);
    setEditingId(null);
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

  const removeGuarantor = () => {
    if (selectedG === null) return;
    setGuarantors((p) => p.filter((g) => g.id !== selectedG));
    setSelectedG(null);
  };

  const removeCollateral = () => {
    if (selectedC === null) return;
    setCollaterals((p) => p.filter((c) => c.id !== selectedC));
    setSelectedC(null);
  };

  const addGuarantor = () => {
    const r: SalesInstallmentGuarantor = { id: _gid++, code: '', name: '', relation: '' };
    setGuarantors((p) => [...p, r]);
    setSelectedG(r.id);
  };

  const removeAccessory = (id: number) => {
    setFormData((p) => ({ ...p, accessories: p.accessories.filter((a) => a.id !== id) }));
    setSelectedAccessoryId((prev) => (prev === id ? null : prev));
  };

  const removeSelectedAccessory = () => {
    if (selectedAccessoryId === null) {
      fireOnTop('ไม่ได้เลือกรายการ', 'กรุณาเลือกรายการที่ต้องการลบ', 'warning');
      return;
    }
    removeAccessory(selectedAccessoryId);
  };

  // ── Open New / Edit ───────────────────────────────────────────────────────────
  const openNew = () => {
    setEditingId(null);
    setFormData({ ...emptyForm });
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

    const { showSalesConfirmAlert } = await import('@/utils/salesConfirmAlert.tsx');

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
    const row: SalesAccessoryItem = {
      ...emptyAccessory,
      id: Date.now(),
      source,
      gift_type: source === 'internal' ? 'I' : 'E',
    };
    setFormData((p) => ({ ...p, accessories: [...p.accessories, row] }));
    setSelectedAccessoryId(row.id);
  };

  return {
    editingId, formData, newAcc, selectedG, selectedC, selectedAccessoryId, guarantors, collaterals, modals,
    paymentItems, accessoryTotal, accessorySummary, grandTotal,
    set, setField, setModal, setNewAcc, setSelectedAccessoryId,
    updatePaymentItem,
    resetForm, updateCollateral, updateGuarantor, addCollateral, removeCollateral,
    addGuarantor, removeGuarantor, removeAccessory, removeSelectedAccessory, addAccessory,
    openEdit, openNew, handleSubmit, handleDelete, handleComplete,
    setSelectedG, setSelectedC, isTransactionActive, setIsTransactionActive
  };
}
