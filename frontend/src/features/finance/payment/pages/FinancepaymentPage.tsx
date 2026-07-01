import { useState, useMemo } from 'react';
import {
  FaPlus, FaTrash, FaPencil, FaCircleCheck, FaArrowLeft, FaFloppyDisk, FaPrint, } from 'react-icons/fa6';
import { FaTimes } from 'react-icons/fa';
import {
  TbCash, TbCalendarSearch, TbUserCircle, TbReceiptRefund, TbFileInvoice, TbBuildingBank, TbCreditCard, TbQrcode, } from 'react-icons/tb';
import { MdOutlinePayment } from 'react-icons/md';
import Swal from 'sweetalert2';
import type { PaymentFormData, PaymentItem, PaymentLine, PaymentMethod, PaymentDocumentType } from '@/regionAPI/bk/bk_payment';
import { LookupField, SectionTitle } from '@/components';

// ─── ui hook ─────────────────────────────────────────────────────────────────
const useFinancePayment = () => {
  const [items, setItems] = useState<PaymentItem[]>([]);

  const addItem = (data: PaymentFormData) => {
    const newItem: PaymentItem = {
      id: Date.now(),
      payment_ref_no: data.payment_ref_no,
      document_no: data.document_no,
      document_type: data.document_type,
      payment_date: data.payment_date,
      branch_id: Number(data.branch_id),
      customer_id: data.customer_id,
      prefix: data.prefix,
      first_name: data.first_name,
      last_name: data.last_name,
      amount_due: data.amount_due,
      amount_paid: data.amount_paid,
      amount_change: data.amount_change,
      payment_method: data.payment_method,
      cheque_no: data.cheque_no,
      cheque_bank: data.cheque_bank,
      cheque_date: data.cheque_date,
      transfer_ref: data.transfer_ref,
      card_ref: data.card_ref,
      receipt_no: data.receipt_no,
      cashier_code: data.cashier_code,
      remark: data.remark,
      status: 'pending',
      grand_total: data.amount_paid,
    };
    setItems((p) => [newItem, ...p]);
  };

  const updateItem = (id: number, data: Partial<PaymentFormData>) => {
    setItems((p) =>
      p.map((i) =>
        i.id === id
          ? { ...i, ...data, branch_id: data.branch_id ? Number(data.branch_id) : i.branch_id }
          : i,
      ),
    );
  };

  const deleteItem = (id: number) => setItems((p) => p.filter((i) => i.id !== id));

  const completeItem = (id: number) =>
    setItems((p) => p.map((i) => (i.id === id ? { ...i, status: 'completed' } : i)));

  return { items, addItem, updateItem, deleteItem, completeItem };
};

// ─── Constants ─────────────────────────────────────────────────────────────────

const PAYMENT_METHOD_OPTIONS: { code: PaymentMethod; name: string; icon: React.ReactNode }[] = [
  { code: 'cash',        name: 'เงินสด',      icon: <TbCash className="w-4 h-4" /> },
  { code: 'transfer',    name: 'โอนเงิน',     icon: <TbBuildingBank className="w-4 h-4" /> },
  { code: 'cheque',      name: 'เช็ค',        icon: <TbFileInvoice className="w-4 h-4" /> },
  { code: 'credit_card', name: 'บัตรเครดิต', icon: <TbCreditCard className="w-4 h-4" /> },
  { code: 'qr',          name: 'QR Code',     icon: <TbQrcode className="w-4 h-4" /> },
];

const DOCUMENT_TYPE_OPTIONS: { code: PaymentDocumentType; name: string }[] = [
  { code: 'booking',     name: 'ใบจอง' },
  { code: 'order',       name: 'ใบขายสด' },
  { code: 'finance',     name: 'ขายไฟแนนซ์' },
  { code: 'installment', name: 'เช่าซื้อ' },
  { code: 'agent',       name: 'ขายส่งเอเย่นต์' },
];

// ui branch list — replace with real hook
const BRANCH_OPTIONS = [
  { id: 1, branch_code: '01', branch_name: 'บริษัท ซีเนียร์ คอม จำกัด สำนักงานใหญ่' },
  { id: 2, branch_code: '02', branch_name: 'สาขา 2' },
];

// ─── Empty States ──────────────────────────────────────────────────────────────

const emptyForm: PaymentFormData = {
  payment_ref_no: '',
  document_no: '',
  document_type: 'booking',
  payment_date: new Date().toISOString().split('T')[0] ?? '',
  branch_id: '',
  customer_id: '',
  prefix: '',
  first_name: '',
  last_name: '',
  amount_due: 0,
  amount_paid: 0,
  amount_change: 0,
  payment_method: 'cash',
  cheque_no: '',
  cheque_bank: '',
  cheque_date: '',
  cheque_bank_branch: '',
  transfer_ref: '',
  card_ref: '',
  receipt_no: '',
  cashier_code: '',
  remark: '',
  withholding_tax: 0,
  payment_lines: [],
};

// Extended PaymentLine with extra fields matching legacy UI
interface PaymentLineEx extends PaymentLine {
  contract_no: string;
  fine_amount: number;
  fine_discount: number;
  withholding_tax: number;
}

const emptyLine: Omit<PaymentLineEx, 'id'> = {
  description: '',
  contract_no: '',
  amount_due: 0,
  amount_paid: 0,
  discount: 0,
  fine_amount: 0,
  fine_discount: 0,
  withholding_tax: 0,
  net: 0,
};

// ─── Shared Styles ─────────────────────────────────────────────────────────────

const inputCls =
  'w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-primary-400 focus:ring-4 focus:ring-primary-500/10 outline-none transition-all text-[15px] font-medium';
const readOnlyCls =
  'w-full px-4 py-2.5 rounded-xl border border-gray-100 bg-gray-50 text-gray-500 text-[15px] font-medium cursor-default select-none';
const labelCls = 'text-sm font-bold text-gray-700 block mb-1';

const Field = ({ label, children }: { label: string; children: React.ReactNode }) => (
  <div>
    <label className={labelCls}>{label}</label>
    {children}
  </div>
);

// ─── Status Badge ──────────────────────────────────────────────────────────────

const StatusBadge = ({ status }: { status: string }) => {
  const map: Record<string, { cls: string; label: string }> = {
    pending:   { cls: 'bg-amber-100 text-amber-600 border-amber-200',   label: 'รอดำเนินการ' },
    completed: { cls: 'bg-primary-100 text-primary-600 border-primary-200', label: 'เสร็จสิ้น' },
    cancelled: { cls: 'bg-red-100 text-red-500 border-red-200',          label: 'ยกเลิก' },
    partial:   { cls: 'bg-blue-100 text-blue-500 border-blue-200',       label: 'ชำระบางส่วน' },
  };
  const { cls, label } = map[status] ?? { cls: 'bg-gray-100 text-gray-500 border-gray-200', label: status };
  return (
    <span className={`px-3.5 py-1.5 rounded-full text-sm font-bold shadow-sm border ${cls}`}>
      {label}
    </span>
  );
};

// ─── Number Generator ──────────────────────────────────────────────────────────

const generatePaymentRefNo = (existingCodes: string[]) => {
  const year = new Date().getFullYear();
  const prefix = `RV-${year}-`;
  const used = new Set(existingCodes.filter(Boolean));
  const currentYearSeq = existingCodes
    .map((code) => {
      const match = code.match(new RegExp(`^RV-${year}-(\\d{4})$`));
      return match ? Number(match[1]) : 0;
    })
    .filter((seq) => Number.isFinite(seq));
  let nextSeq = (currentYearSeq.length ? Math.max(...currentYearSeq) : 0) + 1;
  let candidate = `${prefix}${String(nextSeq).padStart(4, '0')}`;
  while (used.has(candidate)) {
    nextSeq += 1;
    candidate = `${prefix}${String(nextSeq).padStart(4, '0')}`;
  }
  return candidate;
};

// ─── Main Component ────────────────────────────────────────────────────────────

const FinancePaymentPage = () => {
  const { items, addItem, updateItem, deleteItem, completeItem } = useFinancePayment();

  const [viewMode, setViewMode] = useState<'dashboard' | 'payment_form'>('dashboard');
  const [editingId, setEditingId] = useState<number | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [formData, setFormData] = useState<PaymentFormData>({ ...emptyForm });
  const [newLine, setNewLine] = useState<Omit<PaymentLineEx, 'id'>>({ ...emptyLine });

  // Lookup modals
  const [modals, setModals] = useState({ branch: false, customer: false });
  const setModalOpen = (key: keyof typeof modals, open: boolean) =>
    setModals((p) => ({ ...p, [key]: open }));

  const set = (patch: Partial<PaymentFormData>) => setFormData((p) => ({ ...p, ...patch }));

  // ── Computed ──
  const totalNet = (formData.payment_lines as PaymentLineEx[]).reduce((s, l) => s + l.net, 0);
  const totalWithholdingTax = (formData.payment_lines as PaymentLineEx[]).reduce(
    (s, l) => s + l.withholding_tax,
    0,
  );
  const grandNet = totalNet - totalWithholdingTax;

  const filteredItems = useMemo(
    () =>
      items.filter(
        (item) =>
          item.payment_ref_no.toLowerCase().includes(searchTerm.toLowerCase()) ||
          item.first_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          item.last_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          item.document_no.toLowerCase().includes(searchTerm.toLowerCase()),
      ),
    [items, searchTerm],
  );

  const resetForm = () => {
    setFormData({ ...emptyForm });
    setNewLine({ ...emptyLine });
    setEditingId(null);
  };

  const handleNew = (quick = false) => {
    const reset = () => {
      const nextRef = generatePaymentRefNo(items.map((i) => i.payment_ref_no));
      resetForm();
      setFormData((p) => ({ ...p, payment_ref_no: nextRef }));
      setViewMode('payment_form');
    };
    if (quick) { reset(); return; }
    Swal.fire({
      title: 'เริ่มรายการใหม่?',
      text: 'ข้อมูลที่พิมพ์ค้างไว้จะถูกล้างทั้งหมด',
      icon: 'question',
      showCancelButton: true,
      confirmButtonText: 'ยืนยัน',
      cancelButtonText: 'ยกเลิก',
    }).then((r) => { if (r.isConfirmed) reset(); });
  };

  const openEdit = (id: number) => {
    const item = items.find((i) => i.id === id);
    if (!item) return;
    setEditingId(id);
    setFormData({
      payment_ref_no: item.payment_ref_no,
      document_no: item.document_no,
      document_type: item.document_type,
      payment_date: item.payment_date,
      branch_id: String(item.branch_id),
      customer_id: item.customer_id,
      prefix: item.prefix,
      first_name: item.first_name,
      last_name: item.last_name,
      amount_due: item.amount_due,
      amount_paid: item.amount_paid,
      amount_change: item.amount_change,
      payment_method: item.payment_method,
      cheque_no: item.cheque_no ?? '',
      cheque_bank: item.cheque_bank ?? '',
      cheque_date: item.cheque_date ?? '',
      cheque_bank_branch: '',
      transfer_ref: item.transfer_ref ?? '',
      card_ref: item.card_ref ?? '',
      receipt_no: item.receipt_no,
      cashier_code: item.cashier_code,
      remark: item.remark,
      withholding_tax: 0,
      payment_lines: [],
    });
    setViewMode('payment_form');
  };

  const handleSubmit = () => {
    if (!formData.branch_id) {
      Swal.fire('ข้อมูลไม่ครบ', 'กรุณาเลือกสาขา', 'warning'); return;
    }
    if (!formData.customer_id) {
      Swal.fire('ข้อมูลไม่ครบ', 'กรุณาระบุรหัสลูกค้า', 'warning'); return;
    }
    if (editingId) { updateItem(editingId, formData); }
    else { addItem(formData); }
    setViewMode('dashboard');
    Swal.fire('สำเร็จ', editingId ? 'แก้ไขข้อมูลเรียบร้อย' : 'บันทึกการรับชำระเรียบร้อย', 'success');
  };

  const handleDelete = async (id: number) => {
    const r = await Swal.fire({
      title: 'ยืนยันการยกเลิก', text: 'ต้องการยกเลิกรายการนี้?', icon: 'warning',
      showCancelButton: true, confirmButtonColor: '#ef4444', cancelButtonColor: '#6b7280',
      confirmButtonText: 'ยกเลิกรายการ', cancelButtonText: 'ไม่',
    });
    if (r.isConfirmed) { deleteItem(id); Swal.fire('ยกเลิกแล้ว', '', 'success'); }
  };

  const handleComplete = async (id: number) => {
    const r = await Swal.fire({
      title: 'ยืนยันการปิดรายการ', text: 'ต้องการยืนยันการรับชำระนี้?', icon: 'question',
      showCancelButton: true, confirmButtonColor: '#10b981', cancelButtonColor: '#6b7280',
      confirmButtonText: 'ยืนยัน', cancelButtonText: 'ยกเลิก',
    });
    if (r.isConfirmed) { completeItem(id); Swal.fire('สำเร็จ', 'ยืนยันการรับชำระเรียบร้อย', 'success'); }
  };

  const addLine = () => {
    if (!newLine.contract_no && !newLine.description) {
      Swal.fire('ข้อมูลไม่ครบ', 'กรุณากรอกเลขที่สัญญาหรือรายละเอียด', 'warning'); return;
    }
    const net = newLine.amount_paid - newLine.discount + newLine.fine_amount - newLine.fine_discount - newLine.withholding_tax;
    setFormData((p) => ({
      ...p,
      payment_lines: [
        ...p.payment_lines,
        { ...newLine, id: Date.now(), description: newLine.description || newLine.contract_no, net } as PaymentLineEx,
      ],
    }));
    setNewLine({ ...emptyLine });
  };

  const removeLine = (id: number) =>
    setFormData((p) => ({ ...p, payment_lines: p.payment_lines.filter((l) => l.id !== id) }));

  // ─── Payment Form ───────────────────────────────────────────────────────────

  const renderPaymentForm = () => (
    <div className="animate-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col h-full bg-white">

        {/* ── Sticky Top Bar ── */}
        <div className="sticky top-0 z-62 backdrop-blur-md bg-white/95 px-8 py-4 border-b border-gray-100 flex items-center justify-between gap-4 shrink-0 shadow-sm">
          <div className="flex-1 flex items-center gap-3">
            <div className="flex items-center gap-2 pr-4 border-r border-gray-100">
              <button
                onClick={() => setViewMode('dashboard')}
                className="p-2.5 bg-gray-50 hover:bg-gray-200 text-gray-500 rounded-xl transition-all active:scale-90"
              >
                <FaArrowLeft size={16} />
              </button>
              <div className="flex items-center gap-2">
                <div className="p-2 bg-primary-50 rounded-lg border border-primary-100 text-primary-600">
                  <TbReceiptRefund size={20} />
                </div>
                <div>
                  <p className="text-sm font-bold text-gray-800">บันทึกการรับชำระ</p>
                  <p className="text-xs text-gray-400">Finance / Payment</p>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => handleNew(false)}
              className="whitespace-nowrap px-4 py-2 border border-blue-200 rounded-xl bg-blue-50/50 hover:bg-blue-100 text-[13px] font-semibold text-blue-700 flex items-center gap-2 transition-all active:scale-95"
            >
              <div className="w-5 h-5 rounded-md bg-blue-200 flex items-center justify-center font-semibold text-[10px] text-blue-700">+</div>
              เริ่มรายการใหม่
            </button>
          </div>

          {/* Meta */}
          <div className="hidden xl:flex items-center gap-6 shrink-0 mx-4 px-6 py-2 bg-gray-50/30 rounded-2xl border border-gray-100/50 shadow-inner">
            <div className="flex items-center gap-3">
              <div className="p-1.5 bg-white rounded-lg border border-gray-100 text-gray-400 shadow-sm">
                <TbUserCircle size={18} />
              </div>
              <div className="flex flex-col">
                <span className="text-[10px] font-semibold text-gray-300 uppercase tracking-widest leading-none mb-0.5">ผู้บันทึก</span>
                <span className="text-[12px] font-semibold text-gray-700">{formData.cashier_code || '-'}</span>
              </div>
            </div>
            <div className="w-px h-6 bg-gray-200/50" />
            <div className="flex items-center gap-3">
              <div className="p-1.5 bg-white rounded-lg border border-gray-100 text-gray-400 shadow-sm">
                <TbCalendarSearch size={18} />
              </div>
              <div className="flex flex-col">
                <span className="text-[10px] font-semibold text-gray-300 uppercase tracking-widest leading-none mb-0.5">วันที่รับเงิน</span>
                <span className="text-[12px] font-semibold text-gray-700">{formData.payment_date || '-'}</span>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-2">
            <div className="hidden lg:flex flex-col items-end mr-4">
              <span className="text-[10px] font-semibold text-gray-400 uppercase tracking-widest leading-none">ใบรับชั่วคราว</span>
              <span className="text-[14px] font-medium text-primary-600 tracking-tight leading-none mt-1 font-mono">
                {formData.payment_ref_no || '--'}
              </span>
            </div>
            <div className="w-px h-6 bg-gray-200 mx-2" />
            <button
              type="button"
              onClick={handleSubmit}
              className="whitespace-nowrap px-8 py-2.5 bg-primary-600 text-primary-text rounded-xl hover:bg-primary-700 text-[13px] font-medium flex items-center gap-2 transition-all active:scale-95 border border-primary-500"
            >
              <FaFloppyDisk className="w-4 h-4" /> บันทึก
            </button>
            <button
              type="button"
              className="whitespace-nowrap px-5 py-2.5 border border-gray-200 rounded-xl hover:bg-gray-50 bg-white text-[13px] font-medium text-gray-600 transition-all active:scale-95 flex items-center gap-2"
            >
              <FaPrint className="w-3.5 h-3.5" /> พิมพ์
            </button>
            <button
              type="button"
              onClick={() => setViewMode('dashboard')}
              className="whitespace-nowrap px-6 py-2.5 border border-rose-100 rounded-xl hover:bg-rose-500 hover:text-white bg-rose-50 text-[13px] font-medium text-rose-500 transition-all active:scale-95"
            >
              ออก
            </button>
          </div>
        </div>

        {/* ── Form Content ── */}
        <div className="flex-1 min-h-0 bg-gray-50/30 p-8 space-y-4">

          {/* ── Section 1: Header Info ── */}
          <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
            <div className="px-5 py-3 border-b border-gray-100 flex items-center gap-3 bg-gray-50/50">
              <div className="flex items-center justify-center w-7 h-7 rounded-lg bg-primary-50 text-primary-500 text-sm border border-primary-100">
                <TbReceiptRefund className="w-4 h-4" />
              </div>
              <p className="text-sm font-bold text-gray-800">ข้อมูลการรับชำระเงิน</p>
            </div>
            <div className="px-5 py-5 space-y-5">

              {/* Row 1: สาขา + ใบรับชั่วคราว + วันที่รับเงิน */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-5 gap-y-4">
                <Field label="รับชำระที่สาขา *">
                  <LookupField
                    label=""
                    value={
                      BRANCH_OPTIONS.find((b) => String(b.id) === String(formData.branch_id))
                        ?.branch_name ?? ''
                    }
                    placeholder="เลือกสาขา"
                    onClick={() => setModalOpen('branch', true)}
                  />
                </Field>
                <Field label="รหัสลูกค้า *">
                  <LookupField
                    label=""
                    value={formData.customer_id}
                    placeholder="เลือกลูกค้า"
                    onClick={() => setModalOpen('customer', true)}
                  />
                </Field>
                <Field label="ชำระโดย (วิธีชำระเงิน)">
                  <select
                    value={formData.payment_method}
                    onChange={(e) => set({ payment_method: e.target.value as PaymentMethod })}
                    className={inputCls}
                  >
                    {PAYMENT_METHOD_OPTIONS.map((o) => (
                      <option key={o.code} value={o.code}>{o.name}</option>
                    ))}
                  </select>
                </Field>

                <Field label="ใบรับชั่วคราว (Payment Ref.)">
                  <input type="text" value={formData.payment_ref_no} readOnly className={readOnlyCls} />
                </Field>
                <Field label="วันที่รับเงิน *">
                  <input
                    type="date"
                    value={formData.payment_date}
                    onChange={(e) => set({ payment_date: e.target.value })}
                    className={inputCls}
                  />
                </Field>
                <Field label="รหัสแคชเชียร์">
                  <input
                    type="text"
                    value={formData.cashier_code}
                    onChange={(e) => set({ cashier_code: e.target.value })}
                    className={inputCls}
                    placeholder="CASH-01"
                  />
                </Field>
              </div>

              <hr className="border-gray-100" />

              {/* Row 2: เลขที่อ้างอิง / เช็ค */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-5 gap-y-4">
                <Field label="เลขที่อ้างอิง">
                  <input
                    type="text"
                    value={formData.document_no}
                    onChange={(e) => set({ document_no: e.target.value })}
                    className={inputCls}
                    placeholder="เลขที่อ้างอิง"
                  />
                </Field>
                <Field label="ประเภทเอกสาร">
                  <select
                    value={formData.document_type}
                    onChange={(e) => set({ document_type: e.target.value as PaymentDocumentType })}
                    className={inputCls}
                  >
                    {DOCUMENT_TYPE_OPTIONS.map((o) => (
                      <option key={o.code} value={o.code}>{o.name}</option>
                    ))}
                  </select>
                </Field>
                <Field label="เลขที่ใบเสร็จ">
                  <input
                    type="text"
                    value={formData.receipt_no}
                    onChange={(e) => set({ receipt_no: e.target.value })}
                    className={inputCls}
                    placeholder="RC-2026-0001"
                  />
                </Field>
              </div>

              <hr className="border-gray-100" />

              {/* Row 3:  เช็ค */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-5 gap-y-4">
                <Field label="เลขที่เช็ค">
                  <input
                    type="text"
                    value={formData.cheque_no}
                    onChange={(e) => set({ cheque_no: e.target.value })}
                    className={inputCls}
                    placeholder="CHQ-001"
                  />                
                </Field>
                <Field label="ธนาคาร">
                  <LookupField
                    label=""
                    value={formData.cheque_bank}
                    placeholder="เลือกธนาคาร"
                    onClick={() => {}}
                    customClass={inputCls}
                  />
                </Field>
                <Field label="สาขาธนาคาร">
                 <LookupField 
                    label=""
                    value={formData.cheque_bank_branch ?? ''}
                    placeholder="เลือกสาขาธนาคาร"
                    onClick={() => {}}
                    customClass={inputCls}
                  />
                </Field>
                <Field label="วันที่เช็ค">
                  <input
                    type="date"
                    value={formData.cheque_date}
                    onChange={(e) => set({ cheque_date: e.target.value })}
                    className={inputCls}
                  />
                </Field>
                <Field label="จำนวนเงิน">
                  <input
                    type="number"
                    value={formData.amount_paid}
                    onChange={(e) => set({ amount_paid: Number(e.target.value) })}
                    className={inputCls}
                  />
                </Field>
                
                <Field label="เลขที่ใบเสร็จ">
                  <input
                    type="text"
                    value={formData.receipt_no}
                    onChange={(e) => set({ receipt_no: e.target.value })}
                    className={inputCls}
                    placeholder="RC-2026-0001"
                  />
                </Field>
                <Field label="วันที่">
                  <input
                    type="date" 
                    value={formData.payment_date}
                    onChange={(e) => set({ payment_date: e.target.value })}
                    className={inputCls}
                  />
                </Field>
                  <Field label="ภาษีหัก ณ ที่จ่าย">
                  <input
                    type="number"
                    value={formData.withholding_tax}
                    onChange={(e) => set({ withholding_tax: Number(e.target.value) })}
                    className={inputCls}
                  />
                </Field>
              </div>


              

              {/* Cheque section — visible only when payment_method === 'cheque' */}
              {formData.payment_method === 'cheque' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-5 gap-y-4 p-4 bg-amber-50 rounded-xl border border-amber-100">
                  <Field label="เลขที่เช็ค">
                    <input
                      type="text"
                      value={formData.cheque_no}
                      onChange={(e) => set({ cheque_no: e.target.value })}
                      className={inputCls}
                      placeholder="CHQ-001"
                    />
                  </Field>
                  <Field label="ธนาคาร">
                    <input
                      type="text"
                      value={formData.cheque_bank}
                      onChange={(e) => set({ cheque_bank: e.target.value })}
                      className={inputCls}
                      placeholder="ธนาคารกรุงไทย"
                    />
                  </Field>
                  <Field label="สาขาธนาคาร">
                    <input
                      type="text"
                      value={formData.cheque_bank_branch ?? ''}
                      onChange={(e) => set({ cheque_bank_branch: e.target.value })}
                      className={inputCls}
                      placeholder="สาขา"
                    />
                  </Field>
                  <Field label="วันที่เช็ค">
                    <input
                      type="date"
                      value={formData.cheque_date}
                      onChange={(e) => set({ cheque_date: e.target.value })}
                      className={inputCls}
                    />
                  </Field>
                </div>
              )}

              {formData.payment_method === 'transfer' && (
                <div className="p-4 bg-blue-50 rounded-xl border border-blue-100">
                  <Field label="เลขอ้างอิงการโอน">
                    <input
                      type="text"
                      value={formData.transfer_ref}
                      onChange={(e) => set({ transfer_ref: e.target.value })}
                      className={inputCls}
                      placeholder="TXN-XXXXXXXXXX"
                    />
                  </Field>
                </div>
              )}

              {formData.payment_method === 'credit_card' && (
                <div className="p-4 bg-purple-50 rounded-xl border border-purple-100">
                  <Field label="เลขอ้างอิงบัตร">
                    <input
                      type="text"
                      value={formData.card_ref}
                      onChange={(e) => set({ card_ref: e.target.value })}
                      className={inputCls}
                      placeholder="CARD-XXXX-XXXX"
                    />
                  </Field>
                </div>
              )}

            </div>
          </div>

          {/* ── Section 2: Payment Lines ── */}
          <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
            <div className="px-5 py-3 border-b border-gray-100 flex items-center justify-between bg-gray-50/50">
              <div className="flex items-center gap-3">
                <div className="flex items-center justify-center w-7 h-7 rounded-lg bg-blue-50 text-blue-500 text-sm border border-blue-100">
                  <TbFileInvoice className="w-4 h-4" />
                </div>
                <p className="text-sm font-bold text-gray-800">รายการชำระ</p>
                {formData.payment_lines.length > 0 && (
                  <span className="px-2 py-0.5 rounded-full bg-primary-100 text-primary-600 text-xs font-bold border border-primary-200">
                    {formData.payment_lines.length} รายการ
                  </span>
                )}
              </div>
            </div>

            <div className="px-5 py-4">
              {/* Add line form */}
              <div className="bg-gray-50 rounded-xl p-4 mb-4">
                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-3">เพิ่มรายการใหม่</p>
                <div className="flex items-end gap-2 flex-wrap">
                  <div className="w-36 shrink-0">
                    <Field label="ชำระค่า">
                      <input
                        type="text"
                        value={newLine.description}
                        onChange={(e) => setNewLine({ ...newLine, description: e.target.value })}
                        className={inputCls}
                        placeholder="รับชำระเงินจอง"
                      />
                    </Field>
                  </div>
                  <div className="w-44 shrink-0">
                    <Field label="เลขที่สัญญา">
                      <input
                        type="text"
                        value={newLine.contract_no}
                        onChange={(e) => setNewLine({ ...newLine, contract_no: e.target.value })}
                        className={inputCls}
                        placeholder="01RR-140100010"
                      />
                    </Field>
                  </div>
                  <div className="w-32 shrink-0">
                    <Field label="จำนวนชำระ">
                      <input
                        type="number"
                        value={newLine.amount_paid}
                        min={0}
                        onChange={(e) => setNewLine({ ...newLine, amount_paid: Number(e.target.value) })}
                        className={inputCls}
                      />
                    </Field>
                  </div>
                  <div className="w-28 shrink-0">
                    <Field label="ส่วนลด">
                      <input
                        type="number"
                        value={newLine.discount}
                        min={0}
                        onChange={(e) => setNewLine({ ...newLine, discount: Number(e.target.value) })}
                        className={inputCls}
                      />
                    </Field>
                  </div>
                  <div className="w-28 shrink-0">
                    <Field label="ค่าเบี้ยปรับ">
                      <input
                        type="number"
                        value={newLine.fine_amount}
                        min={0}
                        onChange={(e) => setNewLine({ ...newLine, fine_amount: Number(e.target.value) })}
                        className={inputCls}
                      />
                    </Field>
                  </div>
                  <div className="w-32 shrink-0">
                    <Field label="ส่วนลดเบี้ยปรับ">
                      <input
                        type="number"
                        value={newLine.fine_discount}
                        min={0}
                        onChange={(e) => setNewLine({ ...newLine, fine_discount: Number(e.target.value) })}
                        className={inputCls}
                      />
                    </Field>
                  </div>
                  <div className="w-32 shrink-0">
                    <Field label="ภาษีหัก ณ ที่จ่าย">
                      <input
                        type="number"
                        value={newLine.withholding_tax}
                        min={0}
                        onChange={(e) => setNewLine({ ...newLine, withholding_tax: Number(e.target.value) })}
                        className={inputCls}
                      />
                    </Field>
                  </div>
                  <div className="w-32 shrink-0">
                    <Field label="ยอดรับสุทธิ">
                      <input
                        type="number"
                        readOnly
                        value={
                          newLine.amount_paid - newLine.discount +
                          newLine.fine_amount - newLine.fine_discount -
                          newLine.withholding_tax
                        }
                        className={readOnlyCls}
                      />
                    </Field>
                  </div>
                  <button
                    onClick={addLine}
                    className="mb-0.5 inline-flex items-center gap-1.5 px-4 py-2.5 bg-primary-600 text-primary-text text-xs font-bold rounded-xl hover:bg-primary-700 transition-colors"
                  >
                    <FaPlus className="w-3 h-3" /> เพิ่ม
                  </button>
                </div>
              </div>

              {/* Lines table */}
              {formData.payment_lines.length === 0 ? (
                <div className="text-center py-10 text-gray-400">
                  <TbFileInvoice className="w-8 h-8 mx-auto mb-2 text-gray-300" />
                  <p className="text-xs">ยังไม่มีรายการชำระ</p>
                </div>
              ) : (
                <div className="overflow-x-auto rounded-xl border border-gray-100">
                  <table className="w-full text-sm">
                    <thead className="bg-gray-50">
                      <tr>
                        {[
                          '#', 'ชำระค่า', 'เลขที่สัญญา', 'จำนวนชำระ', 'ส่วนลด',
                          'ค่าเบี้ยปรับ', 'ส่วนลดเบี้ยปรับ', 'ภาษีหัก ณ ที่จ่าย', 'ยอดรับสุทธิ', '',
                        ].map((h) => (
                          <th key={h} className="px-3 py-2.5 text-left text-[10px] font-bold text-gray-400 tracking-widest uppercase whitespace-nowrap">
                            {h}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50 bg-white">
                      {(formData.payment_lines as PaymentLineEx[]).map((line, idx) => (
                        <tr key={line.id} className="hover:bg-gray-50/60 group">
                          <td className="px-3 py-2.5 text-xs text-gray-400">{idx + 1}</td>
                          <td className="px-3 py-2.5 text-sm text-gray-700">{line.description}</td>
                          <td className="px-3 py-2.5 text-sm font-mono text-gray-600">{line.contract_no}</td>
                          <td className="px-3 py-2.5 text-sm text-gray-600 tabular-nums text-right">
                            {line.amount_paid.toLocaleString()}
                          </td>
                          <td className="px-3 py-2.5 text-sm text-red-400 tabular-nums text-right">
                            {line.discount > 0 ? `-${line.discount.toLocaleString()}` : '—'}
                          </td>
                          <td className="px-3 py-2.5 text-sm text-gray-600 tabular-nums text-right">
                            {line.fine_amount > 0 ? line.fine_amount.toLocaleString() : '—'}
                          </td>
                          <td className="px-3 py-2.5 text-sm text-red-400 tabular-nums text-right">
                            {line.fine_discount > 0 ? `-${line.fine_discount.toLocaleString()}` : '—'}
                          </td>
                          <td className="px-3 py-2.5 text-sm text-gray-600 tabular-nums text-right">
                            {line.withholding_tax > 0 ? line.withholding_tax.toLocaleString() : '0.00'}
                          </td>
                          <td className="px-3 py-2.5 text-sm font-bold text-gray-800 tabular-nums text-right">
                            {line.net.toLocaleString()}
                          </td>
                          <td className="px-3 py-2.5">
                            <button
                              onClick={() => removeLine(line.id)}
                              className="opacity-0 group-hover:opacity-100 p-1.5 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 transition-all"
                            >
                              <FaTrash className="w-3 h-3" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                    <tfoot className="bg-gray-50">
                      <tr className="border-t border-gray-200">
                        <td colSpan={8} className="px-3 py-2.5 text-xs font-bold text-gray-500 text-right uppercase">
                          ยอดรับสุทธิรวม
                        </td>
                        <td className="px-3 py-2.5 text-sm font-black text-primary-700 text-right tabular-nums">
                          ฿{grandNet.toLocaleString('th-TH', { minimumFractionDigits: 2 })}
                        </td>
                        <td />
                      </tr>
                    </tfoot>
                  </table>
                </div>
              )}
            </div>
          </div>

          {/* ── Section 3: Summary ── */}
          <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
            <div className="px-5 py-3 border-b border-gray-100 bg-gray-50/50">
              <p className="text-sm font-bold text-gray-800">สรุปยอด</p>
            </div>
            <div className="px-5 py-5">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-5">
                {[
                  { label: 'ยอดชำระรวม',       value: totalNet,             color: 'text-gray-800' },
                  { label: 'ภาษีหัก ณ ที่จ่าย', value: totalWithholdingTax, color: 'text-red-500' },
                  { label: 'ยอดรับสุทธิ',        value: grandNet,             color: 'text-primary-700' },
                  { label: 'จำนวนเงิน (ที่จ่ายจริง)', value: formData.amount_paid, color: 'text-blue-600' },
                ].map(({ label, value, color }) => (
                  <div key={label} className="bg-gray-50 rounded-xl border border-gray-100 px-4 py-4">
                    <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-2">{label}</p>
                    <p className={`text-xl font-black tabular-nums ${color}`}>
                      ฿{value.toLocaleString('th-TH', { minimumFractionDigits: 2 })}
                    </p>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-x-5 gap-y-4">
                <Field label="เลขที่ใบกำกับ">
                  <input
                    type="text"
                    value={formData.receipt_no}
                    readOnly
                    className={readOnlyCls}
                    placeholder="เลขที่ใบกำกับ"
                  />
                </Field>
                <Field label="วันที่ใบกำกับ">
                  <input
                    type="text"
                    value={formData.payment_date}
                    readOnly
                    className={readOnlyCls}
                  />
                </Field>
                <Field label="ภาษีหัก ณ ที่จ่าย (WHT)">
                  <input
                    type="number"
                    value={formData.withholding_tax ?? 0}
                    min={0}
                    onChange={(e) => set({ withholding_tax: Number(e.target.value) })}
                    className={inputCls}
                  />
                </Field>
                <div className="sm:col-span-3">
                  <Field label="หมายเหตุ">
                    <textarea
                      value={formData.remark}
                      onChange={(e) => set({ remark: e.target.value })}
                      className={`${inputCls} resize-none`}
                      rows={2}
                    />
                  </Field>
                </div>
              </div>
            </div>
          </div>

        </div>
      </div>

      {/* ── Branch Lookup Modal ── */}
      {modals.branch && (
        <div className="fixed inset-0 z-[120] bg-black/40 backdrop-blur-[1px] flex items-center justify-center p-4">
          <div className="w-full max-w-lg bg-white rounded-2xl border border-gray-100 shadow-2xl overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
              <SectionTitle as="h3" className="text-lg font-bold text-gray-800">เลือกสาขา</SectionTitle>
              <button
                type="button"
                onClick={() => setModalOpen('branch', false)}
                className="w-9 h-9 rounded-lg border border-gray-200 hover:bg-gray-50 text-gray-500 flex items-center justify-center"
              >
                <FaTimes />
              </button>
            </div>
            <div className="divide-y divide-gray-50">
              {BRANCH_OPTIONS.map((b) => (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => {
                    set({ branch_id: String(b.id) });
                    setModalOpen('branch', false);
                  }}
                  className="w-full flex items-center gap-4 px-6 py-3.5 text-left hover:bg-primary-50 transition-colors group"
                >
                  <span className="text-xs font-mono font-bold text-gray-400 w-10 shrink-0">{b.branch_code}</span>
                  <span className="text-sm font-semibold text-gray-700 group-hover:text-primary-700">{b.branch_name}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ── Customer Lookup Modal (placeholder) ── */}
      {modals.customer && (
        <div className="fixed inset-0 z-[120] bg-black/40 backdrop-blur-[1px] flex items-center justify-center p-4">
          <div className="w-full max-w-lg bg-white rounded-2xl border border-gray-100 shadow-2xl overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
              <SectionTitle as="h3" className="text-lg font-bold text-gray-800">เลือกลูกค้า</SectionTitle>
              <button
                type="button"
                onClick={() => setModalOpen('customer', false)}
                className="w-9 h-9 rounded-lg border border-gray-200 hover:bg-gray-50 text-gray-500 flex items-center justify-center"
              >
                <FaTimes />
              </button>
            </div>
            <div className="px-6 py-8 text-center text-gray-400">
              <p className="text-sm">เชื่อมต่อ API ข้อมูลลูกค้า</p>
              <input
                type="text"
                placeholder="กรอกรหัสลูกค้า"
                className="mt-4 w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-primary-400 outline-none text-sm text-gray-700"
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    set({ customer_id: (e.target as HTMLInputElement).value });
                    setModalOpen('customer', false);
                  }
                }}
              />
              <p className="text-xs mt-2 text-gray-300">กด Enter เพื่อยืนยัน</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );

  // ─── Dashboard ─────────────────────────────────────────────────────────────

  const renderDashboard = () => (
    <div className="space-y-6 animate-in fade-in duration-500">

      {/* Header */}
      <section className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 overflow-hidden relative">
        <div className="absolute top-0 right-0 w-64 h-64 bg-primary-50 rounded-full blur-3xl opacity-50 -translate-y-1/2 translate-x-1/2" />
        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-3 bg-primary-50 rounded-xl border border-primary-100 text-primary-600 shadow-sm">
              <TbCash size={28} />
            </div>
            <div>
              <SectionTitle className="text-2xl font-semibold text-gray-800 tracking-tight">การจัดการรับชำระเงิน</SectionTitle>
              <p className="mt-1 text-sm font-medium text-gray-500">
                ศูนย์กลางการบันทึกการรับชำระ ออกใบเสร็จ และตรวจสอบสถานะการชำระ
              </p>
            </div>
          </div>

          <SectionTitle as="h3" className="text-[11px] font-semibold text-gray-400 uppercase tracking-widest mb-4 px-1">
            รายการบันทึกด่วน (Quick Actions)
          </SectionTitle>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
            <button
              onClick={() => handleNew(true)}
              className="text-left rounded-xl border border-primary-100 bg-gradient-to-br from-primary-50 to-white px-5 py-5 hover:border-primary-300 hover:shadow-md transition-all active:scale-[0.98] group"
            >
              <div className="flex items-center gap-3 mb-3">
                <div className="p-2.5 bg-primary-100 text-primary-700 rounded-lg group-hover:bg-primary-500 group-hover:text-primary-text transition-colors shadow-inner border border-primary-200 group-hover:border-primary-600">
                  <MdOutlinePayment size={18} />
                </div>
                <p className="font-semibold text-gray-800 text-[15px] group-hover:text-primary-700 transition-colors">
                  บันทึกการรับชำระ
                </p>
              </div>
              <p className="text-xs font-medium text-gray-500 leading-relaxed group-hover:text-gray-600">
                บันทึกยอดชำระเงินจากลูกค้า ระบุวิธีชำระและออกใบเสร็จ
              </p>
            </button>
          </div>
        </div>
      </section>

      {/* Summary Cards */}
      <section className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {[
          { label: 'Total Payments',       value: `${filteredItems.length} รายการ`,                                                                   color: 'text-blue-600',   border: 'border-blue-100' },
          { label: 'มูลค่ารวม',             value: `฿${filteredItems.reduce((s, i) => s + (i.grand_total ?? 0), 0).toLocaleString()}`,                color: 'text-gray-800',   border: 'border-gray-100' },
          { label: 'COMPLETED / เสร็จสิ้น', value: `${filteredItems.filter((i) => i.status === 'completed').length} รายการ`,                          color: 'text-primary-600', border: 'border-primary-100' },
          { label: 'PENDING / รอดำเนินการ', value: `${filteredItems.filter((i) => i.status === 'pending').length} รายการ`,                            color: 'text-amber-600',  border: 'border-amber-100' },
        ].map(({ label, value, color, border }) => (
          <div key={label} className={`bg-white rounded-2xl shadow-sm border ${border} p-5 flex flex-col justify-center items-center text-center`}>
            <p className="text-[11px] font-medium text-gray-400 uppercase tracking-widest">{label}</p>
            <p className={`text-2xl font-medium mt-2 ${color}`}>{value}</p>
          </div>
        ))}
      </section>

      {/* Table */}
      <section className="bg-white rounded-2xl border border-gray-100 shadow-sm">
        <div className="px-6 py-4 border-b border-gray-50 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-primary-50 rounded-lg text-primary-600"><TbCash size={18} /></div>
            <SectionTitle as="h3" className="font-bold text-gray-800">รายการรับชำระ (Payment Records)</SectionTitle>
          </div>
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="ค้นหาเลขที่, ชื่อลูกค้า, เอกสาร..."
            className="px-4 py-2 rounded-xl border border-gray-200 text-sm w-64 focus:outline-none focus:border-primary-400 focus:ring-4 focus:ring-primary-500/10"
          />
        </div>

        {filteredItems.length === 0 ? (
          <div className="text-center py-16 text-gray-400">
            <TbCash className="w-12 h-12 mx-auto mb-3 text-gray-200" />
            <p className="text-sm font-medium">ยังไม่มีรายการรับชำระ</p>
            <p className="text-xs mt-1">กดปุ่ม "บันทึกการรับชำระ" เพื่อเริ่มต้น</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50/70">
                <tr>
                  {['ใบรับชั่วคราว', 'วันที่', 'เอกสารต้นทาง', 'ลูกค้า', 'วิธีชำระ', 'ยอดชำระ', 'สถานะ', 'เครื่องมือ'].map((h) => (
                    <th key={h} className="px-4 py-3 text-left text-[10px] font-bold text-gray-400 uppercase tracking-widest whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {filteredItems.map((item) => (
                  <tr
                    key={item.id}
                    onClick={() => openEdit(item.id)}
                    className="hover:bg-gray-50/60 cursor-pointer transition-colors group"
                  >
                    <td className="px-4 py-3 font-bold text-primary-600 font-mono text-xs">{item.payment_ref_no}</td>
                    <td className="px-4 py-3 text-gray-600 text-xs tabular-nums">{item.payment_date}</td>
                    <td className="px-4 py-3 text-gray-600 text-xs font-mono">{item.document_no || '-'}</td>
                    <td className="px-4 py-3 font-semibold text-gray-800">{item.customer_id}</td>
                    <td className="px-4 py-3">
                      <span className="px-2 py-0.5 rounded-md text-xs font-bold bg-gray-100 text-gray-600">
                        {PAYMENT_METHOD_OPTIONS.find((o) => o.code === item.payment_method)?.name ?? item.payment_method}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-bold text-gray-800 tabular-nums">
                      ฿{(item.grand_total ?? 0).toLocaleString()}
                    </td>
                    <td className="px-4 py-3"><StatusBadge status={item.status} /></td>
                    <td className="px-4 py-3">
                      {item.status === 'pending' && (
                        <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-all">
                          <button
                            onClick={(e) => { e.stopPropagation(); openEdit(item.id); }}
                            className="w-9 h-9 rounded-xl flex items-center justify-center bg-white border-2 border-gray-100 text-blue-600 hover:border-blue-500 hover:bg-blue-50 transition-all"
                          >
                            <FaPencil className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={(e) => { e.stopPropagation(); handleComplete(item.id); }}
                            className="w-9 h-9 rounded-xl flex items-center justify-center bg-white border-2 border-gray-100 text-primary-600 hover:border-primary-500 hover:bg-primary-50 transition-all"
                          >
                            <FaCircleCheck className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={(e) => { e.stopPropagation(); handleDelete(item.id); }}
                            className="w-9 h-9 rounded-xl flex items-center justify-center bg-white border-2 border-gray-100 text-red-500 hover:border-red-500 hover:bg-red-50 transition-all"
                          >
                            <FaTrash className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );

  return (
    <div className="relative min-h-0">
      {viewMode === 'payment_form' ? renderPaymentForm() : renderDashboard()}
    </div>
  );
};

export default FinancePaymentPage;