// RegionAPI: Hook layer
// File: sales\sales_booking\hook.ts
// Purpose: Wrap API calls with React state and convenient form/list helpers.

import { useState, useMemo } from 'react';
import type { SalesBookingFormData, SalesBookingItem, SalesBookingAccessoryItem, CustomerDetailInfo } from './types';
import { Alert } from '@/utils/sweetalert';
import { useCurrentBranch, useCurrentUser } from '@/regionAPI/auth/hook';
import { docSetDocumentPrefixAPI } from '@/regionAPI/doc/doc_set_document_prefixes';
import { generateDocNo } from '@/regionAPI/doc/doc_set_document_prefixes/generateDocNo';

// ── Constants ────────────────────────────────────────────────────────────────

export const emptyAccessory: Omit<SalesBookingAccessoryItem, 'id'> = {
  code: '',
  name: '',
  is_gift: 'N',
  quantity: 1,
  unit_price: 0,
  discount: 0,
  source: 'internal',
};

const emptyCustomerDetail: CustomerDetailInfo = {
  firstName: '',
  lastName: '',
  phone: '',
  address: '',
};

const emptyForm = (): SalesBookingFormData => ({
  booking_code: '',
  booking_date: new Date().toISOString().slice(0, 10),
  branch_id: 0,
  branch_code: '',
  branch_name: '',
  customer_id: '',
  quotation_no: '',
  credit_approval_no: '',
  prefix: '',
  first_name: '',
  last_name: '',
  booker_code: '',
  salesperson_code: '',
  tax_rate: 7,
  product_type: '',
  vehicle_brand: '',
  vehicle_model: '',
  warehouse_code: '',
  vehicle_style: '',
  brand: '',
  model: '',
  variant: '',
  color: '',
  size: '',
  vehicle_status: '',
  vehicle_price: 0,
  vehicle_discount: 0,
  accessories: [],
  remark: '',
  po_no: '',
  proratePolicyNo: '',
  invoice_no: '',
  invoice_date: '',
  tax_invoice_no: '',
  tax_invoice_date: '',
  refund_number: '',
  deposit_refund_date: '',
  deposit_refund_no: '',
  debt_reduction_number: '',
  debt_reduction_date: '',
  cn_booking_no: '',
  cn_booking_date: '',
  total_price: 0,
  total_price_vat: 0,
  standard_price: 0,
  booking_date_succeed: '',
  sale_code: '',
  vehicle: { brand_name: '', model_name: '', color_name: '', chassis_no: '', year: '' },
  salesperson: '',
  sale_date: '',
  sale_price: 0,
  discount: 0,
  net_price: 0,
  payment_type: 'cash',
  finance_amount: 0,
});

const generateBookingCode = (existingCodes: string[], branchCode: string): string => {
  const now = new Date(new Date().toLocaleString('en-US', { timeZone: 'Asia/Bangkok' }));
  const buddhistYear = now.getFullYear() + 543;
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  const prefix = `${branchCode || 'BK'}-${buddhistYear}-${month}-${day}-`;
  const escaped = prefix.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const used = new Set(existingCodes.filter(Boolean));
  const seqs = existingCodes
    .map((code) => { const m = code.match(new RegExp(`^${escaped}(\\d+)$`)); return m ? Number(m[1]) : 0; })
    .filter((seq) => Number.isFinite(seq));
  let nextSeq = (seqs.length ? Math.max(...seqs) : 0) + 1;
  let candidate = `${prefix}${String(nextSeq).padStart(4, '0')}`;
  while (used.has(candidate)) { nextSeq += 1; candidate = `${prefix}${String(nextSeq).padStart(4, '0')}`; }
  return candidate;
};

const generateCreditApprovalNo = (existingCodes: string[], branchCode: string, docCode: string): string =>
  generateDocNo(existingCodes, branchCode, docCode);

const calcTotals = (form: SalesBookingFormData) => {
  const vehicle_net = form.vehicle_price - form.vehicle_discount;
  const accessory_total = form.accessories.reduce((sum, a) => sum + (a.unit_price * a.quantity - a.discount), 0);
  return { vehicle_net, accessory_total, grand_total: vehicle_net + accessory_total };
};

// ── useSalesBooking ──────────────────────────────────────────────────────────

export const useSalesBooking = () => {
  const [items, setItems] = useState<SalesBookingItem[]>([]);
  const [searchTerm, setSearchTerm] = useState('');

  const filteredItems = useMemo(() => {
    const lower = searchTerm.toLowerCase();
    return items.filter((item) =>
      item.booking_code.toLowerCase().includes(lower) ||
      item.first_name.toLowerCase().includes(lower) ||
      item.last_name.toLowerCase().includes(lower) ||
      item.salesperson_code?.toLowerCase().includes(lower) ||
      item.vehicle?.chassis_no?.toLowerCase().includes(lower) ||
      item.sale_code?.toLowerCase().includes(lower),
    );
  }, [items, searchTerm]);

  const addItem = (form: SalesBookingFormData) => {
    setItems((prev) => [
      { ...form, ...calcTotals(form), id: Date.now(), status: 'pending', created_at: new Date().toISOString() },
      ...prev,
    ]);
  };

  const updateItem = (id: number, form: SalesBookingFormData) => {
    setItems((prev) =>
      prev.map((item) => item.id === id ? { ...item, ...form, ...calcTotals(form), updated_at: new Date().toISOString() } : item),
    );
  };

  const deleteItem = (id: number) => {
    setItems((prev) => prev.map((item) => (item.id === id ? { ...item, status: 'cancelled' as const } : item)));
  };

  const completeItem = (id: number) => {
    setItems((prev) => prev.map((item) => (item.id === id ? { ...item, status: 'completed' as const } : item)));
  };

  return { items, filteredItems, searchTerm, setSearchTerm, addItem, updateItem, deleteItem, completeItem };
};

// ── useSalesBookingForm ──────────────────────────────────────────────────────

export const useSalesBookingForm = (
  items: SalesBookingItem[],
  addItem: (data: SalesBookingFormData) => void,
  updateItem: (id: number, data: SalesBookingFormData) => void,
  deleteItem: (id: number) => void,
  completeItem: (id: number) => void,
  setActiveTab: (tab: 'booker_details' | 'accessories' | 'vehicle_details') => void,
) => {
  const { branch_id, branch_code, branch_name } = useCurrentBranch();
  const currentUser = useCurrentUser();
  const currentUserCode = currentUser?.acc_user ?? '';
  const [editingId, setEditingId] = useState<number | null>(null);
  const [isTransactionActive, setIsTransactionActive] = useState(false);
  const [formData, setFormData] = useState<SalesBookingFormData>(emptyForm());
  const [newAcc, setNewAcc] = useState<Omit<SalesBookingAccessoryItem, 'id'>>({ ...emptyAccessory });
  const [customerDetailOpen, setCustomerDetailOpen] = useState(false);
  const [customerDetail, setCustomerDetail] = useState<CustomerDetailInfo>({ ...emptyCustomerDetail });

  const [modals, setModals] = useState<Record<string, boolean>>({
    branch: false, customer: false, quotation: false, creditApproval: false,
    prefix: false, booker: false, salesperson: false, productType: false,
    vehicleStatus: false, vehicleModel: false, vehicleBrand: false, warehouse: false,
    size: false, vehicleStyle: false, color: false, variant: false, po: false, external_work: false,
  });

  const setModal = (key: string, val: boolean) => setModals((p) => ({ ...p, [key]: val }));
  const set = (patch: Partial<SalesBookingFormData>) => setFormData((p) => ({ ...p, ...patch }));

  const vehicleNet = formData.vehicle_price - formData.vehicle_discount;
  const accessoryTotal = formData.accessories.reduce((sum, a) => sum + (a.unit_price * a.quantity - a.discount), 0);
  const giftTotal = formData.accessories.filter((a) => a.is_gift === 'Y').reduce((s, a) => s + (a.unit_price * a.quantity - a.discount), 0);
  const nonGiftTotal = formData.accessories.filter((a) => a.is_gift !== 'Y').reduce((s, a) => s + (a.unit_price * a.quantity - a.discount), 0);
  const giftVat = giftTotal * (formData.tax_rate / 100);
  const paidOnBehalf = nonGiftTotal;
  const totalWithGift = giftTotal + nonGiftTotal;
  const grandTotal = vehicleNet + accessoryTotal;

  const resetForm = () => {
    setFormData(emptyForm());
    setNewAcc({ ...emptyAccessory });
    setEditingId(null);
    setIsTransactionActive(false);
  };

  const openCustomerDetailPopup = () => {
    setCustomerDetail((prev) => ({ ...prev, firstName: formData.first_name ?? '', lastName: formData.last_name ?? '' }));
    setCustomerDetailOpen(true);
  };

  const handleNew = () => {
    const startNew = async () => {
      console.log('[handleNew] branch_id:', branch_id, 'branch_code:', branch_code, 'branch_name:', branch_name);
      const nextCode = generateBookingCode(items.map((item) => item.booking_code), branch_code ?? '');

      let nextCreditNo = '';
      try {
        const prefix = await docSetDocumentPrefixAPI.getByPurpose('credit_approval');
        nextCreditNo = generateCreditApprovalNo(items.map((item) => item.credit_approval_no ?? ''), branch_code ?? '', prefix.doc_code);
      } catch {
        Alert.error('ไม่พบ prefix สำหรับใบอนุมัติสินเชื่อ', 'กรุณาไปตั้งค่าที่ Prefix Doc OS ก่อน');
        return;
      }

      let nextTaxInvoiceNo = '';
      try {
        const p = await docSetDocumentPrefixAPI.getByPurpose('tax_invoice');
        nextTaxInvoiceNo = generateDocNo(items.map((i) => i.tax_invoice_no ?? ''), branch_code ?? '', p.doc_code);
      } catch { /* ไม่ block */ }

      let nextDepositRefundNo = '';
      try {
        const p = await docSetDocumentPrefixAPI.getByPurpose('deposit_refund');
        nextDepositRefundNo = generateDocNo(items.map((i) => i.deposit_refund_no ?? ''), branch_code ?? '', p.doc_code);
      } catch { /* ไม่ block */ }

      let nextCnBookingNo = '';
      try {
        const p = await docSetDocumentPrefixAPI.getByPurpose('debt_reduction');
        nextCnBookingNo = generateDocNo(items.map((i) => i.cn_booking_no ?? ''), branch_code ?? '', p.doc_code);
      } catch { /* ไม่ block */ }

      resetForm();
      setFormData((prev) => ({
        ...prev,
        booking_code: nextCode,
        credit_approval_no: nextCreditNo,
        tax_invoice_no: nextTaxInvoiceNo,
        deposit_refund_no: nextDepositRefundNo,
        cn_booking_no: nextCnBookingNo,
        branch_id: branch_id ?? 0,
        branch_code: branch_code ?? '',
        branch_name: branch_name ?? '',
        booker_code: currentUserCode,
        salesperson_code: currentUserCode,
      }));
      setActiveTab('booker_details');
      setIsTransactionActive(true);
    };

    if (isTransactionActive || editingId) {
      Alert.confirm('ยกเลิกรายการ?', 'คุณต้องการยกเลิกการทำรายการนี้ใช่หรือไม่? ข้อมูลที่กรอกไว้จะถูกล้างทั้งหมด').then((r: any) => {
        if (r.isConfirmed) { resetForm(); setIsTransactionActive(false); setActiveTab('booker_details'); }
      });
      return;
    }
    startNew();
  };

  const openEdit = (id: number) => {
    const item = items.find((i) => i.id === id);
    if (!item) return;
    setEditingId(id);
    setIsTransactionActive(true);
    const { id: _id, status, ...rest } = item;
    setFormData(rest as SalesBookingFormData);
    setActiveTab('booker_details');
  };

  const handleSubmit = async () => {
    if (!formData.booking_code || !formData.booking_date || !formData.branch_id) {
      Alert.error('ข้อมูลไม่ครบ', 'กรุณากรอกข้อมูลสาขา วันที่ และเลขใบจอง'); return;
    }
    if (!formData.first_name || !formData.last_name) {
      Alert.error('ข้อมูลไม่ครบ', 'กรุณากรอกชื่อ-นามสกุลลูกค้า'); return;
    }

    const { showSalesConfirmAlert } = await import('@/utils/salesConfirmAlert.tsx');

    const result = await showSalesConfirmAlert({
      headerTitle: 'ยืนยันบันทึกใบจอง',
      headerFields: [
        { label: 'เลขใบจอง / วันที่', value: `${formData.booking_code || '-'} (${formData.booking_date || '-'})` },
        { label: 'รหัสสาขาที่รับจอง', value: String(formData.branch_id) },
        { label: 'ชื่อลูกค้า', value: `${formData.prefix || ''}${formData.first_name || ''} ${formData.last_name || ''}` },
        { label: 'เบอร์โทร', value: '-' },
        { label: 'ประเภทการขาย', value: formData.payment_type || '-' },
        { label: 'เซลส์', value: formData.salesperson_code || '-' },
        { label: 'หมายเหตุ', value: formData.remark || '-', fullWidth: true },
      ],
      tables: [
        {
          title: 'ข้อมูลรถที่จอง',
          columns: [
            { header: 'รุ่น', accessor: 'model', align: 'left' as const },
            { header: 'สี', accessor: 'color', align: 'left' as const },
            { header: 'ราคารถ', accessor: 'price', align: 'right' as const },
          ],
          data: [{ model: formData.vehicle_model || '-', color: formData.color || '-', price: (formData.vehicle_price || 0).toLocaleString('th-TH', { minimumFractionDigits: 2 }) }],
        },
        ...(formData.accessories.length > 0 ? [{
          title: 'ของแถม / อุปกรณ์ตกแต่ง',
          columns: [
            { header: 'รายการ', accessor: 'name', align: 'left' as const },
            { header: 'จำนวน', accessor: 'qty', align: 'center' as const },
            { header: 'ราคา', accessor: 'price', align: 'right' as const },
          ],
          data: formData.accessories.map((a) => ({ name: a.name || '-', qty: a.quantity || 1, price: (a.unit_price || 0).toLocaleString('th-TH', { minimumFractionDigits: 2 }) })),
        }] : []),
      ],
      summaryItems: [
        { label: 'ราคารถสุทธิ:', value: vehicleNet },
        { label: 'รวมราคาของแถม:', value: giftTotal },
        { label: 'ยอดรวมสุทธิ (ราคารถสุทธิ + ของแถมที่ชำระเงิน):', value: totalWithGift, isTotal: true, colorClass: 'text-primary-600' },
      ],
      note: 'กรุณาตรวจสอบชื่อลูกค้า รุ่นรถ และยอดรวมสุทธิให้ถูกต้องก่อนยืนยันการทำรายการ',
    });

    if (!result.isConfirmed) return;

    if (editingId) {
      updateItem(editingId, formData);
      Alert.success('สำเร็จ', 'แก้ไขใบจองเรียบร้อย');
    } else {
      addItem(formData);
      Alert.success('สำเร็จ', 'บันทึกใบจองเรียบร้อย');
    }
    setIsTransactionActive(false);
  };

  const handleDelete = async (id: number) => {
    const r = await Alert.confirm('ยืนยันการลบ', 'ต้องการลบใบจองนี้ใช่หรือไม่?');
    if (r.isConfirmed) { deleteItem(id); Alert.success('ลบแล้ว', 'ลบใบจองเรียบร้อย'); }
  };

  const handleComplete = async (id: number) => {
    const r = await Alert.confirm('ยืนยันการปิดใบจอง', 'ต้องการปิดใบจองนี้หรือไม่?');
    if (r.isConfirmed) { completeItem(id); Alert.success('สำเร็จ', 'ปิดใบจองเรียบร้อย'); }
  };

  const addAccessory = (source: 'internal' | 'external') => {
    if (!newAcc.code || !newAcc.name) { Alert.error('ข้อมูลไม่ครบ', 'กรุณากรอกรหัสและชื่ออุปกรณ์'); return false; }
    setFormData((p) => ({ ...p, accessories: [...p.accessories, { ...newAcc, id: Date.now(), source }] }));
    setNewAcc({ ...emptyAccessory });
    return true;
  };

  const removeAccessory = (id: number) =>
    setFormData((p) => ({ ...p, accessories: p.accessories.filter((a) => a.id !== id) }));

  return {
    editingId, isTransactionActive, setIsTransactionActive, formData, newAcc, modals,
    customerDetailOpen, customerDetail, emptyAccessory,
    vehicleNet, accessoryTotal, giftTotal, nonGiftTotal, giftVat, paidOnBehalf, totalWithGift, grandTotal,
    set, setModal, setNewAcc, setCustomerDetailOpen, setCustomerDetail,
    resetForm, openCustomerDetailPopup, handleNew, openEdit, handleSubmit, handleDelete, handleComplete,
    addAccessory, removeAccessory,
  };
};
