import { useState, useMemo } from 'react';
import {
  FaFloppyDisk, FaPlus, FaTrash,
  FaPencil, FaCircleCheck, FaChevronDown, FaArrowLeft,
} from 'react-icons/fa6';
import { FaTimes } from 'react-icons/fa';

import {
  TbReceipt2, TbUser, TbTool, TbCurrencyBaht,
  TbFileText, TbShield, TbReportMoney, TbGift,
  TbSearch,
  TbActivity,
  TbReceipt,
  TbCar,
  TbInfoCircle,
    TbCalendarSearch, TbUserCircle
} from 'react-icons/tb';
import { MdOutlineBookmarkAdd } from 'react-icons/md';
import Swal from 'sweetalert2';
import { useSalesOrder } from '../hook/useSalesOrder';
import { LookupField, LookupModal, Pagination, SearchBar, InquiryButton, PageHeader, ScrollToTop } from '../../../stock/components';
import { formatDate } from '../../../stock/utils/formatDate';
import { usePagination } from '../../../stock/hooks/usePagination';
import { useSetupBranch } from '../../../parameters';
import type { SalesAccessoryItem } from '../types';
import { DashboardMainTable, ActionSpeedDial } from '@/components';
import { useNavigate } from 'react-router-dom'


// ─── Shared Styles ─────────────────────────────────────────────────────────────

const inputCls =
  'w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-accent-400 focus:ring-4 focus:ring-accent-500/10 outline-none transition-all text-[15px] font-medium';
const labelCls = 'text-sm font-bold text-gray-700 block mb-1';
const readOnlyCls = 'w-full px-4 py-2.5 rounded-xl border border-gray-100 bg-gray-50 text-gray-500 text-[15px] font-medium cursor-default select-none';

// ─── Empty Accessory ───────────────────────────────────────────────────────────

const emptyAccessory: Omit<SalesAccessoryItem, 'id'> = {
  code: '',
  name: '',
  is_gift: 'N',
  quantity: 1,
  unit_price: 0,
  discount: 0,
  source: 'internal',
};

const CASH_PAYMENT_OPTIONS = [
  { code: 'CASH', name: 'เงินสด' },
  { code: 'TRANSFER', name: 'เงินโอน' },
  { code: 'CREDIT_CARD', name: 'บัตรเครดิต' },
  { code: 'DEBIT_CARD', name: 'บัตรเดบิต' },
  { code: 'CHEQUE', name: 'เช็ค' },
  { code: 'QR', name: 'QR Code' },
];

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
            <span className="ml-1 px-2 py-0.5 rounded-full bg-accent-100 text-accent-600 text-xs font-bold border border-accent-200">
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

// ─── Field ─────────────────────────────────────────────────────────────────────

const Field = ({ label, children }: { label: string; children: React.ReactNode }) => (
  <div>
    <label className={labelCls}>{label}</label>
    {children}
  </div>
);

// ─── Status Badge ──────────────────────────────────────────────────────────────

const StatusBadge = ({ status }: { status: string }) => {
  const map: Record<string, { cls: string; label: string }> = {
    pending: { cls: 'bg-accent-100 text-accent-600 border-accent-200', label: 'รอดำเนินการ' },
    completed: { cls: 'bg-green-100 text-green-600 border-green-200', label: 'เสร็จสิ้น' },
    cancelled: { cls: 'bg-red-100 text-red-500 border-red-200', label: 'ยกเลิก' },
  };
  const { cls, label } = map[status] ?? { cls: 'bg-gray-100 text-gray-500 border-gray-200', label: status };
  return (
    <span className={`px-3.5 py-1.5 rounded-full text-sm font-bold shadow-sm border ${cls}`}>
      {label}
    </span>
  );
};

// ══════════════════════════════════════════════════════════════════════════════
// MAIN COMPONENT
// ══════════════════════════════════════════════════════════════════════════════

const SalesOrderPage = () => {
  const navigate = useNavigate()
  const {
    formData,
    setField,
    resetForm,
    submitOrder,
    items, addItem, updateItem, deleteItem, completeItem,
  } = useSalesOrder();

  const { items: branches } = useSetupBranch();

  // ── View / Navigation State ─────────────────────────────────────────────────
  const [viewMode, setViewMode] = useState<'dashboard' | 'sales_form'>('dashboard');
  const [activeTab, setActiveTab] = useState<'customer' | 'accessories' | 'pricing' | 'activities' | 'insurance' | 'payment'>('customer');
  const [editingId, setEditingId] = useState<number | null>(null);

  // ── Dashboard State ─────────────────────────────────────────────────────────
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedOrderId, setSelectedOrderId] = useState<number | null>(null);

  // ── Form-only State ─────────────────────────────────────────────────────────
  const [newAcc, setNewAcc] = useState<Omit<SalesAccessoryItem, 'id'>>({ ...emptyAccessory });

  // ── Popup State ─────────────────────────────────────────────────────────────
  const [customerDetailOpen, setCustomerDetailOpen] = useState(false);
  const [chassisDetailOpen, setChassisDetailOpen] = useState(false);
  const [pricingDetailOpen, setPricingDetailOpen] = useState(false);
  const [cashPaymentOpen, setCashPaymentOpen] = useState(false);
  const [cashPaymentRowIdx, setCashPaymentRowIdx] = useState<number>(0);

  // ── statusFilter State ─────────────────────────────────────────────────────────
  const [statusFilter, setStatusFilter] = useState<'all' | 'pending' | 'completed'>('all');

  // ── Lookup Modal State ──────────────────────────────────────────────────────
  const [branchModalOpen, setBranchModalOpen] = useState(false);
  const [bookingModalOpen, setBookingModalOpen] = useState(false);
  const [quotationModalOpen, setQuotationModalOpen] = useState(false);
  const [customerModalOpen, setCustomerModalOpen] = useState(false);
  const [prefixModalOpen, setPrefixModalOpen] = useState(false);
  const [chassisModalOpen, setChassisModalOpen] = useState(false);
  const [paymentMethodModalOpen, setPaymentMethodModalOpen] = useState(false);
  const [salespersonModalOpen, setSalespersonModalOpen] = useState(false);
  const [salesActivityModalOpen, setSalesActivityModalOpen] = useState(false);
  const [referrerModalOpen, setReferrerModalOpen] = useState(false);

  // ── Derived ─────────────────────────────────────────────────────────────────
  const activeBranches = branches.filter((b) => b.is_active);
  const accessories: SalesAccessoryItem[] = formData.accessories ?? [];
  const paymentItems: any[] = formData.paymentItems ?? [
    { id: Date.now(), paidBy: '', label: '', hasTax: false, amount: 0, discount: 0 },
  ];

  const filteredItems = useMemo(() =>
  items.filter((item) => {
    const matchSearch =
      (item.order_code ?? '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (item.first_name ?? '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (item.last_name ?? '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (item.salesperson_code ?? '').toLowerCase().includes(searchTerm.toLowerCase());

    const matchStatus = statusFilter === 'all' || item.status === statusFilter;
    return matchSearch && matchStatus;
  }),
  [items, searchTerm, statusFilter],
);

  const { currentPage, pageSize, paginatedItems, totalItems, setCurrentPage, setPageSize } =
    usePagination(filteredItems);

  const accessoryTotal = accessories.reduce(
    (sum, a) => sum + (a.unit_price * a.quantity - a.discount), 0,
  );

  const giftTotal = accessories.filter(a => a.is_gift === 'Y').reduce((s, a) => s + (a.unit_price * a.quantity - a.discount), 0);
  const nonGiftTotal = accessories.filter(a => a.is_gift !== 'Y').reduce((s, a) => s + (a.unit_price * a.quantity - a.discount), 0);
  const giftVat = giftTotal * ((formData.vatRate ?? 7) / 100);
  const paidOnBehalf = nonGiftTotal;
  const totalWithGift = giftTotal + nonGiftTotal;

  const vehicleNet = (formData.vehiclePrice ?? 0) - (formData.cashDiscount ?? 0);
  const grandTotal = vehicleNet + accessoryTotal;

  // ── Helpers ─────────────────────────────────────────────────────────────────
  const fireOnTop = (title: string, text: string, icon: 'warning' | 'success') =>
    Swal.fire({ title, text, icon });

  const resetAndGoForm = () => {
    resetForm();
    setEditingId(null);
    setActiveTab('customer');
    setNewAcc({ ...emptyAccessory });
    setViewMode('sales_form');
  };

  // ── Handlers ────────────────────────────────────────────────────────────────

  const handleNew = (isQuickAction = false) => {
    if (isQuickAction) { resetAndGoForm(); return; }
    Swal.fire({
      title: 'เริ่มรายการใหม่?',
      text: 'ข้อมูลที่พิมพ์ค้างไว้จะถูกล้างทั้งหมด',
      icon: 'question',
      showCancelButton: true,
      confirmButtonText: 'ยืนยัน',
      cancelButtonText: 'ยกเลิก',
    }).then((r) => { if (r.isConfirmed) resetAndGoForm(); });
  };

  const handleEdit = (id: number) => {
    const item = (items as any[]).find((i: any) => i.id === id);
    if (!item) return;
    setEditingId(id);
    setSelectedOrderId(id);
    setActiveTab('customer');
    setNewAcc({ ...emptyAccessory });
    setViewMode('sales_form');
  };

  const handleSave = () => {
    if (!formData.contractDate) {
      fireOnTop('ข้อมูลไม่ครบ', 'กรุณาระบุวันทำสัญญา', 'warning'); return;
    }
    if (!formData.firstName || !formData.lastName) {
      fireOnTop('ข้อมูลไม่ครบ', 'กรุณากรอกชื่อ-นามสกุลลูกค้า', 'warning'); return;
    }
    const payload = submitOrder();
    if (editingId && updateItem) {
      updateItem(editingId, payload);
      fireOnTop('สำเร็จ', 'แก้ไขรายการขายสดเรียบร้อย', 'success');
    } else if (addItem) {
      addItem(payload);
      fireOnTop('สำเร็จ', 'บันทึกรายการขายสดเรียบร้อย', 'success');
    } else {
      fireOnTop('สำเร็จ', 'บันทึกรายการขายสดเรียบร้อย (Mockup)', 'success');
    }
    setViewMode('dashboard');
  };

  const handleDelete = async (id: number) => {
    const r = await Swal.fire({
      title: 'ยืนยันการยกเลิก', text: 'ต้องการยกเลิกรายการขายสดนี้?', icon: 'warning',
      showCancelButton: true, confirmButtonColor: '#ef4444', cancelButtonColor: '#6b7280',
      confirmButtonText: 'ยกเลิกรายการ', cancelButtonText: 'ไม่',
    });
    if (r.isConfirmed && deleteItem) { deleteItem(id); Swal.fire('ยกเลิกแล้ว', '', 'success'); }
  };

  const handleComplete = async (id: number) => {
    const r = await Swal.fire({
      title: 'ยืนยันการปิดการขาย', text: 'ต้องการปิดรายการขายสดนี้?', icon: 'question',
      showCancelButton: true, confirmButtonColor: '#10b981', cancelButtonColor: '#6b7280',
      confirmButtonText: 'ปิดการขาย', cancelButtonText: 'ยกเลิก',
    });
    if (r.isConfirmed && completeItem) { completeItem(id); Swal.fire('สำเร็จ', 'ปิดรายการขายสดเรียบร้อย', 'success'); }
  };

  const addAccessory = (source: 'internal' | 'external') => {
    if (!newAcc.code || !newAcc.name) {
      fireOnTop('ข้อมูลไม่ครบ', 'กรุณากรอกรหัสและชื่ออุปกรณ์', 'warning');
      return;
    }
    setField('accessories', [...accessories, { ...newAcc, id: Date.now(), source }]);
    setNewAcc({ ...emptyAccessory });
  };

  const removeAccessory = (id: number) =>
    setField('accessories', accessories.filter((a) => a.id !== id));

  // ── Lookup data helpers ──────────────────────────────────────────────────────
  const inquiryRows = filteredItems.map((item: any) => ({
    ...item,
    contract_date_display: formatDate(item.contractDate),
    full_name: item.customerName,
  }));

  const branchLookupData = activeBranches.map((b: any) => ({
    id: b.id, branch_code: b.branch_code ?? `BR-${b.id}`, branch_name: b.branch_name,
  }));

  const makeLookup = (key: string) =>
    Array.from(new Set((items as any[]).map((i: any) => i[key]).filter(Boolean))).map((v) => ({ [key]: v }));

  const bookingLookupData = makeLookup('bookingNo').map(v => ({ bookingNo: v.bookingNo }));
  const quotationLookupData = makeLookup('quotationNo').map(v => ({ quotationNo: v.quotationNo }));
  const chassisLookupData = makeLookup('chassisNo').map(v => ({ chassisNo: v.chassisNo }));
  const paymentMethodLookupData = makeLookup('paymentMethod').map(v => ({ paymentMethod: v.paymentMethod }));
  const salespersonLookupData = makeLookup('salespersonId').map(v => ({ salespersonId: v.salespersonId }));
  const salesActivityLookupData = makeLookup('salesActivity').map(v => ({ salesActivity: v.salesActivity }));
  const referrerLookupData = makeLookup('referrer').map(v => ({ referrer: v.referrer }));
  const prefixLookupData = makeLookup('prefix').map(v => ({ prefix: v.prefix }));
  const customerLookupData = Array.from(
    new Map((items as any[]).filter((i: any) => i.customerCode || i.customerName)
      .map((i: any) => [i.customerCode, { customerCode: i.customerCode, customerName: i.customerName }])
    ).values()
  );

  const hasCustomer = !!(formData as any).customerId || !!(formData as any).customer_id;

  // ════════════════════════════════════════════════════════════════════════════
  // RENDER: Form View
  // ════════════════════════════════════════════════════════════════════════════

  const renderFormView = () => (
    <div className="animate-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col h-full bg-white">

        {/* ── Sticky Top Bar ── */}
        <div className="sticky top-0 z-30 backdrop-blur-md bg-white/95 px-8 py-4 border-b border-gray-100 flex items-center justify-between gap-4 shrink-0 shadow-sm">
          <div className="flex-1 flex items-center gap-3">
            <div className="flex items-center gap-2 pr-4 border-r border-gray-100">
              <button
                onClick={() => setViewMode('dashboard')}
                className="p-2.5 bg-gray-50 hover:bg-gray-200 text-gray-500 rounded-xl transition-all active:scale-90"
              >
                <FaArrowLeft size={16} />
              </button>
              <PageHeader
                icon={TbReceipt2}
                title="บันทึกการขายสด"
                breadcrumbs={[{ label: 'Sales' }, { label: 'Order Form', active: true }]}
              />
            </div>

            <button
              type="button"
              onClick={() => handleNew(false)}
              className="whitespace-nowrap px-4 py-2 border border-blue-200 rounded-xl bg-blue-50/50 hover:bg-blue-100 text-[13px] font-semibold text-blue-700 flex items-center gap-2 transition-all active:scale-95"
            >
              <div className="w-5 h-5 rounded-md bg-blue-200 flex items-center justify-center font-semibold text-[10px] text-blue-700 shadow-sm">+</div>
              เริ่มรายการใหม่
            </button>

            <InquiryButton
              title="สอบถามใบขายสด (Sales Inquiry)"
              columns={[
                { key: 'saleDocumentNo', label: 'เลขที่เอกสาร', width: '180px' },
                { key: 'contract_date_display', label: 'วันทำสัญญา', width: '140px' },
                { key: 'full_name', label: 'ชื่อลูกค้า' },
                { key: 'productCode', label: 'รหัสสินค้า' },
              ]}
              data={inquiryRows}
              selectedRowId={selectedOrderId}
              selectOnRowClick
              onSelect={(row) => handleEdit(row.id as number)}
              customTrigger={(onClick) => (
                <button
                  type="button"
                  onClick={onClick}
                  className="whitespace-nowrap px-4 py-2 border border-indigo-200 rounded-xl hover:bg-indigo-50 bg-white text-[13px] font-semibold text-indigo-700 flex items-center gap-2 transition-all active:scale-95"
                >
                  <div className="w-5 h-5 rounded-md bg-indigo-50 flex items-center justify-center font-semibold text-[10px] text-indigo-500 shadow-sm">?</div>
                  สอบถาม
                </button>
              )}
            />
          </div>
           {/* ── Meta info (created by / date) ── */}
                          <div className="hidden xl:flex items-center gap-6 shrink-0 mx-4 px-6 py-2 bg-gray-50/30 rounded-2xl border border-gray-100/50 shadow-inner">
                            <div className="flex items-center gap-3">
                              <div className="p-1.5 bg-white rounded-lg border border-gray-100 text-gray-400 shadow-sm">
                                <TbUserCircle size={18} />
                              </div>
                              <div className="flex flex-col">
                                <span className="text-[10px] font-semibold text-gray-300 uppercase tracking-widest leading-none mb-0.5">ผู้บันทึก</span>
                                <span className="text-[12px] font-semibold text-gray-700">{(formData as any).created_by || '-'}</span>
                              </div>
                            </div>
                            <div className="w-px h-6 bg-gray-200/50" />
                            <div className="flex items-center gap-3">
                              <div className="p-1.5 bg-white rounded-lg border border-gray-100 text-gray-400 shadow-sm">
                                <TbCalendarSearch size={18} />
                              </div>
                              <div className="flex flex-col">
                                <span className="text-[10px] font-semibold text-gray-300 uppercase tracking-widest leading-none mb-0.5">วันที่บันทึก</span>
                                <span className="text-[12px] font-semibold text-gray-700">{formData.booking_date || '-'}</span>
                              </div>
                            </div>
                          </div>

          <div className="flex items-center gap-2">
            <div className="hidden lg:flex flex-col items-end mr-4">
              <span className="text-[10px] font-semibold text-gray-400 uppercase tracking-widest leading-none">Document No.</span>
              <span className="text-[14px] font-medium text-gray-700 tracking-tight leading-none mt-1">
                {formData.saleDocumentNo || '--'}
              </span>
            </div>
            <div className="w-px h-6 bg-gray-200 mx-2" />
            <button
              type="button"
              onClick={handleSave}
              className="whitespace-nowrap px-8 py-2.5 bg-emerald-600 text-white rounded-xl hover:bg-emerald-700 text-[13px] font-medium flex items-center gap-2 transition-all active:scale-95 border border-emerald-500"
            >
              <FaFloppyDisk className="w-4 h-4" /> บันทึกการขายสด
            </button>
            <button
              type="button"
              onClick={() => setViewMode('dashboard')}
              className="whitespace-nowrap px-6 py-2.5 border border-rose-100 rounded-xl hover:bg-rose-500 hover:text-white bg-rose-50 text-[13px] font-medium text-rose-500 transition-all active:scale-95 shadow-sm"
            >
              ออก
            </button>
          </div>
        </div>

        {/* ── Sticky Tab Bar ── */}
        <div className="sticky top-[73px] z-20 flex border-b border-gray-100 bg-white px-8 pt-2 shrink-0 overflow-x-auto">
          {[
            { key: 'customer', label: 'ผู้ซื้อและสินค้า', icon: <TbUser size={16} /> },
            { key: 'accessories', label: 'อุปกรณ์ & ของแถม', icon: <TbGift size={16} />, count: accessories.length },
            { key: 'pricing', label: 'ราคาสินค้า', icon: <TbCurrencyBaht size={16} /> },
            { key: 'activities', label: 'กิจกรรม', icon: <TbActivity size={16} /> },
            { key: 'insurance', label: 'แถม พรบ ประกัน', icon: <TbShield size={16} /> },
            { key: 'payment', label: 'สรุปรายการเก็บเงิน', icon: <TbReportMoney size={16} />, count: paymentItems.length },
          ].map((tab) => {
            const isActive = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setActiveTab(tab.key as any)}
                className={`flex items-center gap-3 px-8 py-4 text-sm font-medium transition-all border-b-4 rounded-t-2xl whitespace-nowrap ${isActive
                  ? 'border-accent-500 text-accent-700 bg-accent-50/50'
                  : 'border-transparent text-gray-400 hover:text-gray-600 hover:bg-gray-50'
                  }`}
              >
                <div className={`p-1.5 rounded-lg border transition-colors ${isActive ? 'bg-white border-accent-100 text-accent-500' : 'bg-gray-50 border-gray-100 text-gray-400'
                  }`}>
                  {tab.icon}
                </div>
                {tab.label}
                {tab.count !== undefined && tab.count > 0 && (
                  <span className="bg-accent-500 text-white text-[10px] font-semibold rounded-full w-5 h-5 flex items-center justify-center ml-1 shadow-sm">
                    {tab.count}
                  </span>
                )}
              </button>
            );
          })}
          <div className="flex-1" />
          <div className="flex items-center pr-4">
            <span className="px-3 py-1 bg-amber-50 border border-amber-100 rounded-lg text-[10px] font-medium text-amber-600 uppercase tracking-widest shadow-sm">
              {editingId ? `Edit / ${formData.saleDocumentNo}` : 'New Transaction'}
            </span>
          </div>
        </div>

        {/* ── Tab Content ── */}
        <div className="flex-1 min-h-0 bg-gray-50/30 p-8 space-y-4">

          {/* Tab 1: ผู้ซื้อและสินค้า */}
          {activeTab === 'customer' && (
            <div className="animate-in fade-in duration-300">
              <CollapsibleSection
                title="ผู้ซื้อและสินค้า"
                subtitle="ข้อมูลสาขา วันทำสัญญา ลูกค้า และรายละเอียดสินค้า"
                icon={<TbUser className="w-4 h-4" />}
                defaultOpen
              >
                <div className="space-y-6">

                  {/* ── หมวด 1: ข้อมูลเอกสาร ── */}
                  <div>
                    <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-3">ข้อมูลเอกสาร</p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-5 gap-y-4">
                      <Field label="ทำสัญญาขายที่สาขา">
                        <LookupField label="" value={activeBranches.find((b) => b.id === formData.branch_id)?.branch_name ?? ''} placeholder="เลือกสาขา" onClick={() => setBranchModalOpen(true)} />
                      </Field>
                      <Field label="วันทำสัญญา *">
                        <input type="date" className={inputCls} value={formData.contractDate ?? ''} onChange={(e) => setField('contractDate', e.target.value)} />
                      </Field>
                      <Field label="เลขที่ใบจอง">
                        <LookupField label="" value={formData.bookingNo ?? ''} placeholder="เลือกใบจอง" onClick={() => setBookingModalOpen(true)} />
                      </Field>
                      <Field label="เลขที่สัญญา">
                        <input type="text" value={formData.saleDocumentNo ?? ''} readOnly className={readOnlyCls} placeholder="18SC-225589896" />
                      </Field>
                      <Field label="เลขที่ใบอนุมัติ">
                        <input className={inputCls} value={formData.creditApprovalNo ?? ''} onChange={(e) => setField('creditApprovalNo', e.target.value)} />
                      </Field>
                      <Field label="เลขที่ใบเสนอราคา">
                        <LookupField label="" value={formData.quotationNo ?? ''} placeholder="เลือกใบเสนอราคา" onClick={() => setQuotationModalOpen(true)} />
                      </Field>
                    </div>
                  </div>

                  <hr className="border-gray-100" />

                  {/* ── หมวด 2: ข้อมูลลูกค้า ── */}
                  <div>
                    <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-3">ข้อมูลลูกค้า</p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-5 gap-y-4">

                      {/* รหัสลูกค้า (มีปุ่มพิเศษ) */}
                      <div>
                        <div className="flex items-center justify-between mb-1">
                          <label className="text-sm font-medium text-gray-700">รหัสลูกค้า</label>
                          <button
                            type="button"
                            onClick={() => navigate('parameters/setup-sell/customer-profile')}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-green-200 bg-green-50 text-green-600 text-[11px] font-semibold hover:bg-green-100 transition-colors"
                          >
                            <TbUser className="w-3 h-3" />
                            จัดการข้อมูลลูกค้า
                          </button>
                        </div>
                        <LookupField
                          label=""
                          value={(formData as any).customerId ?? (formData as any).customer_id ?? ''}
                          placeholder="เลือกลูกค้า"
                          onClick={() => setCustomerModalOpen(true)}
                        />
                      </div>

                      <Field label="คำนำหน้า">
                        <input
                          type="text"
                          value={formData.prefix ?? ''}
                          readOnly
                          className={readOnlyCls}
                          placeholder={hasCustomer ? '' : 'เลือกรหัสลูกค้าก่อน'}
                        />
                      </Field>
                      <div className="hidden lg:block" />

                      <Field label="ชื่อจริง *">
                        <input
                          type="text"
                          className={readOnlyCls}
                          placeholder={hasCustomer ? '' : 'เลือกรหัสลูกค้าก่อน'}
                          value={hasCustomer ? (formData.firstName ?? '') : ''}
                          readOnly
                        />
                      </Field>

                      {/* นามสกุล + ปุ่มรายละเอียดลูกค้า */}
                      <div>
                        <div className="flex items-center justify-between mb-1">
                          <label className={labelCls}>นามสกุล *</label>
                          <button
                            type="button"
                            onClick={() => setCustomerDetailOpen(true)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-indigo-200 bg-indigo-50 text-indigo-600 text-[11px] font-semibold hover:bg-indigo-100 transition-colors"
                          >
                            <TbUser className="w-3 h-3" />
                            รายละเอียดลูกค้า
                          </button>
                        </div>
                        <input
                          type="text"
                          className={readOnlyCls}
                          placeholder={hasCustomer ? '' : 'เลือกรหัสลูกค้าก่อน'}
                          value={hasCustomer ? (formData.lastName ?? '') : ''}
                          readOnly
                        />
                      </div>
                    </div>
                  </div>

                  <hr className="border-gray-100" />

                  {/* ── หมวด 3: ข้อมูลสินค้า ── */}
                  <div>
                    <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-3">ข้อมูลสินค้า</p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-5 gap-y-4">
                      <Field label="เลขตัวถัง">
                        <LookupField label="" value={formData.chassisNo ?? ''} placeholder="เลือกเลขตัวถัง" onClick={() => setChassisModalOpen(true)} />
                      </Field>

                      {/* ทะเบียน: readOnly + ปุ่มรายละเอียดเลขถัง */}
                      <div>
                        <div className="flex items-center justify-between mb-1">
                          <label className={labelCls}>ทะเบียน</label>
                          <button
                            type="button"
                            onClick={() => setChassisDetailOpen(true)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-orange-200 bg-orange-50 text-orange-600 text-[11px] font-semibold hover:bg-orange-100 transition-colors"
                          >
                            <TbCar className="w-3 h-3" />
                            รายละเอียดตัวถัง
                          </button>
                        </div>
                        <input
                          type="text"
                          value={(formData as any).licensePlate ?? ''}
                          readOnly
                          className={readOnlyCls}
                          placeholder="ดึงจากเลขตัวถัง"
                        />
                      </div>

                      <Field label="อัตราภาษี (%)">
                        <input type="number" className={inputCls} value={formData.vatRate ?? 7} onChange={(e) => setField('vatRate', Number(e.target.value))} />
                      </Field>
                      <Field label="รหัสสินค้า">
                        <input className={inputCls} value={formData.productCode ?? ''} onChange={(e) => setField('productCode', e.target.value)} />
                      </Field>
                    </div>
                  </div>

                  <hr className="border-gray-100" />

                  {/* ── หมวด 4: ตัวเลือกการขาย ── */}
                  <div>
                    <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-3">ตัวเลือกการขาย</p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-5 gap-y-4">
                      <Field label="ประเภทการขาย">
                        <div className="flex items-center gap-6 h-[42px]">
                          {['cash', 'credit'].map((v) => (
                            <label key={v} className="flex items-center gap-2 text-sm text-gray-700 cursor-pointer">
                              <input type="radio" name="saleType" value={v} checked={formData.saleType === v} onChange={() => setField('saleType', v)} className="accent-gray-800" />
                              {v === 'cash' ? 'เงินสด' : 'เครดิต'}
                            </label>
                          ))}
                        </div>
                      </Field>
                      <Field label="รูปแบบการป้อนจำนวนเงิน">
                        <div className="flex items-center gap-6 h-[42px]">
                          {['include', 'exclude'].map((v) => (
                            <label key={v} className="flex items-center gap-2 text-sm text-gray-700 cursor-pointer">
                              <input type="radio" name="vatType" value={v} checked={formData.vatType === v} onChange={() => setField('vatType', v)} className="accent-gray-800" />
                              {v === 'include' ? 'รวม VAT' : 'แยก VAT'}
                            </label>
                          ))}
                        </div>
                      </Field>
                      <div className="flex gap-2 items-end">
                        <div className="flex-1">
                          <Field label="วิธีการชำระเงิน">
                            <LookupField label="" value={formData.paymentMethod ?? ''} placeholder="เลือกวิธีการชำระเงิน" onClick={() => setPaymentMethodModalOpen(true)} />
                          </Field>
                        </div>
                        <div className="w-20">
                          <Field label="ที่อยู่พิมพ์">
                            <input type="text" className={`${inputCls} text-center`} value={formData.printAddress ?? '1'} maxLength={1} onChange={(e) => setField('printAddress', e.target.value)} />
                          </Field>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </CollapsibleSection>
            </div>
          )}

          {/* Tab 2: อุปกรณ์ & ของแถม */}
          {activeTab === 'accessories' && (
            <div className="animate-in fade-in duration-300">
              <CollapsibleSection
                title="รายละเอียดอุปกรณ์และของแถม"
                subtitle="เพิ่มอุปกรณ์ภายในและภายนอก"
                icon={<TbGift className="w-4 h-4" />}
                badge={accessories.length > 0 ? `${accessories.length} รายการ` : undefined}
                defaultOpen
              >
                {/* ── Add Form ── */}
                <div className="bg-gray-50 rounded-xl p-4 mb-4">
                  <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-3">เพิ่มรายการใหม่</p>
                  <div className="flex items-end gap-2 flex-nowrap">
                    <div className="w-24 shrink-0">
                      <Field label="รหัสอุปกรณ์">
                        <input type="text" value={newAcc.code} onChange={(e) => setNewAcc({ ...newAcc, code: e.target.value })} className={inputCls} placeholder="ACC-001" />
                      </Field>
                    </div>
                    <div className="flex-1 min-w-0">
                      <Field label="ชื่ออุปกรณ์">
                        <input type="text" value={newAcc.name} onChange={(e) => setNewAcc({ ...newAcc, name: e.target.value })} className={inputCls} placeholder="ชื่ออุปกรณ์" />
                      </Field>
                    </div>
                    <div className="w-24 shrink-0">
                      <Field label="ของแถม">
                        <select value={newAcc.is_gift} onChange={(e) => setNewAcc({ ...newAcc, is_gift: e.target.value as 'Y' | 'N' })} className={inputCls}>
                          <option value="N">N</option>
                          <option value="Y">Y</option>
                          <option value="A">A</option>
                        </select>
                      </Field>
                    </div>
                    <div className="w-20 shrink-0">
                      <Field label="จำนวน">
                        <input type="number" value={newAcc.quantity} min={1} onChange={(e) => setNewAcc({ ...newAcc, quantity: Number(e.target.value) })} className={inputCls} />
                      </Field>
                    </div>
                    <div className="w-28 shrink-0">
                      <Field label="ราคา/หน่วย">
                        <input type="number" value={newAcc.unit_price} min={0} onChange={(e) => setNewAcc({ ...newAcc, unit_price: Number(e.target.value) })} className={inputCls} />
                      </Field>
                    </div>
                    <div className="w-24 shrink-0">
                      <Field label="ส่วนลด">
                        <input type="number" value={newAcc.discount} min={0} onChange={(e) => setNewAcc({ ...newAcc, discount: Number(e.target.value) })} className={inputCls} />
                      </Field>
                    </div>
                    <div className="w-28 shrink-0">
                      <Field label="ยอดรวม">
                        <input type="number" value={newAcc.quantity * newAcc.unit_price - newAcc.discount} readOnly className={readOnlyCls} />
                      </Field>
                    </div>
                  </div>
                  <div className="flex gap-2 mt-3 pt-3 border-t border-gray-200">
                    <button onClick={() => addAccessory('internal')} className="inline-flex items-center gap-1.5 px-4 py-2 bg-gray-900 text-white text-xs font-bold rounded-lg hover:bg-gray-700 transition-colors">
                      <FaPlus className="w-3 h-3" /> เพิ่มรายการภายใน
                    </button>
                    <button onClick={() => addAccessory('external')} className="inline-flex items-center gap-1.5 px-4 py-2 bg-white text-gray-700 text-xs font-bold rounded-lg border border-gray-300 hover:bg-gray-50 transition-colors">
                      <FaPlus className="w-3 h-3" /> เพิ่มรายการภายนอก
                    </button>
                  </div>
                </div>

                {/* ── Accessories Table ── */}
                {accessories.length === 0 ? (
                  <div className="text-center py-8 text-gray-400">
                    <TbTool className="w-8 h-8 mx-auto mb-2 text-gray-300" />
                    <p className="text-xs">ยังไม่มีรายการอุปกรณ์</p>
                  </div>
                ) : (
                  <>
                    <div className="overflow-x-auto rounded-xl border border-gray-100">
                      <table className="w-full text-sm">
                        <thead className="bg-gray-50">
                          <tr>
                            {['รหัส', 'ชื่ออุปกรณ์', 'ที่มา', 'ของแถม', 'จำนวน', 'ราคา/หน่วย', 'ส่วนลด', 'ยอดรวม', ''].map((h) => (
                              <th key={h} className="px-3 py-2.5 text-left text-[10px] font-bold text-gray-400 tracking-widest uppercase whitespace-nowrap first:rounded-tl-xl">{h}</th>
                            ))}
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50 bg-white">
                          {accessories.map((acc) => {
                            const total = acc.unit_price * acc.quantity - acc.discount;
                            return (
                              <tr key={acc.id} className="hover:bg-gray-50/60 group">
                                <td className="px-3 py-2.5 text-xs font-mono text-gray-400">{acc.code}</td>
                                <td className="px-3 py-2.5 text-sm text-gray-700">{acc.name}</td>
                                <td className="px-3 py-2.5">
                                  <span className={`inline-flex items-center px-2 py-0.5 rounded-md text-xs font-bold ${acc.source === 'internal' ? 'bg-gray-100 text-gray-600' : 'bg-gray-800 text-gray-100'}`}>
                                    {acc.source === 'internal' ? 'ภายใน' : 'ภายนอก'}
                                  </span>
                                </td>
                                <td className="px-3 py-2.5">
                                  <span className={`inline-flex items-center px-2 py-0.5 rounded-md text-xs font-bold ${acc.is_gift === 'Y' ? 'bg-emerald-50 text-emerald-600' : 'bg-gray-50 text-gray-500'}`}>
                                    {acc.is_gift}
                                  </span>
                                </td>
                                <td className="px-3 py-2.5 text-sm text-gray-600 tabular-nums text-center">{acc.quantity}</td>
                                <td className="px-3 py-2.5 text-sm text-gray-600 tabular-nums text-right">{acc.unit_price.toLocaleString()}</td>
                                <td className="px-3 py-2.5 text-sm text-red-400 tabular-nums text-right">{acc.discount > 0 ? `-${acc.discount.toLocaleString()}` : '—'}</td>
                                <td className="px-3 py-2.5 text-sm font-bold text-gray-800 tabular-nums text-right">{total.toLocaleString()}</td>
                                <td className="px-3 py-2.5">
                                  <button onClick={() => removeAccessory(acc.id)} className="opacity-0 group-hover:opacity-100 p-1.5 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 transition-all">
                                    <FaTrash className="w-3 h-3" />
                                  </button>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                        <tfoot className="bg-gray-50">
                          <tr className="border-t border-gray-200">
                            <td colSpan={7} className="px-3 py-2.5 text-xs font-bold text-gray-500 text-right uppercase tracking-wide">รวมอุปกรณ์</td>
                            <td className="px-3 py-2.5 text-sm font-black text-gray-800 tabular-nums text-right">฿{accessoryTotal.toLocaleString()}</td>
                            <td />
                          </tr>
                        </tfoot>
                      </table>
                    </div>

                    {/* ── Summary Cards ── */}
                    <div className="mt-4 pt-4 border-t border-gray-100">
                      <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-3">สรุปมูลค่าอุปกรณ์และของแถม</p>
                      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
                        {[
                          { label: 'มูลค่าของแถม', value: giftTotal },
                          { label: 'ภาษีของแถม', value: giftVat },
                          { label: 'ราคาอุปกรณ์', value: nonGiftTotal },
                          { label: 'ยอดจ่ายแทนลูกค้า', value: paidOnBehalf },
                          { label: 'รวมของแถม', value: totalWithGift },
                        ].map(({ label, value }) => (
                          <div key={label} className="bg-gray-50 rounded-xl border border-gray-100 px-4 py-3">
                            <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-1.5">{label}</p>
                            <input
                              type="text"
                              readOnly
                              value={`฿${value.toLocaleString('th-TH', { minimumFractionDigits: 2 })}`}
                              className="w-full bg-transparent text-sm font-bold text-gray-800 tabular-nums cursor-default outline-none select-none"
                            />
                          </div>
                        ))}
                      </div>
                    </div>
                  </>
                )}
              </CollapsibleSection>
            </div>
          )}

          {/* Tab 3: ราคาสินค้า */}
          {activeTab === 'pricing' && (
            <div className="animate-in fade-in duration-300">
              <CollapsibleSection
                title="ราคาสินค้า"
                subtitle="ราคา ส่วนลด เงินดาวน์ และราคาสุทธิ"
                icon={<TbCurrencyBaht className="w-4 h-4" />}
                defaultOpen
              >
                {/* ปุ่มดูรายละเอียดราคาขายสด */}
                <div className="flex justify-end mb-4">
                  <button
                    type="button"
                    onClick={() => setPricingDetailOpen(true)}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-blue-200 bg-blue-50 text-blue-700 text-[13px] font-semibold hover:bg-blue-100 transition-colors"
                  >
                    <TbInfoCircle className="w-4 h-4" />
                    ดูรายละเอียดราคาขายสด
                  </button>
                </div>

                <div className="space-y-6">
                  <div>
                    <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-3">ราคาและส่วนลด</p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-5 gap-y-4">
                      <Field label="ราคาขายหน้าร้าน">
                        <input type="number" min={0} className={readOnlyCls} value={formData.vehiclePrice ?? 0} readOnly />
                      </Field>
                      <Field label="ราคาขายรถ">
                        <input type="number" min={0} className={inputCls} value={formData.vehiclePrice ?? 0} onChange={(e) => setField('vehiclePrice', Number(e.target.value) || 0)} />
                      </Field>
                      <Field label="ราคาขายจริงรวมอุปกรณ์">
                        <input type="number" min={0} className={readOnlyCls} value={(formData.vehiclePrice ?? 0) + accessoryTotal} readOnly />
                      </Field>
                      <Field label="ส่วนลดเงินสด">
                        <input type="number" min={0} className={readOnlyCls} value={formData.cashDiscount ?? 0} readOnly />
                      </Field>
                    </div>
                  </div>

                  <hr className="border-gray-100" />

                  <div>
                    <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-3">ข้อมูลใบกำกับและพนักงานขาย</p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-5 gap-y-4">
                      <Field label="เลขที่ใบกำกับ">
                        <input className={readOnlyCls} value={formData.invoiceNumber ?? ''} readOnly placeholder="—" />
                      </Field>
                      <Field label="วันที่ใบกำกับ">
                        <input type="text" className={readOnlyCls} value={formData.invoiceDate ?? ''} readOnly placeholder="—" />
                      </Field>
                      <Field label="เครดิต (วัน)">
                        <input type="number" min={0} className={inputCls} value={formData.creditTerm ?? 0} onChange={(e) => setField('creditTerm', Number(e.target.value) || 0)} />
                      </Field>
                      <Field label="วันครบกำหนดชำระ">
                        <input type="date" className={inputCls} value={formData.dueDate ?? ''} onChange={(e) => setField('dueDate', e.target.value)} />
                      </Field>
                      <Field label="รหัสพนักงานขาย">
                        <LookupField label="" value={formData.salespersonId ?? ''} placeholder="เลือกพนักงานขาย" onClick={() => setSalespersonModalOpen(true)} />
                      </Field>
                      <Field label="ค่าคอมพนักงานขาย">
                        <input type="number" min={0} className={inputCls} value={formData.salespersonCommission ?? 0} onChange={(e) => setField('salespersonCommission', Number(e.target.value) || 0)} />
                      </Field>
                      <Field label="เลขที่ใบปล่อยรถ">
                        <input className={inputCls} value={formData.releaseDocumentNo ?? ''} onChange={(e) => setField('releaseDocumentNo', e.target.value)} />
                      </Field>
                      <Field label="วันที่ปล่อยรถ">
                        <input type="date" className={inputCls} value={formData.releaseDate ?? ''} onChange={(e) => setField('releaseDate', e.target.value)} />
                      </Field>
                    </div>
                  </div>

                  <hr className="border-gray-100" />

                  
                </div>
              </CollapsibleSection>
            </div>
          )}

          {/* Tab 4: กิจกรรม */}
          {activeTab === 'activities' && (
            <div className="animate-in fade-in duration-300 space-y-4">
              <CollapsibleSection
                title="กิจกรรมและเอกสาร"
                subtitle="กิจกรรมการขาย เลขที่เอกสาร และการรับเอกสาร"
                icon={<TbFileText className="w-4 h-4" />}
                defaultOpen
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-5 gap-y-4">
                  <Field label="ค่าคอมบุคคลนอก">
                    <input type="number" min={0} className={inputCls} value={formData.externalCommission ?? 0} onChange={(e) => setField('externalCommission', Number(e.target.value) || 0)} />
                  </Field>
                  <Field label="ค่าของแถม">
                    <input type="number" min={0} className={inputCls} value={formData.giftValue ?? 0} onChange={(e) => setField('giftValue', Number(e.target.value) || 0)} />
                  </Field>
                  <Field label="ค่าใช้จ่ายอื่นๆ">
                    <input type="number" min={0} className={inputCls} value={formData.otherExpenses ?? 0} onChange={(e) => setField('otherExpenses', Number(e.target.value) || 0)} />
                  </Field>
                  <Field label="เลขที่ใบลดหนี้">
                    <input readOnly className={readOnlyCls} value={formData.debitNoteNo ?? ''} />
                  </Field>
                  <Field label="จำนวนเงินใบลดหนี้">
                    <input type="number" readOnly className={readOnlyCls} value={formData.debitNoteAmount ?? 0} />
                  </Field>
                  <Field label="กิจกรรมการขาย">
                    <LookupField label="" value={formData.salesActivity ?? ''} placeholder="เลือกกิจกรรมการขาย" onClick={() => setSalesActivityModalOpen(true)} />
                  </Field>
                  <Field label="ผู้แนะนำการซื้อ">
                    <LookupField label="" value={formData.referrer ?? ''} placeholder="เลือกผู้แนะนำการซื้อ" onClick={() => setReferrerModalOpen(true)} />
                  </Field>
                  <Field label="หมายเหตุ">
                    <input className={inputCls} value={formData.remark ?? ''} onChange={(e) => setField('remark', e.target.value)} />
                  </Field>
                </div>
              </CollapsibleSection>
            </div>
          )}

          {/* Tab 5: แถม พรบ ประกัน — ทุก field readOnly */}
          {activeTab === 'insurance' && (
            <div className="animate-in fade-in duration-300 space-y-4">

              {/* ── พ.ร.บ ── */}
              <CollapsibleSection
                title="แถม พ.ร.บ"
                subtitle="ค่า พ.ร.บ ที่มอบให้ลูกค้า"
                icon={<TbShield className="w-4 h-4" />}
                defaultOpen
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-5 gap-y-4">
                  <Field label="เลขที่ใบเบิก พ.ร.บ">
                    <input readOnly className={readOnlyCls} value={formData.prorateDocumentNo ?? ''} placeholder="—" />
                  </Field>
                  <Field label="เลขที่กรมธรรม์ พ.ร.บ">
                    <input readOnly className={readOnlyCls} value={formData.proratePolicyNo ?? ''} placeholder="—" />
                  </Field>
                  <Field label="ยอดเงินแถม พ.ร.บ">
                    <input type="number" readOnly className={readOnlyCls} value={formData.prorateAmount ?? 0} />
                  </Field>
                  <Field label="ต้นทุน พ.ร.บ">
                    <input type="number" readOnly className={readOnlyCls} value={formData.prorateCost ?? 0} />
                  </Field>
                </div>
                <p className="mt-3 text-xs text-gray-400 text-center">
                  ** บันทึกใบเบิกที่ระบบทะเบียนจะ Update ข้อมูลทะเบียนให้อัตโนมัติ **
                </p>
              </CollapsibleSection>

              {/* ── ประกันภัย ── */}
              <CollapsibleSection
                title="แถมประกันภัย"
                subtitle="ค่าเบี้ยประกันที่มอบให้ลูกค้า"
                icon={<TbShield className="w-4 h-4" />}
                defaultOpen
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-5 gap-y-4">
                  <Field label="เลขที่ใบเบิกประกัน">
                    <input readOnly className={readOnlyCls} value={formData.insuranceDocumentNo ?? ''} placeholder="—" />
                  </Field>
                  <Field label="เลขที่กรมธรรม์ประกัน">
                    <input readOnly className={readOnlyCls} value={formData.insurancePolicyNo ?? ''} placeholder="—" />
                  </Field>
                  <Field label="ยอดเงินแถมประกัน">
                    <input type="number" readOnly className={readOnlyCls} value={formData.insuranceAmount ?? 0} />
                  </Field>
                  <Field label="ต้นทุนประกัน">
                    <input type="number" readOnly className={readOnlyCls} value={formData.insuranceCost ?? 0} />
                  </Field>
                </div>
                <p className="mt-3 text-xs text-gray-400 text-center">
                  ** บันทึกใบเบิกที่ระบบทะเบียนจะ Update ข้อมูลทะเบียนให้อัตโนมัติ **
                </p>
              </CollapsibleSection>
            </div>
          )}

          {/* Tab 6: สรุปรายการเก็บเงิน */}
          {activeTab === 'payment' && (
            <div className="animate-in fade-in duration-300">
              <CollapsibleSection
                title="สรุปรายการเก็บเงิน"
                subtitle="ยอดรวมทั้งหมดและยอดที่ต้องชำระ"
                icon={<TbReportMoney className="w-4 h-4" />}
                defaultOpen
              >
                <div className="flex justify-end mb-3">
                  <button
                    type="button"
                    onClick={() => setField('paymentItems', [...paymentItems, { id: Date.now(), paidBy: '', label: '', hasTax: false, amount: 0, discount: 0 }])}
                    className="inline-flex items-center gap-1.5 px-4 py-2 bg-gray-900 text-white text-xs font-bold rounded-lg hover:bg-gray-700 transition-colors"
                  >
                    <FaPlus className="w-3 h-3" /> เพิ่มรายการ
                  </button>
                </div>

                <div className="overflow-x-auto rounded-xl border border-gray-200">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="bg-gray-50 border-b border-gray-200">
                        {['ชำระค่า', 'รายการชำระ', 'มีภาษี', 'จำนวนเงิน', 'ส่วนลด', ''].map((h) => (
                          <th key={h} className="px-4 py-3 text-left text-xs font-bold text-gray-400 tracking-wide uppercase whitespace-nowrap">{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50">
                      {(formData.paymentItems ?? []).map((row, idx) => (
                        <tr key={row.id} className="hover:bg-gray-50/60 group transition-colors">
                          <td className="px-4 py-2.5">
                            <LookupField
                              label=""
                              value={row.paidBy}
                              placeholder="เลือกประเภทชำระ..."
                              onClick={() => { setCashPaymentRowIdx(idx); setCashPaymentOpen(true); }}
                            />
                          </td>
                          <td className="px-4 py-2.5">
                            <input type="text" className={inputCls} placeholder="รายการ..." value={row.label}
                              onChange={(e) => setField('paymentItems', (formData.paymentItems ?? []).map((item, i) => i === idx ? { ...item, label: e.target.value } : item))} />
                          </td>
                          <td className="px-4 py-2.5 text-center">
                            <input type="checkbox" checked={row.hasTax} className="w-4 h-4 accent-gray-800 cursor-pointer"
                              onChange={(e) => setField('paymentItems', (formData.paymentItems ?? []).map((item, i) => i === idx ? { ...item, hasTax: e.target.checked } : item))} />
                          </td>
                          <td className="px-4 py-2.5">
                            <input type="number" min={0} className={`${inputCls} text-right`} value={row.amount}
                              onChange={(e) => setField('paymentItems', (formData.paymentItems ?? []).map((item, i) => i === idx ? { ...item, amount: Number(e.target.value) || 0 } : item))} />
                          </td>
                          <td className="px-4 py-2.5">
                            <input type="number" min={0} className={`${inputCls} text-right`} value={row.discount}
                              onChange={(e) => setField('paymentItems', (formData.paymentItems ?? []).map((item, i) => i === idx ? { ...item, discount: Number(e.target.value) || 0 } : item))} />
                          </td>
                          <td className="px-4 py-2.5">
                            <button type="button"
                              onClick={() => setField('paymentItems', (formData.paymentItems ?? []).filter((_, i) => i !== idx))}
                              className="opacity-0 group-hover:opacity-100 p-1.5 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 transition-all">
                              <FaTrash className="w-3.5 h-3.5" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                    {(formData.paymentItems ?? []).length > 0 && (
                      <tfoot className="bg-gray-50 border-t border-gray-200">
                        <tr>
                          <td colSpan={3} className="px-4 py-2.5 text-xs font-bold text-gray-500 text-right uppercase tracking-wide">ยอดรวมชำระ</td>
                          <td className="px-4 py-2.5 text-sm font-black text-gray-800 tabular-nums text-right">
                            ฿{((formData.paymentItems ?? []).reduce((s, r) => s + (r.amount - r.discount), 0)).toLocaleString()}
                          </td>
                          <td colSpan={2} />
                        </tr>
                      </tfoot>
                    )}
                  </table>
                </div>
                <p className="mt-3 text-xs text-gray-400 text-center">
                  ⚠️ โปรดตรวจสอบรายการที่ต้องเก็บเงินจากลูกค้าก่อนบันทึก หลังจากบันทึกการขายแล้วจะไม่สามารถแก้ไขได้
                </p>
              </CollapsibleSection>
            </div>
          )}

        </div>
      </div>
    </div>
  );

  // ════════════════════════════════════════════════════════════════════════════
  // RENDER: Dashboard View
  // ════════════════════════════════════════════════════════════════════════════

  const renderDashboard = () => (
    <div className="space-y-6 animate-in fade-in duration-500">

      {/* Hero / Quick Actions */}
      <section className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 overflow-hidden relative">
        <div className="absolute top-0 right-0 w-64 h-64 bg-accent-50 rounded-full blur-3xl opacity-50 -translate-y-1/2 translate-x-1/2" />
        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-3 bg-accent-50 rounded-xl border border-accent-100 text-accent-600 shadow-sm">
              <TbReceipt2 size={28} />
            </div>
            <div>
              <h2 className="text-2xl font-semibold text-gray-800 tracking-tight">การจัดการบันทึกการขายสด</h2>
              <p className="mt-1 text-sm font-medium text-gray-500">ศูนย์กลางการบันทึกใบขายสด, เพิ่มรายการอุปกรณ์ และตรวจสอบสถานะการขายปัจจุบัน</p>
            </div>
          </div>

          <h3 className="text-[11px] font-semibold text-gray-400 uppercase tracking-widest mb-4 px-1">รายการบันทึกด่วน (Quick Actions)</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
            <button
              onClick={() => handleNew(true)}
              className="text-left rounded-xl border border-accent-100 bg-gradient-to-br from-accent-50 to-white px-5 py-5 hover:border-accent-300 hover:shadow-md transition-all active:scale-[0.98] group"
            >
              <div className="flex items-center gap-3 mb-3">
                <div className="p-2.5 bg-accent-100 text-accent-700 rounded-lg group-hover:bg-accent-500 group-hover:text-white transition-colors shadow-inner border border-accent-200 group-hover:border-accent-600">
                  <MdOutlineBookmarkAdd size={18} />
                </div>
                <p className="font-semibold text-gray-800 text-[15px] group-hover:text-accent-700 transition-colors">บันทึกการขายสดใหม่</p>
              </div>
              <p className="text-xs font-medium text-gray-500 leading-relaxed group-hover:text-gray-600">สร้างใบขายสด ผู้ซื้อและและสินค้า อุปกรณ์ และรายละเอียดการชำระเงิน</p>
            </button>

            <button
              onClick={() => { }}
              className="text-left rounded-xl border border-gray-100 bg-gradient-to-br from-gray-50 to-white px-5 py-5 hover:border-gray-300 hover:shadow-md transition-all active:scale-[0.98] group"
            >
              <div className="flex items-center gap-3 mb-3">
                <div className="p-2.5 bg-gray-100 text-gray-700 rounded-lg group-hover:bg-gray-500 group-hover:text-white transition-colors shadow-inner border border-gray-200 group-hover:border-gray-600">
                  <TbSearch size={18} />
                </div>
                <p className="font-semibold text-gray-800 text-[15px] group-hover:text-gray-700 transition-colors">สอบถามประวัติขาย</p>
              </div>
              <p className="text-xs font-medium text-gray-500 leading-relaxed group-hover:text-gray-600">ค้นหาประวัติการขายและรายละเอียดอุปกรณ์แยกตามลูกค้า</p>
            </button>
          </div>
        </div>
      </section>

      {/* Summary Stat Cards */}
      <section className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 flex flex-col justify-center items-center text-center relative overflow-hidden">
          <div className="absolute top-0 right-0 w-24 h-24 bg-accent-50 rounded-full blur-2xl opacity-60 -translate-y-1/2 translate-x-1/2" />
          <p className="text-[11px] font-medium text-gray-400 uppercase tracking-widest relative z-10">Total Sales Records</p>
          <p className="text-3xl font-medium text-accent-600 mt-2 relative z-10">{filteredItems.length} <span className="text-base font-medium text-accent-300 italic ml-1">รายการ</span></p>
        </div>
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 flex flex-col justify-center items-center text-center relative overflow-hidden">
          <div className="absolute top-0 right-0 w-20 h-20 bg-blue-50 rounded-full blur-2xl opacity-40 -translate-y-1/2 translate-x-1/2" />
          <p className="text-[11px] font-medium text-gray-400 uppercase tracking-widest relative z-10">มูลค่ารวมทั้งหมด</p>
          <p className="text-2xl font-medium text-blue-600 mt-2 relative z-10">
            ฿{filteredItems.reduce((s: number, i: any) => s + (i.grand_total ?? 0), 0).toLocaleString()}
          </p>
        </div>
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 flex flex-col justify-center items-center text-center relative overflow-hidden">
          <div className="absolute top-0 right-0 w-20 h-20 bg-emerald-50 rounded-full blur-2xl opacity-40 -translate-y-1/2 translate-x-1/2" />
          <p className="text-[11px] font-medium text-gray-400 uppercase tracking-widest relative z-10">COMPLETED / เสร็จสิ้น</p>
          <p className="text-3xl font-medium text-emerald-600 mt-2 relative z-10">{filteredItems.filter((i: any) => i.status === 'completed').length} <span className="text-base font-medium text-emerald-300 italic ml-1">รายการ</span></p>
        </div>
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 flex flex-col justify-center items-center text-center relative overflow-hidden">
          <div className="absolute top-0 right-0 w-20 h-20 bg-amber-50 rounded-full blur-2xl opacity-40 -translate-y-1/2 translate-x-1/2" />
          <p className="text-[11px] font-medium text-gray-400 uppercase tracking-widest relative z-10">PROCESSING / รอดำเนินการ</p>
          <p className="text-3xl font-medium text-amber-600 mt-2 relative z-10">{filteredItems.filter((i: any) => i.status === 'pending' || !i.status).length} <span className="text-base font-medium text-amber-300 italic ml-1">รายการ</span></p>
        </div>
      </section>

      {/* Data Table */}
      <DashboardMainTable
        title="รายการบันทึกการขายสด"
        icon={TbReceipt}
        headerActions={
          <>
            <div className="w-[1px] h-8 bg-gray-800 mx-1" />
            <SearchBar value={searchTerm} onChange={setSearchTerm} placeholder="ค้นหาเลขที่จอง, ชื่อลูกค้า..." />
          </>
        }
        data={paginatedItems}
        onRowClick={(item) => handleEdit(item.id)}
        columns={[
          {
            header: 'เลขที่เอกสาร',
            key: 'saleDocumentNo',
            width: '12%',
            render: (item) => (
              <span className="text-sm font-bold text-orange-600 tracking-tight uppercase whitespace-nowrap">
                {item.saleDocumentNo}
              </span>
            ),
          },
          {
            header: 'วันทำสัญญา',
            key: 'contractDate',
            width: '10%',
            render: (item) => (
              <span className="text-sm font-semibold text-gray-950 tabular-nums whitespace-nowrap">
                {formatDate(item.contractDate)}
              </span>
            ),
          },
          {
            header: 'ชื่อลูกค้า',
            width: '15%',
            render: (item) => (
              <span className="text-sm font-semibold text-gray-950">
                {item.prefix}{item.firstName} {item.lastName}
              </span>
            ),
          },
          {
            header: 'รถ',
            width: '15%',
            render: (item) => (
              <span className="text-sm font-semibold text-gray-950 truncate max-w-[200px]" title={`${item.brand} ${item.model}`}>
                {item.brand} {item.model}
                <span className="text-gray-400 ml-1 text-xs">• {item.color}</span>
              </span>
            ),
          },
          {
            header: 'ยอดรวม',
            align: 'right',
            width: '10%',
            render: (item) => (
              <span className="text-sm font-semibold text-gray-950 tabular-nums whitespace-nowrap">
                ฿{(item.grand_total ?? 0).toLocaleString()}
              </span>
            ),
          },
          {
            header: 'พนักงานขาย',
            width: '10%',
            render: (item) => (
              <span className="text-sm font-semibold text-gray-950 font-mono">{item.salesperson_code}</span>
            ),
          },
          {
            header: 'สถานะ',
            align: 'center',
            width: '10%',
            render: (item) => <StatusBadge status={item.status} />,
          },
          {
            header: 'เครื่องมือ',
            align: 'right',
            width: '10%',
            render: (item) => item.status === 'pending' ? (
              <div className="flex justify-end gap-2">
                <button
                  onClick={(e) => { e.stopPropagation(); handleEdit(item.id); }}
                  className="w-10 h-10 rounded-xl flex items-center justify-center bg-white border-2 border-gray-100 text-blue-600 hover:border-blue-500 hover:bg-blue-50 hover:shadow-lg transition-all group/btn"
                >
                  <FaPencil className="w-4 h-4 group-hover/btn:scale-110 transition-transform" />
                </button>
                <button
                  onClick={(e) => { e.stopPropagation(); handleComplete(item.id); }}
                  className="w-10 h-10 rounded-xl flex items-center justify-center bg-white border-2 border-gray-100 text-emerald-600 hover:border-emerald-500 hover:bg-emerald-50 hover:shadow-lg transition-all group/btn"
                >
                  <FaCircleCheck className="w-4 h-4 group-hover/btn:scale-110 transition-transform" />
                </button>
                <button
                  onClick={(e) => { e.stopPropagation(); handleDelete(item.id); }}
                  className="w-10 h-10 rounded-xl flex items-center justify-center bg-white border-2 border-gray-100 text-red-500 hover:border-red-500 hover:bg-red-50 hover:shadow-lg transition-all group/btn"
                >
                  <FaTrash className="w-4 h-4 group-hover/btn:scale-110 transition-transform" />
                </button>
              </div>
            ) : null,
          },
        ]}
        pagination={{
          currentPage,
          totalItems,
          pageSize,
          onPageChange: setCurrentPage,
          onPageSizeChange: setPageSize,
        }}
      />

    </div>
  );

  // ════════════════════════════════════════════════════════════════════════════
  // ROOT RENDER
  // ════════════════════════════════════════════════════════════════════════════

  return (
    <div className="relative min-h-0">
      {viewMode === 'sales_form' ? renderFormView() : renderDashboard()}

      {/* Lookup Modals */}
      <LookupModal open={branchModalOpen} title="เลือกสาขา" columns={[{ key: 'branch_code', label: 'รหัสสาขา' }, { key: 'branch_name', label: 'ชื่อสาขา' }]} data={branchLookupData} onClose={() => setBranchModalOpen(false)} onSelect={(row) => { setField('branch_id', Number(row.id ?? 0)); setBranchModalOpen(false); }} />
      <LookupModal open={bookingModalOpen} title="เลือกใบจอง" columns={[{ key: 'bookingNo', label: 'เลขที่ใบจอง' }]} data={bookingLookupData} onClose={() => setBookingModalOpen(false)} onSelect={(row) => { setField('bookingNo', String(row.bookingNo ?? '')); setBookingModalOpen(false); }} />
      <LookupModal open={quotationModalOpen} title="เลือกใบเสนอราคา" columns={[{ key: 'quotationNo', label: 'เลขที่ใบเสนอราคา' }]} data={quotationLookupData} onClose={() => setQuotationModalOpen(false)} onSelect={(row) => { setField('quotationNo', String(row.quotationNo ?? '')); setQuotationModalOpen(false); }} />
      <LookupModal open={customerModalOpen} title="เลือกลูกค้า" columns={[{ key: 'customerCode', label: 'รหัสลูกค้า' }, { key: 'customerName', label: 'ชื่อลูกค้า' }]} data={customerLookupData} onClose={() => setCustomerModalOpen(false)} onSelect={(row) => { setField('customerId', String(row.customerCode ?? '')); setCustomerModalOpen(false); }} />
      <LookupModal open={prefixModalOpen} title="เลือกคำนำหน้า" columns={[{ key: 'prefix', label: 'คำนำหน้า' }]} data={prefixLookupData} onClose={() => setPrefixModalOpen(false)} onSelect={(row) => { setField('prefix', String(row.prefix ?? '')); setPrefixModalOpen(false); }} />
      <LookupModal open={chassisModalOpen} title="เลือกเลขตัวถัง" columns={[{ key: 'chassisNo', label: 'เลขตัวถัง' }]} data={chassisLookupData} onClose={() => setChassisModalOpen(false)} onSelect={(row) => { setField('chassisNo', String(row.chassisNo ?? '')); setChassisModalOpen(false); }} />
      <LookupModal open={paymentMethodModalOpen} title="เลือกวิธีการชำระเงิน" columns={[{ key: 'paymentMethod', label: 'วิธีการชำระเงิน' }]} data={paymentMethodLookupData} onClose={() => setPaymentMethodModalOpen(false)} onSelect={(row) => { setField('paymentMethod', String(row.paymentMethod ?? '')); setPaymentMethodModalOpen(false); }} />
      <LookupModal open={salespersonModalOpen} title="เลือกพนักงานขาย" columns={[{ key: 'salespersonId', label: 'รหัสพนักงานขาย' }]} data={salespersonLookupData} onClose={() => setSalespersonModalOpen(false)} onSelect={(row) => { setField('salespersonId', String(row.salespersonId ?? '')); setSalespersonModalOpen(false); }} />
      <LookupModal open={salesActivityModalOpen} title="เลือกกิจกรรมการขาย" columns={[{ key: 'salesActivity', label: 'กิจกรรมการขาย' }]} data={salesActivityLookupData} onClose={() => setSalesActivityModalOpen(false)} onSelect={(row) => { setField('salesActivity', String(row.salesActivity ?? '')); setSalesActivityModalOpen(false); }} />
      <LookupModal open={referrerModalOpen} title="เลือกผู้แนะนำการซื้อ" columns={[{ key: 'referrer', label: 'ผู้แนะนำการซื้อ' }]} data={referrerLookupData} onClose={() => setReferrerModalOpen(false)} onSelect={(row) => { setField('referrer', String(row.referrer ?? '')); setReferrerModalOpen(false); }} />

      {/* ── Popup: รายละเอียดลูกค้า ── */}
      {customerDetailOpen && (
        <div className="fixed inset-0 z-[120] bg-black/40 backdrop-blur-[1px] flex items-center justify-center p-4">
          <div className="w-full max-w-3xl bg-white rounded-2xl border border-gray-100 shadow-2xl overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold text-gray-800">รายละเอียดลูกค้า</h3>
                <p className="text-xs text-gray-400 mt-0.5">ข้อมูลรายละเอียดชื่อและที่อยู่สำหรับการแสดงผลอย่างเดียว</p>
              </div>
              <button type="button" onClick={() => setCustomerDetailOpen(false)} className="w-9 h-9 rounded-lg border border-gray-200 hover:bg-gray-50 text-gray-500 flex items-center justify-center transition-colors">
                <FaTimes />
              </button>
            </div>
            <div className="p-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <Field label="คำนำหน้า">
                <div className={readOnlyCls}>{formData.prefix || '—'}</div>
              </Field>
              <Field label="ชื่อ">
                <div className={readOnlyCls}>{formData.firstName || '—'}</div>
              </Field>
              <Field label="นามสกุล">
                <div className={readOnlyCls}>{formData.lastName || '—'}</div>
              </Field>
              <div className="sm:col-span-2 lg:col-span-3">
                <Field label="ที่อยู่">
                  <div className={readOnlyCls}>123/4 หมู่ 5 ซอยลาดกระบัง 87</div>
                </Field>
              </div>
              <Field label="ตำบล">
                <div className={readOnlyCls}>คลองสองต้นนุ่น</div>
              </Field>
              <Field label="อำเภอ">
                <div className={readOnlyCls}>วังทองหลาง</div>
              </Field>
              <Field label="จังหวัด">
                <div className={readOnlyCls}>กรุงเทพมหานคร</div>
              </Field>
              <Field label="รหัสไปรษณีย์">
                <div className={readOnlyCls}>10310</div>
              </Field>
              <Field label="เบอร์โทรศัพท์">
                <div className={readOnlyCls}>081-234-5678</div>
              </Field>
            </div>
            <div className="px-6 py-4 border-t border-gray-100 bg-gray-50 flex justify-end">
              <button type="button" onClick={() => setCustomerDetailOpen(false)} className="px-5 py-2 rounded-lg border border-gray-300 bg-white text-gray-700 text-sm font-semibold hover:bg-gray-100 transition-colors">
                ปิด
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Popup: รายละเอียดตัวถัง ── */}
      {chassisDetailOpen && (
        <div className="fixed inset-0 z-[120] bg-black/40 backdrop-blur-[1px] flex items-center justify-center p-4">
          <div className="w-full max-w-lg bg-white rounded-2xl border border-gray-100 shadow-2xl overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold text-gray-800">รายละเอียดตัวถัง</h3>
                <p className="text-xs text-gray-400 mt-0.5">ข้อมูลรถจากเลขตัวถัง: {formData.chassisNo || '—'}</p>
              </div>
              <button type="button" onClick={() => setChassisDetailOpen(false)} className="w-9 h-9 rounded-lg border border-gray-200 hover:bg-gray-50 text-gray-500 flex items-center justify-center transition-colors">
                <FaTimes />
              </button>
            </div>
            <div className="p-6 grid grid-cols-2 gap-4">
              <Field label="ยี่ห้อ">
                <div className={readOnlyCls}>Honda</div>
              </Field>
              <Field label="รุ่น">
                <div className={readOnlyCls}>CB150R</div>
              </Field>
              <Field label="ประเภทรถ">
                <div className={readOnlyCls}>รถนักบิด</div>
              </Field>
              <Field label="สี">
                <div className={readOnlyCls}>ดำ</div>
              </Field>
              <Field label="ขนาด (cc)">
                <div className={readOnlyCls}>150 cc</div>
              </Field>
              <Field label="ทะเบียน">
                <div className={readOnlyCls}>{(formData as any).licensePlate || '—'}</div>
              </Field>
              <div className="col-span-2">
                <Field label="ราคามาตรฐาน">
                  <div className={`${readOnlyCls} font-bold text-gray-800`}>฿{(formData.vehiclePrice ?? 0).toLocaleString()}</div>
                </Field>
              </div>
            </div>
            <div className="px-6 py-4 border-t border-gray-100 bg-gray-50 flex justify-end">
              <button type="button" onClick={() => setChassisDetailOpen(false)} className="px-5 py-2 rounded-lg border border-gray-300 bg-white text-gray-700 text-sm font-semibold hover:bg-gray-100 transition-colors">
                ปิด
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Popup: รายละเอียดราคาขายสด ── */}
{pricingDetailOpen && (
  <div className="fixed inset-0 z-[120] bg-black/40 backdrop-blur-[1px] flex items-center justify-center p-4">
    <div className="w-full max-w-2xl bg-white rounded-2xl border border-gray-100 shadow-2xl overflow-hidden">
      <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
        <div>
          <h3 className="text-lg font-bold text-gray-800">รายละเอียดราคาขายสด</h3>
          <p className="text-xs text-gray-400 mt-0.5">สรุปราคาและส่วนลดทั้งหมด</p>
        </div>
        <button type="button" onClick={() => setPricingDetailOpen(false)} className="w-9 h-9 rounded-lg border border-gray-200 hover:bg-gray-50 text-gray-500 flex items-center justify-center transition-colors">
          <FaTimes />
        </button>
      </div>

      <div className="p-6">
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr>
              <th className="border border-gray-200 px-3 py-2 text-left font-semibold text-gray-600 bg-gray-50"></th>
              <th className="border border-gray-200 px-3 py-2 text-right font-semibold text-gray-600 bg-gray-50">ยอดเงินรวมภาษี</th>
              <th className="border border-gray-200 px-3 py-2 text-right font-semibold text-gray-600 bg-gray-50">มูลค่าสินค้า</th>
              <th className="border border-gray-200 px-3 py-2 text-right font-semibold text-gray-600 bg-gray-50">ภาษีมูลค่าเพิ่ม</th>
            </tr>
          </thead>
          <tbody>
            {(() => {
              const vatRate = (formData.vatRate ?? 7) / 100;
              const calcVat = (total: number) => ({ total, base: total / (1 + vatRate), vat: total - total / (1 + vatRate) });

              const grandTotalWithVat = grandTotal * (1 + vatRate);
              const accessoryTotalWithVat = accessoryTotal * (1 + vatRate);
              const cashDiscountWithVat = (formData.cashDiscount ?? 0) * (1 + vatRate);

              const rows = [
                { label: 'ราคาขายรวมอุปกรณ์', ...calcVat(grandTotalWithVat) },
                { label: 'ราคาอุปกรณ์เสริม', ...calcVat(accessoryTotalWithVat) },
                { label: 'เงินจอง', ...calcVat(0) },
                { label: 'ยอดคงเหลือ', ...calcVat(grandTotalWithVat) },
                { label: 'ยอดลดหนี้', ...calcVat(cashDiscountWithVat) },
              ];

              return rows.map(({ label, total, base, vat }) => (
                <tr key={label} className="hover:bg-gray-50 transition-colors">
                  <td className="border border-gray-200 px-3 py-2 text-gray-700">{label}</td>
                  <td className="border border-gray-200 px-3 py-2 text-right tabular-nums text-gray-800">
                    {total === 0 ? '0.00' : total.toLocaleString('th-TH', { minimumFractionDigits: 2 })}
                  </td>
                  <td className="border border-gray-200 px-3 py-2 text-right tabular-nums text-gray-800">
                    {base === 0 ? '0.00' : base.toLocaleString('th-TH', { minimumFractionDigits: 2 })}
                  </td>
                  <td className="border border-gray-200 px-3 py-2 text-right tabular-nums text-gray-800">
                    {vat === 0 ? '0.00' : vat.toLocaleString('th-TH', { minimumFractionDigits: 2 })}
                  </td>
                </tr>
              ));
            })()}
          </tbody>
        </table>
      </div>

      <div className="px-6 py-4 border-t border-gray-100 bg-gray-50 flex justify-end">
        <button type="button" onClick={() => setPricingDetailOpen(false)} className="px-5 py-2 rounded-lg border border-gray-300 bg-white text-gray-700 text-sm font-semibold hover:bg-gray-100 transition-colors">
          ปิด
        </button>
      </div>
    </div>
  </div>
)}

      {/* ── LookupModal: เลือกประเภทชำระค่า ── */}
      <LookupModal
        open={cashPaymentOpen}
        title="เลือกประเภทชำระค่า"
        columns={[{ key: 'code', label: 'รหัส' }, { key: 'name', label: 'ประเภทชำระ' }]}
        data={CASH_PAYMENT_OPTIONS}
        onClose={() => setCashPaymentOpen(false)}
        onSelect={(row) => {
          setField('paymentItems', (formData.paymentItems ?? []).map((item, i) => i === cashPaymentRowIdx ? { ...item, paidBy: String(row.name ?? '') } : item));
          setCashPaymentOpen(false);
        }}
      />

      <ActionSpeedDial
        actions={['print_form', 'receipt']}
        onAction={(action: string) => {
          if (action === 'print_form') {
            Swal.fire({ title: 'กำลังพิมพ์เอกสาร...', text: 'ระบบกำลังเตรียมไฟล์เพื่อนำส่งโรงพิมพ์', icon: 'info' });
          } else if (action === 'receipt') {
            Swal.fire({ title: 'พิมพ์ใบเสร็จ', text: 'ระบบกำลังสร้างใบเสร็จ', icon: 'info' });
          }
        }}
      />

      <ScrollToTop />
    </div>
  );
};

export default SalesOrderPage;
