import { useState, useMemo } from 'react';
import {
  FaPlus,
  FaTrash,
  FaPencil,
  FaCircleCheck,
  FaChevronDown,
  FaArrowLeft,
  FaFloppyDisk,
} from 'react-icons/fa6';
import { FaTimes } from 'react-icons/fa';
import {
  TbCash,
  TbUser,
  TbFileInvoice,
  TbCalendarSearch,
  TbUserCircle,
  TbCreditCard,
  TbBuildingBank,
  TbQrcode,
  TbReceiptRefund,
} from 'react-icons/tb';
import { MdOutlinePayment } from 'react-icons/md';
import Swal from 'sweetalert2';
import type { PaymentFormData, PaymentItem, PaymentLine, PaymentMethod, PaymentDocumentType } from '../type';
import { LookupField } from '@/components';

// ─── Mock hook (แทน useFinancePayment จริง) ────────────────────────────────────
// TODO: แทนที่ด้วย hook จริงที่ดึงข้อมูลจาก API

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
    setItems((p) => p.map((i) => (i.id === id ? { ...i, ...data, branch_id: data.branch_id ? Number(data.branch_id) : i.branch_id } : i)));
  };

  const deleteItem = (id: number) => {
    setItems((p) => p.filter((i) => i.id !== id));
  };

  const completeItem = (id: number) => {
    setItems((p) => p.map((i) => (i.id === id ? { ...i, status: 'completed' } : i)));
  };

  return { items, addItem, updateItem, deleteItem, completeItem };
};

// ─── Constants ─────────────────────────────────────────────────────────────────

const PAYMENT_METHOD_OPTIONS: { code: PaymentMethod; name: string; icon: React.ReactNode }[] = [
  { code: 'cash', name: 'เงินสด', icon: <TbCash className="w-4 h-4" /> },
  { code: 'transfer', name: 'โอนเงิน', icon: <TbBuildingBank className="w-4 h-4" /> },
  { code: 'cheque', name: 'เช็ค', icon: <TbFileInvoice className="w-4 h-4" /> },
  { code: 'credit_card', name: 'บัตรเครดิต', icon: <TbCreditCard className="w-4 h-4" /> },
  { code: 'qr', name: 'QR Code', icon: <TbQrcode className="w-4 h-4" /> },
];

const DOCUMENT_TYPE_OPTIONS: { code: PaymentDocumentType; name: string }[] = [
  { code: 'booking', name: 'ใบจอง' },
  { code: 'order', name: 'ใบขายสด' },
  { code: 'finance', name: 'ขายไฟแนนซ์' },
  { code: 'installment', name: 'เช่าซื้อ' },
  { code: 'agent', name: 'ขายส่งเอเย่นต์' },
];

const PREFIX_OPTIONS = [
  { code: '01', name: 'นาย' },
  { code: '02', name: 'นาง' },
  { code: '03', name: 'นางสาว' },
];

// ─── Empty States ──────────────────────────────────────────────────────────────

const emptyForm: PaymentFormData = {
  payment_ref_no: '',
  document_no: '',
  document_type: 'booking',
  payment_date: new Date().toISOString().split('T')[0] ?? '',
  branch_id: '01',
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
  transfer_ref: '',
  card_ref: '',
  receipt_no: '',
  cashier_code: '',
  remark: '',
  payment_lines: [],
};

const emptyLine: Omit<PaymentLine, 'id'> = {
  description: '',
  amount_due: 0,
  amount_paid: 0,
  discount: 0,
  net: 0,
};

// ─── Shared Styles ─────────────────────────────────────────────────────────────

const inputCls = 'w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-orange-400 focus:ring-4 focus:ring-orange-500/10 outline-none transition-all text-[15px] font-medium';
const readOnlyCls = 'w-full px-4 py-2.5 rounded-xl border border-gray-100 bg-gray-50 text-gray-500 text-[15px] font-medium cursor-default select-none';
const labelCls = 'text-sm font-bold text-gray-700 block mb-1';

const Field = ({ label, children }: { label: string; children: React.ReactNode }) => (
  <div>
    <label className={labelCls}>{label}</label>
    {children}
  </div>
);

// ─── Collapsible Section ───────────────────────────────────────────────────────

interface CollapsibleSectionProps {
  title: string; subtitle?: string; icon: React.ReactNode;
  badge?: string; defaultOpen?: boolean; children: React.ReactNode;
}

const CollapsibleSection = ({ title, subtitle, icon, badge, defaultOpen = true, children }: CollapsibleSectionProps) => {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="border border-gray-200 rounded-xl overflow-hidden bg-white">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="w-full flex items-center justify-between px-5 py-3.5 text-left hover:bg-gray-50/70 transition-colors group"
      >
        <div className="flex items-center gap-3">
          <span className="flex items-center justify-center w-7 h-7 rounded-lg bg-gray-100 text-gray-500 group-hover:bg-gray-200 transition-colors text-sm">
            {icon}
          </span>
          <div>
            <p className="text-sm font-bold text-gray-800">{title}</p>
            {subtitle && <p className="text-xs text-gray-400 mt-0.5">{subtitle}</p>}
          </div>
          {badge && (
            <span className="ml-1 px-2 py-0.5 rounded-full bg-orange-100 text-orange-600 text-xs font-bold border border-orange-200">
              {badge}
            </span>
          )}
        </div>
        <FaChevronDown className={`w-3.5 h-3.5 text-gray-400 transition-transform duration-200 ${open ? 'rotate-180' : ''}`} />
      </button>
      <div className={`transition-all duration-200 ease-in-out ${open ? 'opacity-100' : 'max-h-0 overflow-hidden opacity-0'}`}>
        <div className="border-t border-gray-100 px-5 py-5">{children}</div>
      </div>
    </div>
  );
};

// ─── Status Badge ──────────────────────────────────────────────────────────────

const StatusBadge = ({ status }: { status: string }) => {
  const map: Record<string, { cls: string; label: string }> = {
    pending: { cls: 'bg-amber-100 text-amber-600 border-amber-200', label: 'รอดำเนินการ' },
    completed: { cls: 'bg-orange-100 text-orange-600 border-orange-200', label: 'เสร็จสิ้น' },
    cancelled: { cls: 'bg-red-100 text-red-500 border-red-200', label: 'ยกเลิก' },
    partial: { cls: 'bg-blue-100 text-blue-500 border-blue-200', label: 'ชำระบางส่วน' },
  };
  const { cls, label } = map[status] ?? { cls: 'bg-gray-100 text-gray-500 border-gray-200', label: status };
  return (
    <span className={`px-3.5 py-1.5 rounded-full text-sm font-bold shadow-sm border ${cls}`}>
      {label}
    </span>
  );
};

// ─── Payment Method Selector ───────────────────────────────────────────────────

const PaymentMethodSelector = ({
  value,
  onChange,
}: {
  value: PaymentMethod;
  onChange: (v: PaymentMethod) => void;
}) => (
  <div className="flex flex-wrap gap-2">
    {PAYMENT_METHOD_OPTIONS.map((opt) => {
      const isActive = value === opt.code;
      return (
        <button
          key={opt.code}
          type="button"
          onClick={() => onChange(opt.code)}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl border text-sm font-semibold transition-all ${
            isActive
              ? 'bg-orange-600 text-white border-orange-600 shadow-md shadow-orange-100'
              : 'bg-white text-gray-600 border-gray-200 hover:border-orange-300 hover:bg-orange-50'
          }`}
        >
          {opt.icon}
          {opt.name}
        </button>
      );
    })}
  </div>
);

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
  while (used.has(candidate)) { nextSeq += 1; candidate = `${prefix}${String(nextSeq).padStart(4, '0')}`; }
  return candidate;
};

// ─── Main Component ────────────────────────────────────────────────────────────

const FinancePaymentPage = () => {
  const { items, addItem, updateItem, deleteItem, completeItem } = useFinancePayment();

  const [viewMode, setViewMode] = useState<'dashboard' | 'payment_form'>('dashboard');
  const [activeTab, setActiveTab] = useState<'payer' | 'lines' | 'summary'>('payer');
  const [editingId, setEditingId] = useState<number | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [formData, setFormData] = useState<PaymentFormData>({ ...emptyForm });
  const [newLine, setNewLine] = useState<Omit<PaymentLine, 'id'>>({ ...emptyLine });

  const set = (patch: Partial<PaymentFormData>) => setFormData((p) => ({ ...p, ...patch }));

  // ── Computed ──
  const totalDue = formData.payment_lines.reduce((s, l) => s + l.amount_due, 0);
  const totalPaid = formData.payment_lines.reduce((s, l) => s + l.amount_paid, 0);
  const totalDiscount = formData.payment_lines.reduce((s, l) => s + l.discount, 0);
  const totalNet = formData.payment_lines.reduce((s, l) => s + l.net, 0);
  const amountChange = formData.amount_paid - totalNet;

  const filteredItems = useMemo(() =>
    items.filter((item) =>
      item.payment_ref_no.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.first_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.last_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.document_no.toLowerCase().includes(searchTerm.toLowerCase())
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
      setActiveTab('payer');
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
      transfer_ref: item.transfer_ref ?? '',
      card_ref: item.card_ref ?? '',
      receipt_no: item.receipt_no,
      cashier_code: item.cashier_code,
      remark: item.remark,
      payment_lines: [],
    });
    setActiveTab('payer');
    setViewMode('payment_form');
  };

  const handleSubmit = () => {
    if (!formData.payment_ref_no || !formData.payment_date || !formData.branch_id) {
      Swal.fire('ข้อมูลไม่ครบ', 'กรุณากรอกข้อมูลให้ครบถ้วน', 'warning'); return;
    }
    if (!formData.first_name || !formData.last_name) {
      Swal.fire('ข้อมูลไม่ครบ', 'กรุณากรอกชื่อ-นามสกุลผู้ชำระ', 'warning'); return;
    }
    const dataToSave: PaymentFormData = { ...formData, amount_change: amountChange };
    if (editingId) { updateItem(editingId, dataToSave); }
    else { addItem(dataToSave); }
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
    if (!newLine.description) {
      Swal.fire('ข้อมูลไม่ครบ', 'กรุณากรอกรายละเอียด', 'warning'); return;
    }
    const net = newLine.amount_paid - newLine.discount;
    setFormData((p) => ({
      ...p,
      payment_lines: [...p.payment_lines, { ...newLine, id: Date.now(), net }],
    }));
    setNewLine({ ...emptyLine });
  };

  const removeLine = (id: number) =>
    setFormData((p) => ({ ...p, payment_lines: p.payment_lines.filter((l) => l.id !== id) }));

  // ─── Render ────────────────────────────────────────────────────────────────

  const renderContent = () => {
    if (viewMode === 'payment_form') {
      return (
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
                    <div className="p-2 bg-orange-50 rounded-lg border border-orange-100 text-orange-600">
                      <TbCash size={20} />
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

              {/* ── Meta ── */}
              <div className="hidden xl:flex items-center gap-6 shrink-0 mx-4 px-6 py-2 bg-gray-50/30 rounded-2xl border border-gray-100/50 shadow-inner">
                <div className="flex items-center gap-3">
                  <div className="p-1.5 bg-white rounded-lg border border-gray-100 text-gray-400 shadow-sm">
                    <TbUserCircle size={18} />
                  </div>
                  <div className="flex flex-col">
                    <span className="text-[10px] font-semibold text-gray-300 uppercase tracking-widest leading-none mb-0.5">ผู้บันทึก</span>
                    <span className="text-[12px] font-semibold text-gray-700">-</span>
                  </div>
                </div>
                <div className="w-px h-6 bg-gray-200/50" />
                <div className="flex items-center gap-3">
                  <div className="p-1.5 bg-white rounded-lg border border-gray-100 text-gray-400 shadow-sm">
                    <TbCalendarSearch size={18} />
                  </div>
                  <div className="flex flex-col">
                    <span className="text-[10px] font-semibold text-gray-300 uppercase tracking-widest leading-none mb-0.5">วันที่บันทึก</span>
                    <span className="text-[12px] font-semibold text-gray-700">{formData.payment_date || '-'}</span>
                  </div>
                </div>
              </div>

              {/* ── Actions ── */}
              <div className="flex items-center gap-2">
                <div className="hidden lg:flex flex-col items-end mr-4">
                  <span className="text-[10px] font-semibold text-gray-400 uppercase tracking-widest leading-none">Payment Ref.</span>
                  <span className="text-[14px] font-medium text-gray-700 tracking-tight leading-none mt-1">{formData.payment_ref_no || '--'}</span>
                </div>
                <div className="w-px h-6 bg-gray-200 mx-2" />
                <button
                  type="button"
                  onClick={handleSubmit}
                  className="whitespace-nowrap px-8 py-2.5 bg-orange-600 text-white rounded-xl hover:bg-orange-700 text-[13px] font-medium flex items-center gap-2 transition-all active:scale-95 border border-orange-500"
                >
                  <FaFloppyDisk className="w-4 h-4" /> บันทึกการรับชำระ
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

            {/* ── Tab Bar ── */}
            <div className="sticky top-[73px] z-62 flex border-b border-gray-100 bg-white px-8 pt-2 shrink-0">
              {[
                { key: 'payer' as const, label: 'ผู้ชำระเงิน (Payer)', icon: <TbUser size={16} />, color: 'orange' },
                { key: 'lines' as const, label: 'รายการชำระ (Lines)', icon: <TbFileInvoice size={16} />, color: 'blue', badge: formData.payment_lines.length > 0 ? formData.payment_lines.length : undefined },
                { key: 'summary' as const, label: 'สรุปการชำระ (Summary)', icon: <TbReceiptRefund size={16} />, color: 'violet' },
              ].map(({ key, label, icon, color, badge }) => {
                const isActive = activeTab === key;
                const styles: Record<string, { tab: string; icon: string }> = {
                  orange: { tab: 'border-orange-500 text-orange-700 bg-orange-50/50', icon: 'bg-white border-orange-100 text-orange-500' },
                  blue: { tab: 'border-blue-500 text-blue-700 bg-blue-50/50', icon: 'bg-white border-blue-100 text-blue-500' },
                  violet: { tab: 'border-violet-500 text-violet-700 bg-violet-50/50', icon: 'bg-white border-violet-100 text-violet-500' },
                };
                const s = styles[color];
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setActiveTab(key)}
                    className={`flex items-center gap-3 px-8 py-4 text-sm font-medium transition-all border-b-4 rounded-t-2xl ${isActive ? s.tab : 'border-transparent text-gray-400 hover:text-gray-600 hover:bg-gray-50'}`}
                  >
                    <div className={`p-1.5 rounded-lg border transition-colors ${isActive ? s.icon : 'bg-gray-50 border-gray-100 text-gray-400'}`}>
                      {icon}
                    </div>
                    {label}
                    {badge !== undefined && (
                      <span className="bg-blue-500 text-white text-[10px] font-semibold rounded-full w-5 h-5 flex items-center justify-center ml-2">
                        {badge}
                      </span>
                    )}
                  </button>
                );
              })}
              <div className="flex-1" />
              <div className="flex items-center pr-10">
                <span className="px-3 py-1 bg-orange-50 border border-orange-100 rounded-lg text-[10px] font-medium text-orange-600 uppercase tracking-widest">
                  {editingId ? `Edit / ${formData.payment_ref_no}` : 'New Payment'}
                </span>
              </div>
            </div>

            {/* ── Tab Content ── */}
            <div className="flex-1 min-h-0 bg-transparent p-8 space-y-4">

              {/* ── Tab: ผู้ชำระเงิน ── */}
              {activeTab === 'payer' && (
                <div className="animate-in fade-in duration-300 space-y-4">
                  <CollapsibleSection
                    title="รายละเอียดผู้ชำระเงิน"
                    subtitle="ข้อมูลสาขา วันที่ เอกสารต้นทาง และข้อมูลผู้ชำระ"
                    icon={<TbUser className="w-4 h-4" />}
                    defaultOpen
                  >
                    <div className="space-y-6">

                      {/* หมวด 1: ข้อมูลการรับชำระ */}
                      <div>
                        <p className="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-3">ข้อมูลการรับชำระ</p>
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-5 gap-y-4">
                          
                          <Field label="รับชำระที่สาขา *">
                            <input type="text" value={formData.branch_id} onChange={(e) => set({ branch_id: e.target.value })} className={inputCls} placeholder="01" />
                            </Field>

                          <Field label="เลขที่อ้างอิงการรับชำระ *">
                            <input type="text" value={formData.payment_ref_no} readOnly className={readOnlyCls} />
                          </Field>
                        
                        
                          <Field label="วันที่รับชำระ *">
                            <input type="date" value={formData.payment_date} onChange={(e) => set({ payment_date: e.target.value })} className={inputCls} />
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
                          <Field label="เลขที่เอกสารต้นทาง">
                            <input type="text" value={formData.document_no} onChange={(e) => set({ document_no: e.target.value })} className={inputCls} placeholder="BK-2026-0001" />
                          </Field>
                          <Field label="เลขที่ใบเสร็จ">
                            <input type="text" value={formData.receipt_no} onChange={(e) => set({ receipt_no: e.target.value })} className={inputCls} placeholder="RC-2026-0001" />
                          </Field>
                          <Field label="รหัสแคชเชียร์">
                            <input type="text" value={formData.cashier_code} onChange={(e) => set({ cashier_code: e.target.value })} className={inputCls} placeholder="CASH-01" />
                          </Field>
                        </div>
                      </div>

                      <hr className="border-gray-100" />

                      {/* หมวด 2: ข้อมูลผู้ชำระ */}
                      <div>
                        <p className="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-3">ข้อมูลผู้ชำระเงิน</p>
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-5 gap-y-4">
                          <Field label="รหัสลูกค้า">
                            <input type="text" value={formData.customer_id} onChange={(e) => set({ customer_id: e.target.value })} className={inputCls} placeholder="CUST-001" />
                          </Field>
                          <Field label="คำนำหน้า">
                            <select value={formData.prefix} onChange={(e) => set({ prefix: e.target.value })} className={inputCls}>
                              <option value="">-- เลือกคำนำหน้า --</option>
                              {PREFIX_OPTIONS.map((o) => <option key={o.code} value={o.name}>{o.name}</option>)}
                            </select>
                          </Field>
                          <div /> {/* spacer */}
                          <Field label="ชื่อจริง *">
                            <input type="text" value={formData.first_name} onChange={(e) => set({ first_name: e.target.value })} className={inputCls} placeholder="ชื่อจริง" />
                          </Field>
                          <Field label="นามสกุล *">
                            <input type="text" value={formData.last_name} onChange={(e) => set({ last_name: e.target.value })} className={inputCls} placeholder="นามสกุล" />
                          </Field>
                        </div>
                      </div>

                      <hr className="border-gray-100" />

                      {/* หมวด 3: วิธีการชำระ */}
                      <div>
                        <p className="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-3">วิธีการชำระเงิน</p>
                        <PaymentMethodSelector
                          value={formData.payment_method}
                          onChange={(v) => set({ payment_method: v })}
                        />

                        {/* ── ช่องเพิ่มเติมตามวิธีชำระ ── */}
                        {formData.payment_method === 'cheque' && (
                          <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-x-5 gap-y-4 p-4 bg-amber-50 rounded-xl border border-amber-100">
                            <Field label="เลขที่เช็ค">
                              <input type="text" value={formData.cheque_no} onChange={(e) => set({ cheque_no: e.target.value })} className={inputCls} placeholder="CHQ-001" />
                            </Field>
                            <Field label="ธนาคาร">
                              <input type="text" value={formData.cheque_bank} onChange={(e) => set({ cheque_bank: e.target.value })} className={inputCls} placeholder="ธนาคารกรุงไทย" />
                            </Field>
                            <Field label="วันที่เช็ค">
                              <input type="date" value={formData.cheque_date} onChange={(e) => set({ cheque_date: e.target.value })} className={inputCls} />
                            </Field>
                          </div>
                        )}

                        {formData.payment_method === 'transfer' && (
                          <div className="mt-4 p-4 bg-blue-50 rounded-xl border border-blue-100">
                            <Field label="เลขอ้างอิงการโอน">
                              <input type="text" value={formData.transfer_ref} onChange={(e) => set({ transfer_ref: e.target.value })} className={inputCls} placeholder="TXN-XXXXXXXXXX" />
                            </Field>
                          </div>
                        )}

                        {formData.payment_method === 'credit_card' && (
                          <div className="mt-4 p-4 bg-purple-50 rounded-xl border border-purple-100">
                            <Field label="เลขอ้างอิงบัตร">
                              <input type="text" value={formData.card_ref} onChange={(e) => set({ card_ref: e.target.value })} className={inputCls} placeholder="CARD-XXXX-XXXX" />
                            </Field>
                          </div>
                        )}
                      </div>

                      <hr className="border-gray-100" />

                      {/* หมวด 4: หมายเหตุ */}
                      <Field label="หมายเหตุ">
                        <textarea value={formData.remark} onChange={(e) => set({ remark: e.target.value })} className={`${inputCls} resize-none`} rows={2} />
                      </Field>

                    </div>
                  </CollapsibleSection>
                </div>
              )}

              {/* ── Tab: รายการชำระ ── */}
              {activeTab === 'lines' && (
                <div className="animate-in fade-in duration-300">
                  <CollapsibleSection
                    title="รายการชำระเงิน"
                    subtitle="เพิ่มรายการค้างชำระและระบุยอดชำระจริง"
                    icon={<TbFileInvoice className="w-4 h-4" />}
                    badge={formData.payment_lines.length > 0 ? `${formData.payment_lines.length} รายการ` : undefined}
                    defaultOpen
                  >
                    {/* Add line form */}
                    <div className="bg-gray-50 rounded-xl p-4 mb-4">
                      <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-3">เพิ่มรายการใหม่</p>
                      <div className="flex items-end gap-2 flex-wrap">
                        <div className="flex-1 min-w-48">
                          <Field label="รายละเอียด">
                            <input type="text" value={newLine.description} onChange={(e) => setNewLine({ ...newLine, description: e.target.value })} className={inputCls} placeholder="ค่างวดที่ 1 / เงินมัดจำ..." />
                          </Field>
                        </div>
                        <div className="w-32 shrink-0">
                          <Field label="ยอดค้างชำระ">
                            <input type="number" value={newLine.amount_due} min={0} onChange={(e) => setNewLine({ ...newLine, amount_due: Number(e.target.value) })} className={inputCls} />
                          </Field>
                        </div>
                        <div className="w-32 shrink-0">
                          <Field label="ยอดชำระ">
                            <input type="number" value={newLine.amount_paid} min={0} onChange={(e) => setNewLine({ ...newLine, amount_paid: Number(e.target.value) })} className={inputCls} />
                          </Field>
                        </div>
                        <div className="w-28 shrink-0">
                          <Field label="ส่วนลด">
                            <input type="number" value={newLine.discount} min={0} onChange={(e) => setNewLine({ ...newLine, discount: Number(e.target.value) })} className={inputCls} />
                          </Field>
                        </div>
                        <div className="w-28 shrink-0">
                          <Field label="ยอดสุทธิ">
                            <input type="number" readOnly value={newLine.amount_paid - newLine.discount} className={readOnlyCls} />
                          </Field>
                        </div>
                        <button
                          onClick={addLine}
                          className="mb-0.5 inline-flex items-center gap-1.5 px-4 py-2.5 bg-orange-600 text-white text-xs font-bold rounded-xl hover:bg-orange-700 transition-colors"
                        >
                          <FaPlus className="w-3 h-3" /> เพิ่ม
                        </button>
                      </div>
                    </div>

                    {/* Lines table */}
                    {formData.payment_lines.length === 0 ? (
                      <div className="text-center py-8 text-gray-400">
                        <TbFileInvoice className="w-8 h-8 mx-auto mb-2 text-gray-300" />
                        <p className="text-xs">ยังไม่มีรายการชำระ</p>
                      </div>
                    ) : (
                      <div className="overflow-x-auto rounded-xl border border-gray-100">
                        <table className="w-full text-sm">
                          <thead className="bg-gray-50">
                            <tr>
                              {['#', 'รายละเอียด', 'ยอดค้างชำระ', 'ยอดชำระ', 'ส่วนลด', 'ยอดสุทธิ', ''].map((h) => (
                                <th key={h} className="px-3 py-2.5 text-left text-[10px] font-bold text-gray-400 tracking-widest uppercase">{h}</th>
                              ))}
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-gray-50 bg-white">
                            {formData.payment_lines.map((line, idx) => (
                              <tr key={line.id} className="hover:bg-gray-50/60 group">
                                <td className="px-3 py-2.5 text-xs text-gray-400">{idx + 1}</td>
                                <td className="px-3 py-2.5 text-sm text-gray-700">{line.description}</td>
                                <td className="px-3 py-2.5 text-sm text-gray-600 tabular-nums text-right">{line.amount_due.toLocaleString()}</td>
                                <td className="px-3 py-2.5 text-sm text-gray-600 tabular-nums text-right">{line.amount_paid.toLocaleString()}</td>
                                <td className="px-3 py-2.5 text-sm text-red-400 tabular-nums text-right">{line.discount > 0 ? `-${line.discount.toLocaleString()}` : '—'}</td>
                                <td className="px-3 py-2.5 text-sm font-bold text-gray-800 tabular-nums text-right">{line.net.toLocaleString()}</td>
                                <td className="px-3 py-2.5">
                                  <button onClick={() => removeLine(line.id)} className="opacity-0 group-hover:opacity-100 p-1.5 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 transition-all">
                                    <FaTrash className="w-3 h-3" />
                                  </button>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                          <tfoot className="bg-gray-50">
                            <tr className="border-t border-gray-200">
                              <td colSpan={2} className="px-3 py-2.5 text-xs font-bold text-gray-500 text-right uppercase">รวม</td>
                              <td className="px-3 py-2.5 text-sm font-bold text-gray-800 text-right tabular-nums">{totalDue.toLocaleString()}</td>
                              <td className="px-3 py-2.5 text-sm font-bold text-gray-800 text-right tabular-nums">{totalPaid.toLocaleString()}</td>
                              <td className="px-3 py-2.5 text-sm font-bold text-red-400 text-right tabular-nums">{totalDiscount > 0 ? `-${totalDiscount.toLocaleString()}` : '—'}</td>
                              <td className="px-3 py-2.5 text-sm font-black text-orange-700 text-right tabular-nums">฿{totalNet.toLocaleString()}</td>
                              <td />
                            </tr>
                          </tfoot>
                        </table>
                      </div>
                    )}
                  </CollapsibleSection>
                </div>
              )}

              {/* ── Tab: สรุปการชำระ ── */}
              {activeTab === 'summary' && (
                <div className="animate-in fade-in duration-300 space-y-4">
                  <CollapsibleSection
                    title="สรุปการชำระเงิน"
                    subtitle="ยอดรวม ยอดที่ชำระ และเงินทอน"
                    icon={<TbReceiptRefund className="w-4 h-4" />}
                    defaultOpen
                  >
                    <div className="space-y-6">
                      {/* summary cards */}
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                        {[
                          { label: 'ยอดค้างชำระรวม', value: totalDue, color: 'text-gray-800' },
                          { label: 'ส่วนลดรวม', value: totalDiscount, color: 'text-red-500' },
                          { label: 'ยอดสุทธิที่ต้องชำระ', value: totalNet, color: 'text-orange-700' },
                          { label: 'เงินทอน', value: amountChange >= 0 ? amountChange : 0, color: 'text-blue-600' },
                        ].map(({ label, value, color }) => (
                          <div key={label} className="bg-gray-50 rounded-xl border border-gray-100 px-4 py-4">
                            <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-2">{label}</p>
                            <p className={`text-xl font-black tabular-nums ${color}`}>฿{value.toLocaleString('th-TH', { minimumFractionDigits: 2 })}</p>
                          </div>
                        ))}
                      </div>

                      <hr className="border-gray-100" />

                      {/* ยอดที่รับจริง */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-5 gap-y-4">
                        <Field label="ยอดสุทธิที่ต้องชำระ">
                          <input type="number" readOnly value={totalNet} className={readOnlyCls} />
                        </Field>
                        <Field label="ยอดที่ลูกค้าชำระจริง">
                          <input type="number" value={formData.amount_paid} min={0} onChange={(e) => set({ amount_paid: Number(e.target.value) })} className={inputCls} />
                        </Field>
                        <Field label="เงินทอน">
                          <input
                            type="number"
                            readOnly
                            value={amountChange >= 0 ? amountChange : 0}
                            className={`${readOnlyCls} ${amountChange < 0 ? 'text-red-500' : 'text-orange-600'}`}
                          />
                        </Field>
                        {amountChange < 0 && (
                          <div className="sm:col-span-2">
                            <div className="p-3 rounded-xl bg-red-50 border border-red-100 text-red-600 text-sm font-semibold">
                              ⚠️ ยอดที่ชำระยังไม่ครบ — ขาดอีก ฿{Math.abs(amountChange).toLocaleString()}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </CollapsibleSection>
                </div>
              )}

            </div>
          </div>
        </div>
      );
    }

    // ── Dashboard ──
    return (
      <div className="space-y-6 animate-in fade-in duration-500">

        {/* Header */}
        <section className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 overflow-hidden relative">
          <div className="absolute top-0 right-0 w-64 h-64 bg-orange-50 rounded-full blur-3xl opacity-50 -translate-y-1/2 translate-x-1/2" />
          <div className="relative z-10">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-3 bg-orange-50 rounded-xl border border-orange-100 text-orange-600 shadow-sm">
                <TbCash size={28} />
              </div>
              <div>
                <h2 className="text-2xl font-semibold text-gray-800 tracking-tight">การจัดการรับชำระเงิน</h2>
                <p className="mt-1 text-sm font-medium text-gray-500">
                  ศูนย์กลางการบันทึกการรับชำระ ออกใบเสร็จ และตรวจสอบสถานะการชำระ
                </p>
              </div>
            </div>

            <h3 className="text-[11px] font-semibold text-gray-400 uppercase tracking-widest mb-4 px-1">รายการบันทึกด่วน (Quick Actions)</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
              <button
                onClick={() => handleNew(true)}
                className="text-left rounded-xl border border-orange-100 bg-gradient-to-br from-orange-50 to-white px-5 py-5 hover:border-orange-300 hover:shadow-md transition-all active:scale-[0.98] group"
              >
                <div className="flex items-center gap-3 mb-3">
                  <div className="p-2.5 bg-orange-100 text-orange-700 rounded-lg group-hover:bg-orange-500 group-hover:text-white transition-colors shadow-inner border border-orange-200 group-hover:border-orange-600">
                    <MdOutlinePayment size={18} />
                  </div>
                  <p className="font-semibold text-gray-800 text-[15px] group-hover:text-orange-700 transition-colors">บันทึกการรับชำระ</p>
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
            { label: 'Total Payments', value: `${filteredItems.length} รายการ`, color: 'text-blue-600', border: 'border-blue-100' },
            { label: 'มูลค่ารวม', value: `฿${filteredItems.reduce((s, i) => s + (i.grand_total ?? 0), 0).toLocaleString()}`, color: 'text-gray-800', border: 'border-gray-100' },
            { label: 'COMPLETED / เสร็จสิ้น', value: `${filteredItems.filter(i => i.status === 'completed').length} รายการ`, color: 'text-orange-600', border: 'border-orange-100' },
            { label: 'PENDING / รอดำเนินการ', value: `${filteredItems.filter(i => i.status === 'pending').length} รายการ`, color: 'text-amber-600', border: 'border-amber-100' },
          ].map(({ label, value, color, border }) => (
            <div key={label} className={`bg-white rounded-2xl shadow-sm border ${border} p-5 flex flex-col justify-center items-center text-center`}>
              <p className="text-[11px] font-medium text-gray-400 uppercase tracking-widest">{label}</p>
              <p className={`text-2xl font-medium mt-2 ${color}`}>{value}</p>
            </div>
          ))}
        </section>

        {/* Search */}
        <section className="bg-white rounded-2xl border border-gray-100 shadow-sm">
          <div className="px-6 py-4 border-b border-gray-50 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-orange-50 rounded-lg text-orange-600"><TbCash size={18} /></div>
              <h3 className="font-bold text-gray-800">รายการรับชำระ (Payment Records)</h3>
            </div>
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="ค้นหาเลขที่, ชื่อลูกค้า, เอกสาร..."
              className="px-4 py-2 rounded-xl border border-gray-200 text-sm w-64 focus:outline-none focus:border-orange-400 focus:ring-4 focus:ring-orange-500/10"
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
                    {['เลขที่อ้างอิง', 'วันที่', 'เอกสารต้นทาง', 'ชื่อผู้ชำระ', 'วิธีชำระ', 'ยอดชำระ', 'สถานะ', 'เครื่องมือ'].map((h) => (
                      <th key={h} className="px-4 py-3 text-left text-[10px] font-bold text-gray-400 uppercase tracking-widest whitespace-nowrap">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {filteredItems.map((item) => (
                    <tr key={item.id} onClick={() => openEdit(item.id)} className="hover:bg-gray-50/60 cursor-pointer transition-colors group">
                      <td className="px-4 py-3 font-bold text-orange-600 font-mono text-xs">{item.payment_ref_no}</td>
                      <td className="px-4 py-3 text-gray-600 text-xs tabular-nums">{item.payment_date}</td>
                      <td className="px-4 py-3 text-gray-600 text-xs font-mono">{item.document_no || '-'}</td>
                      <td className="px-4 py-3 font-semibold text-gray-800">{item.prefix}{item.first_name} {item.last_name}</td>
                      <td className="px-4 py-3">
                        <span className="px-2 py-0.5 rounded-md text-xs font-bold bg-gray-100 text-gray-600">
                          {PAYMENT_METHOD_OPTIONS.find(o => o.code === item.payment_method)?.name ?? item.payment_method}
                        </span>
                      </td>
                      <td className="px-4 py-3 font-bold text-gray-800 tabular-nums">฿{(item.grand_total ?? 0).toLocaleString()}</td>
                      <td className="px-4 py-3"><StatusBadge status={item.status} /></td>
                      <td className="px-4 py-3">
                        {item.status === 'pending' && (
                          <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-all">
                            <button onClick={(e) => { e.stopPropagation(); openEdit(item.id); }} className="w-9 h-9 rounded-xl flex items-center justify-center bg-white border-2 border-gray-100 text-blue-600 hover:border-blue-500 hover:bg-blue-50 transition-all">
                              <FaPencil className="w-3.5 h-3.5" />
                            </button>
                            <button onClick={(e) => { e.stopPropagation(); handleComplete(item.id); }} className="w-9 h-9 rounded-xl flex items-center justify-center bg-white border-2 border-gray-100 text-orange-600 hover:border-orange-500 hover:bg-orange-50 transition-all">
                              <FaCircleCheck className="w-3.5 h-3.5" />
                            </button>
                            <button onClick={(e) => { e.stopPropagation(); handleDelete(item.id); }} className="w-9 h-9 rounded-xl flex items-center justify-center bg-white border-2 border-gray-100 text-red-500 hover:border-red-500 hover:bg-red-50 transition-all">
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
  };

  return <div className="relative min-h-0">{renderContent()}</div>;
};

export default FinancePaymentPage;