import { useState, useMemo } from 'react';
import {
  FaPlus,
  FaTrash, FaPencil,
  FaCircleCheck, FaChevronDown,
  FaArrowLeft, FaFloppyDisk,
} from 'react-icons/fa6';
import { FaTimes } from 'react-icons/fa';
import { TbReceipt, TbUser, TbTool, TbCar, TbGift, TbCalendarSearch, TbUserCircle } from 'react-icons/tb';
import { MdOutlineBookmarkAdd } from 'react-icons/md';
import Swal from 'sweetalert2';
import { useSalesBooking } from '../hooks/useSalesBooking';
import { useSetupBranch } from '../../../parameters/setup-organization/branch/hooks/useSetupBranch';
import { useMotorcycleCategories } from '../../../motorcycles/hooks/useMotorcycles';
import { InquiryButton, SearchBar, PageHeader, ScrollToTop } from '../../../stock/components';
import { LookupModal, LookupField } from '../../../stock/components';
import { formatDate } from '../../../stock/utils/formatDate';
import { usePagination } from '../../../stock/hooks/usePagination';
import { DashboardMainTable, ActionSpeedDial } from '@/components';
import type { SalesBookingFormData, SalesAccessoryItem } from '../../types';
import { useNavigate } from 'react-router-dom'


const WAREHOUSE_OPTIONS = [
  { code: 'WH-01', name: 'โกดังเก็บของ 01' },
  { code: 'WH-02', name: 'โกดังเก็บของ 02' },
  { code: 'WH-03', name: 'โกดังเก็บของ 03' },
];
const PRODUCT_TYPE_OPTIONS = [
  { code: '1', name: 'รถจักรยานยนต์' },
  { code: '2', name: 'รถยนต์' },
  { code: '3', name: 'รถไฟฟ้า' },
  { code: '4', name: 'สกูตเตอร์' },
];

const VEHICLE_STATUS_OPTIONS = [
  { code: '1', name: 'พร้อมจำหน่าย' },
  { code: '2', name: 'รอนำเข้า' },
  { code: '3', name: 'จองแล้ว' },
  { code: '4', name: 'ส่งมอบแล้ว' },
];

const VEHICLE_BRAND_OPTIONS = [
  { code: '1', name: 'Honda' },
  { code: '2', name: 'Yamaha' },
  { code: '3', name: 'Suzuki' },
  { code: '4', name: 'Kawasaki' },
];
const VEHICLE_MODEL_OPTIONS = [
  { code: '1', name: 'CB150R' },
  { code: '2', name: 'NMAX' },
  { code: '3', name: 'Ninja 300' },
];
const VEHICLE_STYLE_OPTIONS = [
  { code: '1', name: 'รถยึด' },
  { code: '2', name: 'รถคืน' },
  { code: '3', name: 'รถรางวัล' },
];
const VEHICLE_SIZE_OPTIONS = [
  { code: '1', name: '300 cc' },
  { code: '2', name: '500 cc' },
  { code: '3', name: '750 cc' },
];
const PREFIX_OPTIONS = [
  { code: '01', name: 'นาย' },
  { code: '02', name: 'นาง' },
  { code: '03', name: 'นางสาว' },
];



// ─── Empty States ──────────────────────────────────────────────────────────────

const emptyForm: SalesBookingFormData = {
  booking_code: '',
  booking_date: new Date().toISOString().split('T')[0] ?? '',
  branch_id: 0,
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
  vehicle_model: '',
  vehicle_brand: '',
  warehouse_code: '',
  vehicle_style: '',
  brand: '',
  model: '',
  variant: '',
  color: '',
  po_no: '',  
  proratePolicyNo: '',
  size: '',
  vehicle_status: '',
  vehicle_price: 0,
  vehicle_discount: 0,
  remark: '',
  accessories: [],
  invoice_no: '',
  invoice_date: '',
  refund_number: '',
  deposit_refund_date: '',
  debt_reduction_number: '',
  debt_reduction_date: '',
  total_price: 0,
  total_price_vat: 0,
  standard_price: 0,
  booking_date_succeed: '',
  sale_code: '',
  vehicle: '',
  salesperson: '',
  

  
};

const emptyAccessory: Omit<SalesAccessoryItem, 'id'> = {
  code: '',
  name: '',
  is_gift: 'N',
  quantity: 1,
  unit_price: 0,
  discount: 0,
  source: 'internal',
};

const emptyCustomerDetailMockup: CustomerDetailMockup = {
  firstName: '',
  lastName: '',
  address: '',
  street: '',
  subdistrict: '',
  district: '',
  province: '',
  postalCode: '',
  phone: '',
};



// ─── Collapsible Section ───────────────────────────────────────────────────────

interface CollapsibleSectionProps {
  title: string; subtitle?: string; icon: React.ReactNode;
  badge?: string; defaultOpen?: boolean; children: React.ReactNode;
}

interface CustomerDetailMockup {
  firstName: string;
  lastName: string;
  address: string;
  street: string;
  subdistrict: string;
  district: string;
  province: string;
  postalCode: string;
  phone: string;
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

// ─── Shared Styles ─────────────────────────────────────────────────────────────

const inputCls = 'w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-accent-400 focus:ring-4 focus:ring-accent-500/10 outline-none transition-all text-[15px] font-medium';
const readOnlyCls = 'w-full px-4 py-2.5 rounded-xl border border-gray-100 bg-gray-50 text-gray-500 text-[15px] font-medium cursor-default select-none';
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

const generateMockBookingCode = (existingCodes: string[]) => {
  const year = new Date().getFullYear();
  const prefix = `BK-${year}-`;
  const used = new Set(existingCodes.filter(Boolean));

  const currentYearSeq = existingCodes
    .map((code) => {
      const match = code.match(new RegExp(`^BK-${year}-(\\d{4})$`));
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

const SalesBookingPage = () => {
  const navigate = useNavigate()
  const { items, addItem, updateItem, deleteItem, completeItem } = useSalesBooking();
  const { items: branches } = useSetupBranch();
  const { colors, } = useMotorcycleCategories();

  const colorLookupData = colors.map((c) => ({
    id: c.color_id,
    color_id: c.color_id,
    color_name: c.color_name,
  }));


  // ── View Mode (same pattern as StockRepairPage) ──
  const [viewMode, setViewMode] = useState<'dashboard' | 'booking_form'>('dashboard');
  const [activeTab, setActiveTab] = useState<'booker' | 'vehicle' | 'datacar'>('booker');
  const [editingId, setEditingId] = useState<number | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedBookingId, setSelectedBookingId] = useState<number | null>(null);
  const [formData, setFormData] = useState<SalesBookingFormData>({ ...emptyForm });
  const [newAcc, setNewAcc] = useState<Omit<SalesAccessoryItem, 'id'>>({ ...emptyAccessory });
  const [customerDetailOpen, setCustomerDetailOpen] = useState(false);
  const [customerDetail, setCustomerDetail] = useState<CustomerDetailMockup>({ ...emptyCustomerDetailMockup });
  // const [statusFilter, setStatusFilter] = useState<'all' | 'pending' | 'completed'>('all');
  // ── Modals state (lookup modals only — no form modal) ──
  const [modals, setModals] = useState({
    branch: false, customer: false, quotation: false, creditApproval: false,
    prefix: false, booker: false, salesperson: false, productType: false, vehicleStatus: false, vehicleModel: false,
    vehicleBrand: false, warehouse: false, size: false, vehicleStyle: false, color: false,
    variant : false, po:false, 
  });
  const setModalOpen = (key: keyof typeof modals, open: boolean) =>
    setModals(prev => ({ ...prev, [key]: open }));

  const activeBranches = branches.filter((b) => b.is_active);

  const filteredItems = useMemo(() =>
    items.filter((item) => {
      const matchSearch =
        item.booking_code.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.first_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.last_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.salesperson_code.toLowerCase().includes(searchTerm.toLowerCase());

      const matchStatus = true; // statusFilter === 'all' || item.status === statusFilter;

      return matchSearch && matchStatus;
    }),
    [items, searchTerm],
  );
  const { currentPage, pageSize, paginatedItems, totalItems, setCurrentPage, setPageSize } =
    usePagination(filteredItems);

  const set = (patch: Partial<SalesBookingFormData>) => setFormData((p) => ({ ...p, ...patch }));

  const vehicleNet = formData.vehicle_price - formData.vehicle_discount;
  const accessoryTotal = formData.accessories.reduce(
    (sum, a) => sum + (a.unit_price * a.quantity - a.discount), 0,
  );
  const giftTotal = formData.accessories
    .filter(a => a.is_gift === 'Y')
    .reduce((s, a) => s + (a.unit_price * a.quantity - a.discount), 0);

  const nonGiftTotal = formData.accessories
    .filter(a => a.is_gift !== 'Y')
    .reduce((s, a) => s + (a.unit_price * a.quantity - a.discount), 0);

  const giftVat = giftTotal * (formData.tax_rate / 100);
  const paidOnBehalf = nonGiftTotal; // ยอดจ่ายแทนลูกค้า = อุปกรณ์ที่ไม่ใช่ของแถม
  const totalWithGift = giftTotal + nonGiftTotal;


  const grandTotal = vehicleNet + accessoryTotal;

  const resetForm = () => {
    setFormData({ ...emptyForm });
    setNewAcc({ ...emptyAccessory });
    setEditingId(null);
  };

  const openCustomerDetailPopup = () => {
    setCustomerDetail((prev) => ({
      ...prev,
      firstName: formData.first_name ?? '',
      lastName: formData.last_name ?? '',
    }));
    setCustomerDetailOpen(true);
  };

  const handleNew = (isQuickAction = false) => {
    const reset = () => {
      const nextBookingCode = generateMockBookingCode(items.map((item) => item.booking_code));
      resetForm();
      setFormData((prev) => ({ ...prev, booking_code: nextBookingCode }));
      setViewMode('booking_form');
      setActiveTab('booker');
    };
    if (isQuickAction) { reset(); return; }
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
      booking_code: item.booking_code, booking_date: item.booking_date,
      branch_id: item.branch_id, customer_id: item.customer_id,
      quotation_no: item.quotation_no, credit_approval_no: item.credit_approval_no,
      prefix: item.prefix, first_name: item.first_name, last_name: item.last_name,
      booker_code: item.booker_code, salesperson_code: item.salesperson_code,
      tax_rate: item.tax_rate, product_type: item.product_type, vehicle_brand: item.vehicle_brand,
      vehicle_model: item.vehicle_model, warehouse_code: item.warehouse_code,
      vehicle_style: item.vehicle_style,
      brand: item.brand, model: item.model, variant: item.variant,
      color: item.color, size: item.size, vehicle_status: item.vehicle_status,
      vehicle_price: item.vehicle_price, vehicle_discount: item.vehicle_discount,
      remark: item.remark, accessories: item.accessories, po_no: item.po_no,
      proratePolicyNo: item.proratePolicyNo, invoice_no: item.invoice_no, invoice_date: item.invoice_date, refund_number: item.refund_number, 
      deposit_refund_date: item.deposit_refund_date, debt_reduction_number: item.debt_reduction_number, debt_reduction_date: item.debt_reduction_date,
        total_price: item.total_price, total_price_vat: item.total_price_vat, standard_price: item.standard_price, booking_date_succeed: item.booking_date_succeed,
          sale_code: item.sale_code, vehicle: item.vehicle, salesperson: item.salesperson,
    });
    setSelectedBookingId(id);
    setActiveTab('booker');
    setViewMode('booking_form');
  };

  const handleSubmit = () => {
    const fireOnTop = (title: string, text: string, icon: 'warning' | 'success') =>
      Swal.fire({ title, text, icon });

    if (!formData.booking_code || !formData.booking_date || !formData.branch_id) {
      fireOnTop('ข้อมูลไม่ครบ', 'กรุณากรอกข้อมูลให้ครบถ้วน', 'warning'); return;
    }
    if (!formData.first_name || !formData.last_name) {
      fireOnTop('ข้อมูลไม่ครบ', 'กรุณากรอกชื่อ-นามสกุลผู้จอง', 'warning'); return;
    }
    if (editingId) {
      updateItem(editingId, formData);
    } else {
      addItem(formData);
    }
    setViewMode('dashboard');
    fireOnTop('สำเร็จ', editingId ? 'แก้ไขข้อมูลการจองเรียบร้อย' : 'บันทึกการจองเรียบร้อย', 'success');
  };

  const handleDelete = async (id: number) => {
    const r = await Swal.fire({
      title: 'ยืนยันการยกเลิก', text: 'ต้องการยกเลิกรายการจองนี้?', icon: 'warning',
      showCancelButton: true, confirmButtonColor: '#ef4444', cancelButtonColor: '#6b7280',
      confirmButtonText: 'ยกเลิกรายการ', cancelButtonText: 'ไม่',
    });
    if (r.isConfirmed) { deleteItem(id); Swal.fire('ยกเลิกแล้ว', '', 'success'); }
  };

  const handleComplete = async (id: number) => {
    const r = await Swal.fire({
      title: 'ยืนยันการปิดการจอง', text: 'ต้องการปิดการจองนี้?', icon: 'question',
      showCancelButton: true, confirmButtonColor: '#10b981', cancelButtonColor: '#6b7280',
      confirmButtonText: 'ปิดการจอง', cancelButtonText: 'ยกเลิก',
    });
    if (r.isConfirmed) { completeItem(id); Swal.fire('สำเร็จ', 'ปิดการจองเรียบร้อย', 'success'); }
  };

  const addAccessory = (source: 'internal' | 'external') => {
    if (!newAcc.code || !newAcc.name) {
      Swal.fire('ข้อมูลไม่ครบ', 'กรุณากรอกรหัสและชื่ออุปกรณ์', 'warning'); return;
    }
    setFormData((p) => ({ ...p, accessories: [...p.accessories, { ...newAcc, id: Date.now(), source }] }));
    setNewAcc({ ...emptyAccessory });
  };

  const removeAccessory = (id: number) =>
    setFormData((p) => ({ ...p, accessories: p.accessories.filter((a) => a.id !== id) }));

  const inquiryRows = filteredItems.map((item) => ({
    ...item,
    booking_date_display: formatDate(item.booking_date),
    full_name: `${item.prefix}${item.first_name} ${item.last_name}`,
    vehicle_display: `${item.brand} ${item.model}`,
  }));

  // ─── Lookup data helpers ───────────────────────────────────────────────────
  const customerLookupData = Array.from(
    new Map(items.filter(i => i.customer_id).map(i => [i.customer_id, {
      customer_id: i.customer_id,
      full_name: `${i.prefix}${i.first_name} ${i.last_name}`,
      phone: '-',
    }])).values(),
  );
  const quotationLookupData = Array.from(new Set(items.map(i => i.quotation_no).filter(Boolean))).map(q => ({ quotation_no: q }));
  const creditApprovalLookupData = Array.from(new Set(items.map(i => i.credit_approval_no).filter(Boolean))).map(c => ({ credit_approval_no: c }));
  const bookerLookupData = Array.from(new Set(items.map(i => i.booker_code).filter(Boolean))).map(b => ({ booker_code: b }));
  const salespersonLookupData = Array.from(new Set(items.map(i => i.salesperson_code).filter(Boolean))).map(s => ({ salesperson_code: s }));

  // ─── Render ────────────────────────────────────────────────────────────────

  const renderContent = () => {
    switch (viewMode) {

      // ══════════════════════════════════════════════════════════════════════
      // BOOKING FORM VIEW  (same structure as StockRepairPage repair_form)
      // ══════════════════════════════════════════════════════════════════════
      case 'booking_form':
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
                    <PageHeader
                      icon={TbReceipt}
                      title="บันทึกการจอง"
                      breadcrumbs={[{ label: 'Sales' }, { label: 'Booking', active: true }]}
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
                    title="สอบถามใบจอง"
                    columns={[
                      { key: 'booking_code', label: 'เลขที่จอง', width: '160px' },
                      { key: 'booking_date_display', label: 'วันที่จอง' },
                      { key: 'full_name', label: 'ชื่อผู้จอง' },
                      { key: 'vehicle_display', label: 'รถ' },
                      { key: 'salesperson_code', label: 'พนักงานขาย' },
                    ]}
                    data={inquiryRows}
                    selectedRowId={selectedBookingId}
                    selectOnRowClick
                    onSelect={(row) => openEdit(row.id as number)}
                    customTrigger={(onClick) => (
                      <button type="button" onClick={onClick} className="whitespace-nowrap px-4 py-2 border border-indigo-200 rounded-xl hover:bg-indigo-50 bg-white text-[13px] font-semibold text-indigo-700 flex items-center gap-2 transition-all active:scale-95">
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

                {/* ── Right actions ── */}
                <div className="flex items-center gap-2">
                  <div className="hidden lg:flex flex-col items-end mr-4">
                    <span className="text-[10px] font-semibold text-gray-400 uppercase tracking-widest leading-none">Booking No.</span>
                    <span className="text-[14px] font-medium text-gray-700 tracking-tight leading-none mt-1">{formData.booking_code || '--'}</span>
                  </div>
                  <div className="w-px h-6 bg-gray-200 mx-2" />
                  <button
                    type="button"
                    onClick={handleSubmit}
                    className="whitespace-nowrap px-8 py-2.5 bg-emerald-600 text-white rounded-xl hover:bg-emerald-700 text-[13px] font-medium flex items-center gap-2 transition-all active:scale-95 border border-emerald-500"
                  >
                    <FaFloppyDisk className="w-4 h-4" /> บันทึกการจอง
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

              {/* ── Tab Bar ── */}
              <div className="sticky top-[73px] z-62 flex border-b border-gray-100 bg-white px-8 pt-2 shrink-0">
                {[
                  { key: 'booker' as const, label: 'รายละเอียดผู้จอง (Booker)', icon: <TbUser size={16} />, color: 'accent' },             
                  { key: 'vehicle' as const, label: 'อุปกรณ์ & ของแถม (Accessories)', icon: <TbGift size={16} />, color: 'emerald', badge: formData.accessories.length > 0 ? formData.accessories.length : undefined },
                    { key: 'datacar' as const, label: 'รายละเอียดตัวรถ (Vehicle)', icon: <TbCar size={16} />, color: 'blue' },
                ].map(({ key, label, icon, color, badge }) => {
                  const isActive = activeTab === key;
                  const activeStyle = color === 'accent'
                    ? 'border-accent-500 text-accent-700 bg-accent-50/50'
                    : color === 'blue'
                      ? 'border-blue-500 text-blue-700 bg-blue-50/50'
                      : 'border-emerald-500 text-emerald-700 bg-emerald-50/50';
                  const iconActive = color === 'accent'
                    ? 'bg-white border-accent-100 text-accent-500'
                    : color === 'blue'
                      ? 'bg-white border-blue-100 text-blue-500'
                      : 'bg-white border-emerald-100 text-emerald-500';
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setActiveTab(key)}
                      className={`flex items-center gap-3 px-8 py-4 text-sm font-medium transition-all border-b-4 rounded-t-2xl ${isActive ? activeStyle : 'border-transparent text-gray-400 hover:text-gray-600 hover:bg-gray-50'}`}
                    >
                      <div className={`p-1.5 rounded-lg border transition-colors ${isActive ? iconActive : 'bg-gray-50 border-gray-100 text-gray-400'}`}>
                        {icon}
                      </div>
                      {label}
                      {badge !== undefined && (
                        <span className="bg-emerald-500 text-white text-[10px] font-semibold rounded-full w-5 h-5 flex items-center justify-center ml-2 shadow-sm">
                          {badge}
                        </span>
                      )}
                    </button>
                  );
                })}
                <div className="flex-1" />
                <div className="flex items-center pr-10">
                  <span className="px-3 py-1 bg-amber-50 border border-amber-100 rounded-lg text-[10px] font-medium text-amber-600 uppercase tracking-widest shadow-sm">
                    {editingId ? `Edit / ${formData.booking_code}` : 'New Transaction'}
                  </span>
                </div>
              </div>

              {/* ── Tab Content ── */}
              <div className="flex-1 min-h-0 bg-transparent p-8 space-y-4">

                {/* ── Tab: ผู้จอง ── */}
{activeTab === 'booker' && (
  <div className="animate-in fade-in duration-300 space-y-4">
    <CollapsibleSection
      title="รายละเอียดผู้จอง"
      subtitle="ข้อมูลสาขา วันที่จอง และผู้ติดต่อ"
      icon={<TbUser className="w-4 h-4" />}
      defaultOpen
    >
      <div className="space-y-6">

        {/* ── หมวด 1: ข้อมูลการจอง ── */}
        <div>
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-3">
            ข้อมูลการจอง
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-5 gap-y-4">
            <Field label="จองโดยสาขา *">
              <LookupField
                label=""
                value={activeBranches.find((b) => b.branch_id === formData.branch_id)?.branch_name ?? ''}
                placeholder="เลือกสาขา"
                onClick={() => setModalOpen('branch', true)}
              />
            </Field>
            <Field label="เลขที่ใบจอง *">
              <input
                type="text"
                value={formData.booking_code}
                readOnly
                className={readOnlyCls}
                placeholder="18RV-2605000001"
              />
            </Field>
            <Field label="วันที่รับจอง *">
              <input
                type="date"
                value={formData.booking_date}
                onChange={(e) => set({ booking_date: e.target.value })}
                className={inputCls}
              />
            </Field>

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
                value={formData.customer_id}
                placeholder="เลือกลูกค้า"
                onClick={() => setModalOpen('customer', true)}
              />
            </div>

            <Field label="เลขที่ใบเสนอราคา">
              <LookupField
                label=""
                value={formData.quotation_no}
                placeholder="เลือกใบเสนอราคา"
                onClick={() => setModalOpen('quotation', true)}
              />
            </Field>
            <Field label="เลขที่ใบอนุมัติสินเชื่อ">
              <LookupField
                label=""
                value={formData.credit_approval_no}
                placeholder="เลือกใบอนุมัติสินเชื่อ"
                onClick={() => setModalOpen('creditApproval', true)}
              />
            </Field>
          </div>
        </div>

        <hr className="border-gray-100" />

        {/* ── หมวด 2: ข้อมูลผู้จอง ── */}
        <div>
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-3">
            ข้อมูลผู้จอง
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-5 gap-y-4">
            <Field label="คำนำหน้า *">
              <LookupField
                label=""
                value={formData.prefix}
                placeholder="เลือกคำนำหน้า"
                onClick={() => setModalOpen('prefix', true)}
              />
            </Field>
            <Field label="ชื่อจริง *">
              <input
                type="text"
                value={formData.first_name}
                onChange={(e) => set({ first_name: e.target.value })}
                className={inputCls}
                placeholder="ชื่อจริง"
              />
            </Field>

            {/* นามสกุล (มีปุ่มพิเศษ) */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className={labelCls}>นามสกุล *</label>
                <button
                  type="button"
                  onClick={openCustomerDetailPopup}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-indigo-200 bg-indigo-50 text-indigo-600 text-[11px] font-semibold hover:bg-indigo-100 transition-colors"
                >
                  <TbUser className="w-3 h-3" />
                  รายละเอียดผู้จอง
                </button>
              </div>
              <input
                type="text"
                value={formData.last_name}
                onChange={(e) => set({ last_name: e.target.value })}
                className={inputCls}
                placeholder="นามสกุล"
              />
            </div>

            <Field label="รหัสผู้รับจอง">
              <LookupField
                label=""
                value={formData.booker_code}
                placeholder="เลือกผู้รับจอง"
                onClick={() => setModalOpen('booker', true)}
              />
            </Field>
            <Field label="รหัสพนักงานขาย">
              <LookupField
                label=""
                value={formData.salesperson_code}
                placeholder="เลือกพนักงานขาย"
                onClick={() => setModalOpen('salesperson', true)}
              />
            </Field>
            <Field label="อัตราภาษี (%)">
              <input
                type="number"
                value={formData.tax_rate}
                onChange={(e) => set({ tax_rate: Number(e.target.value) })}
                className={inputCls}
                min={0}
                max={100}
                step={0.5}
              />
            </Field>
          </div>
        </div>

        <hr className="border-gray-100" />

        {/* ── หมวด 3: ข้อมูลทางการเงิน (read-only) ── */}
        <div>
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-3">
            ข้อมูลทางการเงิน
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-5 gap-y-4">
            <Field label="เลขที่ใบกำกับ">
              <input type="text" value={formData.invoice_no} disabled className={readOnlyCls} placeholder="เลขที่ใบกำกับ" />
            </Field>
            <Field label="วันที่ใบกำกับ">
              <input type="text" value={formData.invoice_date} disabled className={readOnlyCls} placeholder="วันที่ใบกำกับ" />
            </Field>

            <Field label="เลขที่คืนเงินมัดจำ">
              <input type="text" value={formData.refund_number} disabled className={readOnlyCls} placeholder="เลขที่คืนเงินมัดจำ" />
            </Field>
            <Field label="วันที่คืนเงินมัดจำ">
              <input type="text" value={formData.deposit_refund_date} disabled className={readOnlyCls} placeholder="วันที่คืนเงินมัดจำ" />
            </Field>

            <Field label="เลขที่ใบลดจองหนี้">
              <input type="text" value={formData.debt_reduction_number} disabled className={readOnlyCls} placeholder="เลขที่ใบลดจองหนี้" />
            </Field>
            <Field label="วันที่ลดจองหนี้">
              <input type="text" value={formData.debt_reduction_date} disabled className={readOnlyCls} placeholder="วันที่ลดจองหนี้" />
            </Field>
          </div>
        </div>

      </div>
    </CollapsibleSection>
  </div>
)}
                
                {/* ── Tab: อุปกรณ์ & ของแถม ── */}
                {activeTab === 'vehicle' && (
                  <div className="animate-in fade-in duration-300">
                    <CollapsibleSection
                      title="รายละเอียดอุปกรณ์และของแถม"
                      subtitle="เพิ่มอุปกรณ์ภายในและภายนอก"
                      icon={<TbGift className="w-4 h-4" />}
                      badge={formData.accessories.length > 0 ? `${formData.accessories.length} รายการ` : undefined}
                      defaultOpen
                    >
                      {/* ── Add Form ── */}
                      <div className="bg-gray-50 rounded-xl p-4 mb-4">
                        <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-3">
                          เพิ่มรายการใหม่
                        </p>

                        {/* Single row — all fields */}
                        <div className="flex items-end gap-2 flex-nowrap">
                          <div className="w-24 shrink-0">
                            <Field label="รหัสอุปกรณ์">
                              <input
                                type="text"
                                value={newAcc.code}
                                onChange={(e) => setNewAcc({ ...newAcc, code: e.target.value })}
                                className={inputCls}
                                placeholder="ACC-001"
                              />
                            </Field>
                          </div>

                          <div className="flex-1 min-w-0">
                            <Field label="ชื่ออุปกรณ์">
                              <input
                                type="text"
                                value={newAcc.name}
                                onChange={(e) => setNewAcc({ ...newAcc, name: e.target.value })}
                                className={inputCls}
                                placeholder="ชื่ออุปกรณ์"
                              />
                            </Field>
                          </div>

                          <div className="w-24 shrink-0">
                            <Field label="ของแถม">
                              <select
                                value={newAcc.is_gift}
                                onChange={(e) => setNewAcc({ ...newAcc, is_gift: e.target.value as 'Y' | 'N' })}
                                className={inputCls}
                              >
                                <option value="N">N</option>
                                <option value="Y">Y</option>
                                <option value="A">A</option>
                              </select>
                            </Field>
                          </div>

                          <div className="w-20 shrink-0">
                            <Field label="จำนวน">
                              <input
                                type="number"
                                value={newAcc.quantity}
                                min={1}
                                onChange={(e) => setNewAcc({ ...newAcc, quantity: Number(e.target.value) })}
                                className={inputCls}
                              />
                            </Field>
                          </div>

                          <div className="w-28 shrink-0">
                            <Field label="ราคา/หน่วย">
                              <input
                                type="number"
                                value={newAcc.unit_price}
                                min={0}
                                onChange={(e) => setNewAcc({ ...newAcc, unit_price: Number(e.target.value) })}
                                className={inputCls}
                              />
                            </Field>
                          </div>

                          <div className="w-24 shrink-0">
                            <Field label="ส่วนลด">
                              <input
                                type="number"
                                value={newAcc.discount}
                                min={0}
                                onChange={(e) => setNewAcc({ ...newAcc, discount: Number(e.target.value) })}
                                className={inputCls}
                              />
                            </Field>
                          </div>

                          <div className="w-28 shrink-0">
                            <Field label="ยอดรวม">
                              <input
                                type="number"
                                value={newAcc.quantity * newAcc.unit_price - newAcc.discount}
                                readOnly
                                className={readOnlyCls}
                              />
                            </Field>
                          </div>
                        </div>

                        {/* Buttons */}
                        <div className="flex gap-2 mt-3 pt-3 border-t border-gray-200">
                          <button
                            onClick={() => addAccessory('internal')}
                            className="inline-flex items-center gap-1.5 px-4 py-2 bg-gray-900 text-white text-xs font-bold rounded-lg hover:bg-gray-700 transition-colors"
                          >
                            <FaPlus className="w-3 h-3" /> เพิ่มรายการภายใน
                          </button>
                          <button
                            onClick={() => addAccessory('external')}
                            className="inline-flex items-center gap-1.5 px-4 py-2 bg-white text-gray-700 text-xs font-bold rounded-lg border border-gray-300 hover:bg-gray-50 transition-colors"
                          >
                            <FaPlus className="w-3 h-3" /> เพิ่มรายการภายนอก
                          </button>
                        </div>
                      </div>

                      {/* ── Accessories Table ── */}
                      {formData.accessories.length === 0 ? (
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
                                    <th
                                      key={h}
                                      className="px-3 py-2.5 text-left text-[10px] font-bold text-gray-400 tracking-widest uppercase whitespace-nowrap first:rounded-tl-xl"
                                    >
                                      {h}
                                    </th>
                                  ))}
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-gray-50 bg-white">
                                {formData.accessories.map((acc) => {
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
                                      <td className="px-3 py-2.5 text-sm text-red-400 tabular-nums text-right">
                                        {acc.discount > 0 ? `-${acc.discount.toLocaleString()}` : '—'}
                                      </td>
                                      <td className="px-3 py-2.5 text-sm font-bold text-gray-800 tabular-nums text-right">{total.toLocaleString()}</td>
                                      <td className="px-3 py-2.5">
                                        <button
                                          onClick={() => removeAccessory(acc.id)}
                                          className="opacity-0 group-hover:opacity-100 p-1.5 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 transition-all"
                                        >
                                          <FaTrash className="w-3 h-3" />
                                        </button>
                                      </td>
                                    </tr>
                                  );
                                })}
                              </tbody>
                              <tfoot className="bg-gray-50">
                                <tr className="border-t border-gray-200">
                                  <td colSpan={7} className="px-3 py-2.5 text-xs font-bold text-gray-500 text-right uppercase tracking-wide">
                                    รวมอุปกรณ์
                                  </td>
                                  <td className="px-3 py-2.5 text-sm font-black text-gray-800 tabular-nums text-right">
                                    ฿{accessoryTotal.toLocaleString()}
                                  </td>
                                  <td />
                                </tr>
                              </tfoot>
                            </table>
                          </div>

                          {/* ── Summary Cards ── */}
                          <div className="mt-4 pt-4 border-t border-gray-100">
                            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-3">
                              สรุปมูลค่าอุปกรณ์และของแถม
                            </p>
                            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
                              {[
                                { label: 'มูลค่าของแถม', value: giftTotal },
                                { label: 'ภาษีของแถม', value: giftVat },
                                { label: 'ราคาอุปกรณ์', value: nonGiftTotal },
                                { label: 'ยอดจ่ายแทนลูกค้า', value: paidOnBehalf },
                                { label: 'รวมของแถม', value: totalWithGift },
                              ].map(({ label, value }) => (
                                <div key={label} className="bg-gray-50 rounded-xl border border-gray-100 px-4 py-3">
                                  <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-1.5">
                                    {label}
                                  </p>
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

                 {/* ── Tab: ตัวรถ ── */}
                {activeTab === 'datacar' && (
                  <div className="animate-in fade-in duration-300">
                    <CollapsibleSection
                      title="รายละเอียดรถ"
                      subtitle="ประเภท ยี่ห้อ รุ่น สี ราคา"
                      icon={<TbCar className="w-4 h-4" />}
                      defaultOpen
                    >
                      <div className="space-y-6">
                         <div>
                         <p className="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-3">
                          การระบุตัวรถ
                          </p>
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-5 gap-y-4">
                           <Field label="เลือกเลขตัวถัง">
                            <LookupField label="" value={formData.variant} placeholder="เลขถังรถ" onClick={() => setModalOpen('variant', true)} />
                            <p className="text-xs text-gray-400 mt-1.5 leading-relaxed">กรณีจองใหม่และระบุเลขถัง ระบบจะ Popup มาแสดงให้เอง</p>
                          </Field>
                          <Field label="ระบุจาก PO">
                            <LookupField label="" value={formData.po_no} placeholder="เลขที่ใบสั่งซื้อ" onClick={() => setModalOpen('po', true)} />
                             </Field>
                             <div></div>
                          <Field label="เลขถัง" >
                            <input type="text" value={formData.variant} onChange={(e) => set({ variant: e.target.value })} className={inputCls} placeholder="เลขถังรถ" />
                          </Field>
                          
                          <Field label="รหัสคลังสินค้า">
                            <input type="text" value={formData.warehouse_code} className={readOnlyCls} placeholder="" />
                          </Field>
                          </div>
                        </div>                       
                       
                        <hr className="border-gray-100" /> 
                        <div>
                         <p className="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-3">
                          การระบุตัวรถ
                          </p>
                          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-5 gap-y-4">
                             {/*  เลือกยี่ห้อ-รุ่น-แบบ-สี-ขนาด-สถานะ (มีปุ่มพิเศษ) */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-sm font-medium text-gray-700">ประเภทสินค้า</label>
                <button
                  type="button"
                 onClick={openCustomerDetailPopup} //ยังไม่ทำ popup ตัวนี้
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-orange-200 bg-orange-50 text-orange-600 text-[11px] font-semibold hover:bg-orange-100 transition-colors"
                >
                  <TbCar className="w-3 h-3" />
                  เลือกยี่ห้อ-รุ่น-แบบ-สี-ขนาด-สถานะ
                </button>
              </div>
               <LookupField label="" value={PRODUCT_TYPE_OPTIONS.find((p) => p.code === formData.product_type)?.name ?? ''}
                              placeholder="เลือกประเภท" onClick={() => setModalOpen('productType', true)} />
            </div>           
                          <Field label="ยี่ห้อ">
                            <LookupField label="" value={VEHICLE_BRAND_OPTIONS.find((p) => p.code === formData.vehicle_brand)?.name ?? ''} placeholder="เลือกยี่ห้อ" onClick={() => setModalOpen('vehicleBrand', true)} />
                          </Field>
                          <Field label="รุ่น">
                            <LookupField label="" value={VEHICLE_MODEL_OPTIONS.find((p) => p.code === formData.vehicle_model)?.name ?? ''} placeholder="เลือกรุ่น" onClick={() => setModalOpen('vehicleModel', true)} />
                          </Field>
                          <Field label="แบบ">
                            <LookupField label="" value={VEHICLE_STYLE_OPTIONS.find((p) => p.code === formData.vehicle_style)?.name ?? ''} placeholder="เลือกแบบ" onClick={() => setModalOpen('vehicleStyle', true)} />
                          </Field>
                          <Field label="สี">
                            <LookupField label="" value={formData.color} placeholder="เลือกสี" onClick={() => setModalOpen('color', true)} />
                          </Field>
                          <Field label="ขนาด (cc)">
                            <LookupField label="" value={VEHICLE_SIZE_OPTIONS.find((p) => p.code === formData.size)?.name ?? ''} placeholder="เลือกขนาด" onClick={() => setModalOpen('size', true)} />
                          </Field>
                          <Field label="สถานะ">
                            <LookupField label="" value={VEHICLE_STATUS_OPTIONS.find((s) => s.code === formData.vehicle_status)?.name ?? ''} placeholder="เลือกสถานะ" onClick={() => setModalOpen('vehicleStatus', true)} />
                          </Field>
                          </div>
                        </div>

                        <hr className="border-gray-100" /> 
                        <div>
                         <p className="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-3">
                          ราคามาตรฐาน
                          </p>
                           <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-5 gap-y-4">
                          <Field label="ราคารถมาตรฐาน">
                            <input type="number" value={formData.vehicle_price} min={0} onChange={(e) => set({ vehicle_price: Number(e.target.value) })} className={inputCls} />
                          </Field>
                          <Field label="ราคาอุปกรณ์">
                            <input type="number" value={accessoryTotal} readOnly className={readOnlyCls} />
                          </Field>
                          <Field label="ส่วนลดเงินสด">
                            <input type="number" value={accessoryTotal} readOnly className={readOnlyCls} />    
                            </Field>
                          <Field label="ราคาขาย+อุปกรณ์รวมภาษี">
                            <input type="number" value={formData.total_price} onChange={(e) => set({ total_price: Number(e.target.value) })} className={inputCls} />
                          </Field>
                          <Field label="เงินจองรวมภาษี">
                            <input type="number" value={formData.total_price_vat} onChange={(e) => set({ total_price_vat: Number(e.target.value) })} className={inputCls} />
                          </Field>
                          <Field label="ยอดคงเหลือ">
                            <input type="number" value={grandTotal} readOnly className={readOnlyCls} />
                          </Field>
                          </div>
                        </div>
                          

                         <div>
                         <p className="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-3">
                          วันที่นัดรับรถและยอดค้างชำระ
                          </p>
                          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-5 gap-y-4">
                          <Field label="วันนัดรับรถ">
                            <input type="date" value={formData.booking_date} onChange={(e) => set({ booking_date: e.target.value })} className={inputCls} />
                          </Field>
                         <Field label="วันรับรถจริง">
                        <input type="text" value={formData.booking_date_succeed} disabled className={readOnlyCls} placeholder=" " />
                          </Field>
                          <div></div>
                          <Field label="ชำระเงินจองแล้ว">
                            <input type="number" value={grandTotal * 0.1} readOnly className={readOnlyCls} />
                          </Field>
                          <Field label="ยอดค้างชำระ">
                            <input type="number" value={grandTotal - grandTotal * 0.1} readOnly className={readOnlyCls} />
                          </Field>
                          </div>
                        </div>
                         <hr className="border-gray-100" /> 
                        <div>
                         <p className="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-3">
                          ข้อมูลเพิ่มเติม
                          </p>
                          <Field label="หมายเหตุ">
                            <textarea value={formData.remark} onChange={(e) => set({ remark: e.target.value })} className={`${inputCls} resize-none`} rows={2} />
                          </Field>
                        </div>
                      </div>
                    </CollapsibleSection>
                  </div>
                )}
              </div>
            </div>
          </div>
        );
      default:
        return (
          <div className="space-y-6 animate-in fade-in duration-500">

            {/* ── Header & Quick Actions ── */}
            <section className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 overflow-hidden relative">
              <div className="absolute top-0 right-0 w-64 h-64 bg-accent-50 rounded-full blur-3xl opacity-50 -translate-y-1/2 translate-x-1/2" />
              <div className="relative z-10">
                <div className="flex items-center gap-3 mb-6">
                  <div className="p-3 bg-accent-50 rounded-xl border border-accent-100 text-accent-600 shadow-sm">
                    <TbReceipt size={28} />
                  </div>
                  <div>
                    <h2 className="text-2xl font-semibold text-gray-800 tracking-tight">การจัดการบันทึกการจอง</h2>
                    <p className="mt-1 text-sm font-medium text-gray-500">
                      ศูนย์กลางการบันทึกใบจอง, เพิ่มรายการอุปกรณ์ และตรวจสอบสถานะการจองปัจจุบัน
                    </p>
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
                      <p className="font-semibold text-gray-800 text-[15px] group-hover:text-accent-700 transition-colors">บันทึกการจองใหม่</p>
                    </div>
                    <p className="text-xs font-medium text-gray-500 leading-relaxed group-hover:text-gray-600">
                      สร้างใบจองใหม่ ระบุข้อมูลลูกค้า รายละเอียดอุปกรณ์และของแถม รายละเอียดรถ
                    </p>
                  </button>
                </div>
              </div>
            </section>

            {/* ── Summary Cards ── */}
            <section className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="bg-white rounded-2xl shadow-sm border border-blue-100 p-5 flex flex-col justify-center items-center text-center relative overflow-hidden">
                <div className="absolute top-0 right-0 w-24 h-24 bg-blue-50 rounded-full blur-2xl opacity-60 -translate-y-1/2 translate-x-1/2" />
                <p className="text-[11px] font-medium text-gray-400 uppercase tracking-widest relative z-10">Total Bookings</p>
                <p className="text-3xl font-medium text-blue-600 mt-2 relative z-10">{filteredItems.length} <span className="text-base font-medium text-blue-300 italic ml-1">รายการ</span></p>
              </div>
              <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 flex flex-col justify-center items-center text-center">
                <p className="text-[11px] font-medium text-gray-400 uppercase tracking-widest">มูลค่ารวม</p>
                <p className="text-3xl font-medium text-gray-800 mt-2">
                  ฿{filteredItems.reduce((s, i) => s + (i.grand_total ?? 0), 0).toLocaleString()}
                </p>
              </div>
              <div className="bg-white rounded-2xl shadow-sm border border-green-100 p-5 flex flex-col justify-center items-center text-center">
                <p className="text-[11px] font-medium text-gray-400 uppercase tracking-widest">COMPLETED / เสร็จสิ้น</p>
                <p className="text-3xl font-medium text-green-600 mt-2">
                  {filteredItems.filter(i => i.status === 'completed').length} <span className="text-base font-medium text-green-300 italic ml-1">รายการ</span>
                </p>
              </div>
              <div className="bg-white rounded-2xl shadow-sm border border-accent-100 p-5 flex flex-col justify-center items-center text-center">
                <p className="text-[11px] font-medium text-gray-400 uppercase tracking-widest">PROCESSING / รอดำเนินการ</p>
                <p className="text-3xl font-medium text-accent-600 mt-2">
                  {filteredItems.filter(i => i.status === 'pending').length} <span className="text-base font-medium text-accent-300 italic ml-1">รายการ</span>
                </p>
              </div>
            </section>

            {/* ── Data Table ── */}
            <DashboardMainTable
              title="รายการใบจอง (Booking Documents)"
              icon={TbReceipt}
              headerActions={
                <>

                  <div className="w-[1px] h-8 bg-gray-800 mx-1" />
                  <SearchBar value={searchTerm} onChange={setSearchTerm} placeholder="ค้นหาเลขที่จอง, ชื่อลูกค้า..." />
                </>
              }
              data={paginatedItems}
              onRowClick={(item) => openEdit(item.id)}
              columns={[
                {
                  header: 'เลขที่จอง',
                  key: 'booking_code',
                  width: '12%',
                  render: (item) => (
                    <span className="text-sm font-bold text-orange-600 tracking-tight uppercase whitespace-nowrap">
                      {item.booking_code}
                    </span>
                  ),
                },
                {
                  header: 'วันที่จอง',
                  key: 'booking_date',
                  width: '10%',
                  render: (item) => (
                    <span className="text-sm font-semibold text-gray-950 tabular-nums whitespace-nowrap">
                      {formatDate(item.booking_date)}
                    </span>
                  ),
                },
                {
                  header: 'ชื่อผู้จอง',
                  width: '15%',
                  render: (item) => (
                    <span className="text-sm font-semibold text-gray-950">
                      {item.prefix}{item.first_name} {item.last_name}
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
                      ฿{item.grand_total.toLocaleString()}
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
                  width: '20%',
                  render: (item) => <StatusBadge status={item.status} />,
                },
                {
                  header: 'เครื่องมือ',
                  align: 'right',
                  width: '7%',
                  render: (item) => item.status === 'pending' ? (
                    <div className="flex justify-end gap-2">
                      <button
                        onClick={(e) => { e.stopPropagation(); openEdit(item.id); }}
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
    }
  };

  // ─── Root Render ───────────────────────────────────────────────────────────
  return (
    <div className="relative min-h-0">
      {renderContent()}

      {/* Lookup Modals (remain as portals — correct pattern) */}
      <LookupModal open={modals.branch} title="เลือกสาขา"
        columns={[{ key: 'branch_code', label: 'รหัสสาขา' }, { key: 'branch_name', label: 'ชื่อสาขา' }]}
        data={activeBranches.map((b: any) => ({ id: b.branch_id, branch_code: b.branch_code ?? `BR-${b.branch_id}`, branch_name: b.branch_name }))}
        onClose={() => setModalOpen('branch', false)}
        onSelect={(row) => { set({ branch_id: Number(row.id ?? 0) }); setModalOpen('branch', false); }}
      />
      <LookupModal open={modals.customer} title="เลือกลูกค้า"
        columns={[{ key: 'customer_id', label: 'รหัสลูกค้า' }, { key: 'full_name', label: 'ชื่อ-นามสกุล' }, { key: 'phone', label: 'โทรศัพท์' }]}
        data={customerLookupData} onClose={() => setModalOpen('customer', false)}
        onSelect={(row) => { set({ customer_id: String(row.customer_id ?? '') }); setModalOpen('customer', false); }}
      />
      <LookupModal open={modals.quotation} title="เลือกใบเสนอราคา"
        columns={[{ key: 'quotation_no', label: 'เลขที่ใบเสนอราคา' }]}
        data={quotationLookupData} onClose={() => setModalOpen('quotation', false)}
        onSelect={(row) => { set({ quotation_no: String(row.quotation_no ?? '') }); setModalOpen('quotation', false); }}
      />
      <LookupModal open={modals.creditApproval} title="เลือกใบอนุมัติสินเชื่อ"
        columns={[{ key: 'credit_approval_no', label: 'เลขที่ใบอนุมัติสินเชื่อ' }]}
        data={creditApprovalLookupData} onClose={() => setModalOpen('creditApproval', false)}
        onSelect={(row) => { set({ credit_approval_no: String(row.credit_approval_no ?? '') }); setModalOpen('creditApproval', false); }}
      />
      <LookupModal open={modals.prefix} title="เลือกคำนำหน้า"
        columns={[{ key: 'code', label: 'คำนำหน้า' }, { key: 'name', label: 'รายละเอียด' }]}
        data={PREFIX_OPTIONS} onClose={() => setModalOpen('prefix', false)}
        onSelect={(row) => { set({ prefix: String(row.code ?? '') }); setModalOpen('prefix', false); }}
      />
      <LookupModal open={modals.booker} title="เลือกผู้รับจอง"
        columns={[{ key: 'booker_code', label: 'รหัสผู้รับจอง' }]}
        data={bookerLookupData} onClose={() => setModalOpen('booker', false)}
        onSelect={(row) => { set({ booker_code: String(row.booker_code ?? '') }); setModalOpen('booker', false); }}
      />
      <LookupModal open={modals.salesperson} title="เลือกพนักงานขาย"
        columns={[{ key: 'salesperson_code', label: 'รหัสพนักงานขาย' }]}
        data={salespersonLookupData} onClose={() => setModalOpen('salesperson', false)}
        onSelect={(row) => { set({ salesperson_code: String(row.salesperson_code ?? '') }); setModalOpen('salesperson', false); }}
      />
      <LookupModal open={modals.warehouse} title="เลือกคลังสินค้า"
        columns={[{ key: 'code', label: 'รหัสคลังสินค้า' }, { key: 'name', label: 'ชื่อคลังสินค้า' }]}
        data={WAREHOUSE_OPTIONS} onClose={() => setModalOpen('warehouse', false)}
        onSelect={(row) => { set({ warehouse_code: String(row.code ?? '') }); setModalOpen('warehouse', false); }}
      />
      <LookupModal open={modals.productType} title="เลือกประเภทสินค้า"
        columns={[{ key: 'code', label: 'รหัส' }, { key: 'name', label: 'ชื่อ' }]}
        data={PRODUCT_TYPE_OPTIONS} onClose={() => setModalOpen('productType', false)}
        onSelect={(row) => { set({ product_type: String(row.code) }); setModalOpen('productType', false); }}
      />
      <LookupModal open={modals.vehicleBrand} title="เลือกยี่ห้อรถ"
        columns={[{ key: 'code', label: 'รหัส' }, { key: 'name', label: 'ชื่อ' }]}
        data={VEHICLE_BRAND_OPTIONS} onClose={() => setModalOpen('vehicleBrand', false)}
        onSelect={(row) => { set({ vehicle_brand: String(row.code) }); setModalOpen('vehicleBrand', false); }}
      />
      <LookupModal open={modals.vehicleModel} title="เลือกรุ่นรถ"
        columns={[{ key: 'code', label: 'รหัส' }, { key: 'name', label: 'ชื่อ' }]}
        data={VEHICLE_MODEL_OPTIONS} onClose={() => setModalOpen('vehicleModel', false)}
        onSelect={(row) => { set({ vehicle_model: String(row.code) }); setModalOpen('vehicleModel', false); }}
      />
      <LookupModal open={modals.vehicleStyle} title="เลือกแบบรถ"
        columns={[{ key: 'code', label: 'รหัส' }, { key: 'name', label: 'ชื่อ' }]}
        data={VEHICLE_STYLE_OPTIONS} onClose={() => setModalOpen('vehicleStyle', false)}
        onSelect={(row) => { set({ vehicle_style: String(row.code) }); setModalOpen('vehicleStyle', false); }}
      />

      <LookupModal open={modals.color} title="เลือกสี"
        columns={[{ key: 'color_id', label: 'รหัส' }, { key: 'color_name', label: 'ชื่อสี' }]}
        data={colorLookupData} onClose={() => setModalOpen('color', false)}
        onSelect={(row) => { set({ color: String(row.color_name ?? '') }); setModalOpen('color', false); }}
      />
      <LookupModal open={modals.size} title="เลือกขนาด (cc)"
        columns={[{ key: 'code', label: 'รหัส' }, { key: 'name', label: 'ขนาด (cc)' }]}
        data={VEHICLE_SIZE_OPTIONS}
        onClose={() => setModalOpen('size', false)}
        onSelect={(row) => { set({ size: String(row.code ?? '') }); setModalOpen('size', false); }}
      />
      <LookupModal open={modals.vehicleStatus} title="เลือกสถานะรถ"
        columns={[{ key: 'code', label: 'รหัส' }, { key: 'name', label: 'ชื่อ' }]}
        data={VEHICLE_STATUS_OPTIONS} onClose={() => setModalOpen('vehicleStatus', false)}
        onSelect={(row) => { set({ vehicle_status: String(row.code) }); setModalOpen('vehicleStatus', false); }}
      />

      {customerDetailOpen && (
        <div className="fixed inset-0 z-[120] bg-black/40 backdrop-blur-[1px] flex items-center justify-center p-4">
          <div className="w-full max-w-3xl bg-white rounded-2xl border border-gray-100 shadow-2xl overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold text-gray-800">รายละเอียดผู้จอง</h3>
                <p className="text-xs text-gray-400 mt-0.5">ข้อมูลรายละเอียดชื่อและที่อยู่สำหรับการแสดงผลตัวอย่าง</p>
              </div>
              <button
                type="button"
                onClick={() => setCustomerDetailOpen(false)}
                className="w-9 h-9 rounded-lg border border-gray-200 hover:bg-gray-50 text-gray-500 flex items-center justify-center transition-colors"
              >
                <FaTimes />
              </button>
            </div>
            <div className="p-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">

              {/* ── ชื่อ-นามสกุล: ดึงจาก formData อัตโนมัติ ── */}
              <Field label="คำนำหน้า">
                <div className={readOnlyCls}>
                  {formData.prefix || <span className={readOnlyCls}>นางสาว</span>}
                </div>
              </Field>
              <Field label="ชื่อ">
                <div className={readOnlyCls}>
                  {formData.first_name || <span className={readOnlyCls}>เนตรนภา</span>}
                </div>
              </Field>
              <Field label="นามสกุล">
                <div className={readOnlyCls}>
                  {formData.last_name || <span className={readOnlyCls}>ณ สกลนคร</span>}
                </div>
              </Field>
              <div className="sm:col-span-2 lg:col-span-3">
                <Field label="ที่อยู่">
                  <div className={readOnlyCls}>123/4 หมู่ 5 ซอยลาดพร้าว 87</div>
                </Field>
              </div>
              <Field label="ถนน">
                <div className={readOnlyCls}>ลาดพร้าว</div>
              </Field>
              <Field label="ตำบล">
                <div className={readOnlyCls}>คลองเจ้าคุณสิงห์</div>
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
              <Field label="โทรศัพท์">
                <div className={readOnlyCls}>081-234-5678</div>
              </Field>
            </div>
            <div className="px-6 py-4 border-t border-gray-100 bg-gray-50 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  set({ first_name: customerDetail.firstName, last_name: customerDetail.lastName });
                  setCustomerDetailOpen(false);
                }}
                className="px-5 py-2 rounded-lg bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-700 transition-colors"
              >
                รูปภาพ
              </button>
              <button
                type="button"
                onClick={() => setCustomerDetailOpen(false)}
                className="px-5 py-2 rounded-lg border border-gray-300 bg-white text-gray-700 text-sm font-semibold hover:bg-gray-100 transition-colors"
              >
                ปิด
              </button>

            </div>
          </div>
        </div>
      )}

      <ActionSpeedDial
        actions={['tax_invoice','print_booking']}
        onAction={(action: string) => {
          if (action === 'tax_invoice') {
            Swal.fire({ title: 'กำลังพิมพ์เอกสาร...', text: 'ระบบกำลังเตรียมไฟล์เพื่อดาวน์โหลด', icon: 'info' });
          } else (action === 'print_booking') 
             Swal.fire({ title: 'กำลังพิมพ์เอกสาร...', text: 'ระบบกำลังเตรียมไฟล์เพื่อดาวน์โหลด', icon: 'info' });
          
          }
        }
     
      />
      <ScrollToTop />
    </div>
  );
};

export default SalesBookingPage;