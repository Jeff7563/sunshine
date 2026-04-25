import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  FaPlus,
  FaTrash, FaPencil,
  FaCircleCheck, FaChevronDown,
} from 'react-icons/fa6';
import { FaSearch, FaTimes } from 'react-icons/fa';
import { TbReceipt, TbUser, TbTool, TbCar, TbFileText, TbTools,  TbGift } from 'react-icons/tb';
import { MdOutlineBookmarkAdd } from 'react-icons/md';
import Swal from 'sweetalert2';
import { useSalesBooking } from '../hooks/useSalesBooking';
import { useSetupBranch } from '../../../parameters/setup-branch/hooks/useSetupBranch';
import { InquiryButton, SearchBar } from '../../../stock/components';
import { Pagination, LookupModal, LookupField } from '../../../stock/components';
import { formatDate } from '../../../stock/utils/formatDate';
import { usePagination } from '../../../stock/hooks/usePagination';
import type { SalesBookingFormData, SalesAccessoryItem } from '../types';

// ─── Options ──────────────────────────────────────────────────────────────────

const PRODUCT_TYPE_OPTIONS = [
  { code: 'รถจักรยานยนต์', name: 'รถจักรยานยนต์' },
  { code: 'รถยนต์', name: 'รถยนต์' },
  { code: 'รถไฟฟ้า', name: 'รถไฟฟ้า' },
  { code: 'สกูตเตอร์', name: 'สกูตเตอร์' },
];

const VEHICLE_STATUS_OPTIONS = [
  { code: 'พร้อมจำหน่าย', name: 'พร้อมจำหน่าย' },
  { code: 'รอนำเข้า', name: 'รอนำเข้า' },
  { code: 'จองแล้ว', name: 'จองแล้ว' },
  { code: 'ส่งมอบแล้ว', name: 'ส่งมอบแล้ว' },
];

const PREFIX_OPTIONS = [
  { code: 'นาย', name: 'นาย' },
  { code: 'นาง', name: 'นาง' },
  { code: 'นางสาว', name: 'นางสาว' },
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
  brand: '',
  model: '',
  variant: '',
  color: '',
  size: '',
  vehicle_status: '',
  vehicle_price: 0,
  vehicle_discount: 0,
  remark: '',
  accessories: [],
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

// ─── Modal Wrapper ─────────────────────────────────────────────────────────────

interface ModalProps {
  title: string;
  open: boolean;
  onClose: () => void;
  children: React.ReactNode;
  maxWidth?: string;
}

const Modal = ({ title, open, onClose, children, maxWidth = 'max-w-2xl' }: ModalProps) => {

  useEffect(() => {
    if (!open) return undefined;

    const html = document.documentElement;
    const body = document.body;

    const prevHtmlOverflow = html.style.overflow;
    const prevBodyOverflow = body.style.overflow;
    const prevBodyOverscroll = body.style.overscrollBehavior;

    html.style.overflow = 'hidden';
    body.style.overflow = 'hidden';
    body.style.overscrollBehavior = 'none';

    return () => {
      html.style.overflow = prevHtmlOverflow;
      body.style.overflow = prevBodyOverflow;
      body.style.overscrollBehavior = prevBodyOverscroll;
    };
  }, [open]);

  if (!open) return null;
  return createPortal(
    <div className="fixed inset-0 z-[10000] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <section
        onWheel={(e) => e.stopPropagation()}
        className={`relative w-full ${maxWidth} rounded-2xl bg-white border border-gray-100 shadow-2xl overflow-hidden max-h-[90vh] flex flex-col`}
      >
        <header className="px-5 py-4 border-b border-gray-100 flex items-center justify-between shrink-0 bg-gray-50">
          <h3 className="text-lg font-black text-gray-800 flex items-center gap-2">
            <TbReceipt className="text-accent-500 w-5 h-5" /> {title}
          </h3>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg hover:bg-white border border-transparent hover:border-gray-200 shadow-sm transition-all flex items-center justify-center text-gray-500 bg-gray-100"
          >
            <FaTimes />
          </button>
        </header>
        <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain">
          {children}
        </div>
      </section>
    </div>,
    document.body
  );
};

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
    pending:   { cls: 'bg-accent-100 text-accent-600 border-accent-200',     label: 'รอดำเนินการ' },
    completed: { cls: 'bg-green-100 text-green-600 border-green-200',        label: 'เสร็จสิ้น' },
    cancelled: { cls: 'bg-red-100 text-red-500 border-red-200',              label: 'ยกเลิก' },
  };
  const { cls, label } = map[status] ?? { cls: 'bg-gray-100 text-gray-500 border-gray-200', label: status };
  return (
    <span className={`px-3.5 py-1.5 rounded-full text-sm font-bold shadow-sm border ${cls}`}>
      {label}
    </span>
  );
};

// ─── Main Component ────────────────────────────────────────────────────────────

const SalesBookingPage = () => {
  const { items, addItem, updateItem, deleteItem, completeItem } = useSalesBooking();
  const { items: branches } = useSetupBranch();

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'booker' | 'vehicle' | 'datacar'>('booker');
  const [editingId, setEditingId] = useState<number | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedBookingId, setSelectedBookingId] = useState<number | null>(null);
  const [formData, setFormData] = useState<SalesBookingFormData>({ ...emptyForm });
  const [newAcc, setNewAcc] = useState<Omit<SalesAccessoryItem, 'id'>>({ ...emptyAccessory });
  const [branchModalOpen, setBranchModalOpen] = useState(false);
  const [customerModalOpen, setCustomerModalOpen] = useState(false);
  const [quotationModalOpen, setQuotationModalOpen] = useState(false);
  const [creditApprovalModalOpen, setCreditApprovalModalOpen] = useState(false);
  const [prefixModalOpen, setPrefixModalOpen] = useState(false);
  const [bookerModalOpen, setBookerModalOpen] = useState(false);
  const [salespersonModalOpen, setSalespersonModalOpen] = useState(false);
  const [productTypeModalOpen, setProductTypeModalOpen] = useState(false);
  const [vehicleStatusModalOpen, setVehicleStatusModalOpen] = useState(false);

  const activeBranches = branches.filter((b) => b.is_active);

  const filteredItems = items.filter(
    (item) =>
      item.booking_code.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.first_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.last_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.salesperson_code.toLowerCase().includes(searchTerm.toLowerCase()),
  );

  const { currentPage, pageSize, paginatedItems, totalItems, setCurrentPage, setPageSize } =
    usePagination(filteredItems);

  const set = (patch: Partial<SalesBookingFormData>) => setFormData((p) => ({ ...p, ...patch }));

  const vehicleNet = formData.vehicle_price - formData.vehicle_discount;
  const accessoryTotal = formData.accessories.reduce(
    (sum, a) => sum + (a.unit_price * a.quantity - a.discount), 0,
  );
  const grandTotal = vehicleNet + accessoryTotal;

  const resetForm = () => { setFormData({ ...emptyForm }); setNewAcc({ ...emptyAccessory }); setEditingId(null); };

  const openNew = () => { resetForm(); setActiveTab('booker'); setIsFormOpen(true); };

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
      tax_rate: item.tax_rate, product_type: item.product_type,
      brand: item.brand, model: item.model, variant: item.variant,
      color: item.color, size: item.size, vehicle_status: item.vehicle_status,
      vehicle_price: item.vehicle_price, vehicle_discount: item.vehicle_discount,
      remark: item.remark, accessories: item.accessories,
    });
    setSelectedBookingId(id);
    setActiveTab('booker');
    setIsFormOpen(true);
  };

  const handleSubmit = () => {
    const fireOnTop = (title: string, text: string, icon: 'warning' | 'success') =>
      Swal.fire({
        title,
        text,
        icon,
        didOpen: () => {
          const container = Swal.getContainer();
          if (container) {
            container.style.zIndex = '12000';
          }
        },
      });

    if (!formData.booking_code || !formData.booking_date || !formData.branch_id) {
      fireOnTop('ข้อมูลไม่ครบ', 'กรุณากรอกข้อมูลให้ครบถ้วน', 'warning'); return;
    }
    if (!formData.first_name || !formData.last_name) {
      fireOnTop('ข้อมูลไม่ครบ', 'กรุณากรอกชื่อ-นามสกุลผู้จอง', 'warning'); return;
    }
    if (editingId) {
      updateItem(editingId, formData);
      fireOnTop('สำเร็จ', 'แก้ไขข้อมูลการจองเรียบร้อย', 'success');
    } else {
      addItem(formData);
      fireOnTop('สำเร็จ', 'บันทึกการจองเรียบร้อย', 'success');
    }
    setIsFormOpen(false);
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

  const customerLookupData = Array.from(
    new Map(
      items
        .filter((item) => item.customer_id)
        .map((item) => [
          item.customer_id,
          {
            customer_id: item.customer_id,
            full_name: `${item.prefix}${item.first_name} ${item.last_name}`,
            phone: '-',
          },
        ]),
    ).values(),
  );

  const quotationLookupData = Array.from(
    new Set(items.map((item) => item.quotation_no).filter(Boolean)),
  ).map((quotation_no) => ({ quotation_no }));

  const creditApprovalLookupData = Array.from(
    new Set(items.map((item) => item.credit_approval_no).filter(Boolean)),
  ).map((credit_approval_no) => ({ credit_approval_no }));

  const bookerLookupData = Array.from(
    new Set(items.map((item) => item.booker_code).filter(Boolean)),
  ).map((booker_code) => ({ booker_code }));

  const salespersonLookupData = Array.from(
    new Set(items.map((item) => item.salesperson_code).filter(Boolean)),
  ).map((salesperson_code) => ({ salesperson_code }));

  // ──────────────────────────────────────────────────────────────────────────
  return (
    <div className="space-y-6">

      {/* 🚀 Dashboard Header & Quick Actions */}
      <section className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 overflow-hidden relative">
        <div className="absolute top-0 right-0 w-64 h-64 bg-accent-50 rounded-full blur-3xl opacity-50 -translate-y-1/2 translate-x-1/2" />
        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-3 bg-accent-50 rounded-xl border border-accent-100 text-accent-600 shadow-sm">
              <TbReceipt size={28} />
            </div>
            <div>
              <h2 className="text-2xl font-black text-gray-800">การจัดการบันทึกการจอง</h2>
              <p className="mt-1 text-sm font-medium text-gray-500">
                ศูนย์กลางการบันทึกใบจอง, เพิ่มรายการอุปกรณ์ และตรวจสอบสถานะการจองปัจจุบัน
              </p>
            </div>
          </div>

          <h3 className="text-sm font-bold text-gray-700 mb-4 px-1">รายการบันทึกด่วน</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
            <button
              onClick={openNew}
              className="text-left rounded-xl border border-accent-100 bg-gradient-to-br from-accent-50 to-white px-5 py-5 hover:border-accent-300 hover:shadow-md transition-all active:scale-[0.98] group"
            >
              <div className="flex items-center gap-3 mb-3">
                <div className="p-2.5 bg-accent-100 text-accent-700 rounded-lg group-hover:bg-accent-500 group-hover:text-white transition-colors shadow-inner border border-accent-200 group-hover:border-accent-600">
                  <MdOutlineBookmarkAdd size={18} />
                </div>
                <p className="font-black text-gray-800 text-[15px] group-hover:text-accent-700 transition-colors">
                  บันทึกการจองใหม่
                </p>
              </div>
              <p className="text-xs font-medium text-gray-500 leading-relaxed group-hover:text-gray-600">
                สร้างใบจองใหม่ ระบุข้อมูลลูกค้า รถ และอุปกรณ์เพิ่มเติม
              </p>
            </button>
          </div>
        </div>
      </section>

      {/* 📋 Data Table Section */}
      <section className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 overflow-hidden">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          <div>
            <h3 className="text-lg font-black text-gray-800">รายการใบจอง (Booking Documents)</h3>
            <p className="text-xs font-medium text-gray-500 mt-0.5">ค้นหาและจัดการเอกสารการจองที่บันทึกในระบบ</p>
          </div>
          <div className="flex items-center gap-3">
            <InquiryButton
              title="สอบถามใบจอง"
              columns={[
                { key: 'booking_code', label: 'เลขที่จอง' },
                { key: 'booking_date_display', label: 'วันที่จอง' },
                { key: 'full_name', label: 'ชื่อผู้จอง' },
                { key: 'vehicle_display', label: 'รถ' },
                { key: 'salesperson_code', label: 'พนักงานขาย' },
              ]}
              data={inquiryRows}
              selectedRowId={selectedBookingId}
              selectOnRowClick
              onSelect={(row) => openEdit(row.id as number)}
            />
            <div className="w-[1px] h-8 bg-gray-200 mx-1" />
            <SearchBar value={searchTerm} onChange={setSearchTerm} placeholder="ค้นหาเลขที่จอง, ชื่อลูกค้า..." />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-100">
                {['เลขที่จอง', 'วันที่จอง', 'ชื่อผู้จอง', 'รถ', 'ยอดรวม', 'พนักงานขาย', 'สถานะ', ''].map((h) => (
                  <th key={h} className="px-5 py-3.5 text-left text-xs font-bold text-gray-400 tracking-wide uppercase whitespace-nowrap">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {paginatedItems.map((item) => (
                <tr
                  key={item.id}
                  onClick={() => { setSelectedBookingId(item.id); }}
                  className={`hover:bg-gray-50/60 transition-colors cursor-pointer ${selectedBookingId === item.id ? 'bg-accent-50/60 border-l-2 border-l-accent-400' : ''}`}
                >
                  <td className="px-5 py-3.5 text-sm font-mono font-bold text-gray-700">{item.booking_code}</td>
                  <td className="px-5 py-3.5 text-sm text-gray-500">{formatDate(item.booking_date)}</td>
                  <td className="px-5 py-3.5 text-sm text-gray-700">{item.prefix}{item.first_name} {item.last_name}</td>
                  <td className="px-5 py-3.5 text-sm text-gray-600">
                    {item.brand} {item.model}
                    <span className="text-gray-400 ml-1 text-xs">• {item.color}</span>
                  </td>
                  <td className="px-5 py-3.5 text-sm font-bold text-gray-800 tabular-nums">
                    ฿{item.grand_total.toLocaleString()}
                  </td>
                  <td className="px-5 py-3.5 text-sm text-gray-500 font-mono">{item.salesperson_code}</td>
                  <td className="px-5 py-3.5"><StatusBadge status={item.status} /></td>
                  <td className="px-5 py-3.5">
                    {item.status === 'pending' && (
                      <div className="flex items-center gap-1">
                        <button
                          onClick={(e) => { e.stopPropagation(); openEdit(item.id); }}
                          className="p-1.5 rounded-lg text-gray-400 hover:text-blue-600 hover:bg-blue-50 transition-colors" title="แก้ไข"
                        >
                          <FaPencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={(e) => { e.stopPropagation(); handleComplete(item.id); }}
                          className="p-1.5 rounded-lg text-gray-400 hover:text-emerald-600 hover:bg-emerald-50 transition-colors" title="ปิดการจอง"
                        >
                          <FaCircleCheck className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={(e) => { e.stopPropagation(); handleDelete(item.id); }}
                          className="p-1.5 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 transition-colors" title="ยกเลิก"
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

          {paginatedItems.length === 0 && (
            <div className="py-16 text-center">
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-gray-100 mb-3">
                <TbReceipt className="w-6 h-6 text-gray-400" />
              </div>
              <p className="text-sm text-gray-400">ยังไม่มีรายการจอง</p>
            </div>
          )}
        </div>

        <div className="mt-4">
          <Pagination
            currentPage={currentPage} pageSize={pageSize} totalItems={totalItems}
            onPageChange={setCurrentPage} onPageSizeChange={setPageSize}
          />
        </div>
      </section>

      {/* 📊 Summary Cards */}
      <section className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl shadow-sm border border-blue-100 p-5 flex flex-col justify-center items-center text-center relative overflow-hidden">
          <div className="absolute top-0 right-0 w-24 h-24 bg-blue-50 rounded-full blur-2xl opacity-60 -translate-y-1/2 translate-x-1/2" />
          <p className="text-sm font-bold text-gray-500 relative z-10">ใบจองทั้งหมด</p>
          <p className="text-3xl font-black text-blue-600 mt-2 relative z-10">
            {filteredItems.length} <span className="text-base font-bold text-blue-400">รายการ</span>
          </p>
        </div>
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 flex flex-col justify-center items-center text-center">
          <p className="text-sm font-bold text-gray-500">มูลค่ารวมทั้งหมด</p>
          <p className="text-3xl font-black text-gray-800 mt-2">
            ฿{filteredItems.reduce((s, i) => s + (i.grand_total ?? 0), 0).toLocaleString()}
          </p>
        </div>
        <div className="bg-white rounded-2xl shadow-sm border border-green-100 p-5 flex flex-col justify-center items-center text-center">
          <p className="text-sm font-bold text-gray-500">สถานะ: เสร็จสิ้น</p>
          <p className="text-3xl font-black text-green-600 mt-2">
            {filteredItems.filter((i) => i.status === 'completed').length}{' '}
            <span className="text-base font-bold text-green-400">รายการ</span>
          </p>
        </div>
        <div className="bg-white rounded-2xl shadow-sm border border-accent-100 p-5 flex flex-col justify-center items-center text-center">
          <p className="text-sm font-bold text-gray-500">สถานะ: รอดำเนินการ</p>
          <p className="text-3xl font-black text-accent-600 mt-2">
            {filteredItems.filter((i) => i.status === 'pending').length}{' '}
            <span className="text-base font-bold text-accent-400">รายการ</span>
          </p>
        </div>
      </section>

      {/* 🪄 Popup Modal Form */}
      <Modal
        title="บันทึกการจอง"
        open={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        maxWidth="max-w-[72rem]"
      >
        <div className="flex flex-col h-full min-h-0 bg-gray-50/30">
          {/* Modal Navigation Tabs */}
          <div className="flex border-b border-gray-200 bg-white px-2 pt-2">
            <button
              onClick={() => setActiveTab('booker')}
              className={`flex items-center gap-2 px-8 py-3 text-sm font-bold transition-all border-b-2 rounded-t-lg ${activeTab === 'booker' ? 'border-accent-500 bg-accent-50/80 text-accent-700' : 'border-transparent text-gray-500 hover:text-gray-700 hover:bg-gray-50'}`}
            >
              <TbUser className="w-5 h-5 opacity-80" /> รายละเอียดผู้จอง
            </button>
            <button
              onClick={() => setActiveTab('vehicle')}
              className={`flex items-center gap-2 px-8 py-3 text-sm font-bold transition-all border-b-2 rounded-t-lg ${activeTab === 'vehicle' ? 'border-accent-500 bg-accent-50/80 text-accent-700' : 'border-transparent text-gray-500 hover:text-gray-700 hover:bg-gray-50'}`}
            >
              <TbGift className="w-5 h-5 opacity-80" /> รายละเอียดอุปกรณ์ & ของแถม
              {formData.accessories.length > 0 && (
                <span className="bg-accent-500 font-black text-white text-[10px] rounded px-1.5 py-0.5 shadow-sm">
                  {formData.accessories.length}
                </span>
              )}
            </button>

            <button
              onClick={() => setActiveTab('datacar')}
              className={`flex items-center gap-2 px-8 py-3 text-sm font-bold transition-all border-b-2 rounded-t-lg ${activeTab === 'datacar' ? 'border-accent-500 bg-accent-50/80 text-accent-700' : 'border-transparent text-gray-500 hover:text-gray-700 hover:bg-gray-50'}`}
            >
              <TbFileText className="w-5 h-5 opacity-80" /> รายละเอียดตัวรถ
              {formData.remark && (
                <span className="bg-yellow-400 font-black text-white text-[10px] rounded px-1.5 py-0.5 shadow-sm">มีหมายเหตุ</span>
              )}
            </button>

            <div className="flex-1" />
            <div className="pr-4 py-3 flex items-center">
              <span className="px-3 py-1 bg-amber-50 border border-amber-200 rounded-md text-[11px] font-black text-amber-600 uppercase shadow-sm">
                {editingId ? `Edit / ${formData.booking_code}` : 'New Record'}
              </span>
            </div>
          </div>

          {/* Modal Content */}
          <div className="flex-1 min-h-0 overflow-y-auto p-5 space-y-4">

            {/* ── Tab 1: ผู้จอง ── */}
            {activeTab === 'booker' && (
              <CollapsibleSection
                title="รายละเอียดผู้จอง"
                subtitle="ข้อมูลสาขา วันที่จอง และผู้ติดต่อ"
                icon={<TbUser className="w-4 h-4" />}
                defaultOpen
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-5 gap-y-4">
                  <Field label="จองโดยสาขา *">
                    <LookupField
                      label=""
                      value={activeBranches.find((b) => b.id === formData.branch_id)?.branch_name ?? ''}
                      placeholder="เลือกสาขา"
                      onClick={() => setBranchModalOpen(true)}
                    />
                  </Field>
                  <Field label="เลขที่ใบจอง *">
                    <input type="text" value={formData.booking_code} onChange={(e) => set({ booking_code: e.target.value })} className={inputCls} placeholder="BK-2024-001" />
                  </Field>
                  <Field label="วันที่รับจอง *">
                    <input type="date" value={formData.booking_date} onChange={(e) => set({ booking_date: e.target.value })} className={inputCls} />
                  </Field>
                  <Field label="รหัสลูกค้า">
                    <LookupField label="" value={formData.customer_id} placeholder="เลือกลูกค้า" onClick={() => setCustomerModalOpen(true)} />
                  </Field>
                  <Field label="เลขที่ใบเสนอราคา">
                    <LookupField label="" value={formData.quotation_no} placeholder="เลือกใบเสนอราคา" onClick={() => setQuotationModalOpen(true)} />
                  </Field>
                  <Field label="เลขที่ใบอนุมัติสินเชื่อ">
                    <LookupField label="" value={formData.credit_approval_no} placeholder="เลือกใบอนุมัติสินเชื่อ" onClick={() => setCreditApprovalModalOpen(true)} />
                  </Field>
                  <Field label="คำนำหน้า *">
                    <LookupField label="" value={formData.prefix} placeholder="เลือกคำนำหน้า" onClick={() => setPrefixModalOpen(true)} />
                  </Field>
                  <Field label="ชื่อจริง *">
                    <input type="text" value={formData.first_name} onChange={(e) => set({ first_name: e.target.value })} className={inputCls} placeholder="ชื่อจริง" />
                  </Field>
                  <Field label="นามสกุล *">
                    <input type="text" value={formData.last_name} onChange={(e) => set({ last_name: e.target.value })} className={inputCls} placeholder="นามสกุล" />
                  </Field>
                  <Field label="รหัสผู้รับจอง">
                    <LookupField label="" value={formData.booker_code} placeholder="เลือกผู้รับจอง" onClick={() => setBookerModalOpen(true)} />
                  </Field>
                  <Field label="รหัสพนักงานขาย">
                    <LookupField label="" value={formData.salesperson_code} placeholder="เลือกพนักงานขาย" onClick={() => setSalespersonModalOpen(true)} />
                  </Field>
                  <Field label="อัตราภาษี (%)">
                    <input type="number" value={formData.tax_rate} onChange={(e) => set({ tax_rate: Number(e.target.value) })} className={inputCls} min={0} max={100} step={0.5} />
                  </Field>
                </div>
              </CollapsibleSection>
            )}

            {/* ── Tab 2: อุปกรณ์ & ของแถม ── */}
            {activeTab === 'vehicle' && (
              <>
              
                {/* อุปกรณ์และของแถม */}
                <CollapsibleSection
                  title="รายละเอียดอุปกรณ์และของแถม"
                  subtitle="เพิ่มอุปกรณ์ภายในและภายนอก"
                  icon={<TbGift className="w-4 h-4" />}
                  badge={formData.accessories.length > 0 ? `${formData.accessories.length} รายการ` : undefined}
                  defaultOpen
                >
                  <div className="bg-gray-50 rounded-xl p-4 mb-4">
                    <p className="text-xs font-bold text-gray-500 uppercase tracking-wide mb-3">เพิ่มรายการใหม่</p>
                    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                      <Field label="รหัสอุปกรณ์">
                        <input type="text" value={newAcc.code} onChange={(e) => setNewAcc({ ...newAcc, code: e.target.value })} className={inputCls} placeholder="ACC-001" />
                      </Field>
                      <div className="sm:col-span-2">
                        <Field label="ชื่ออุปกรณ์">
                          <input type="text" value={newAcc.name} onChange={(e) => setNewAcc({ ...newAcc, name: e.target.value })} className={inputCls} placeholder="ชื่ออุปกรณ์" />
                        </Field>
                      </div>
                      <Field label="สถานะของแถม">
                        <select value={newAcc.is_gift} onChange={(e) => setNewAcc({ ...newAcc, is_gift: e.target.value as 'Y' | 'N' })} className={inputCls}>
                          <option value="N">N</option>
                          <option value="Y">Y</option>
                          <option value="A">A</option>
                        </select>
                      </Field>
                      <Field label="จำนวน">
                        <input type="number" value={newAcc.quantity} min={1} onChange={(e) => setNewAcc({ ...newAcc, quantity: Number(e.target.value) })} className={inputCls} />
                      </Field>
                      <Field label="ราคา/หน่วย">
                        <input type="number" value={newAcc.unit_price} min={0} onChange={(e) => setNewAcc({ ...newAcc, unit_price: Number(e.target.value) })} className={inputCls} />
                      </Field>
                    </div>
                    <div className="flex gap-2 mt-3">
                      <button onClick={() => addAccessory('internal')}
                        className="inline-flex items-center gap-1.5 px-4 py-2 bg-gray-900 text-white text-xs font-bold rounded-lg hover:bg-gray-700 transition-colors">
                        <FaPlus className="w-3 h-3" /> เพิ่มรายการภายใน
                      </button>
                      <button onClick={() => addAccessory('external')}
                        className="inline-flex items-center gap-1.5 px-4 py-2 bg-white text-gray-700 text-xs font-bold rounded-lg border border-gray-300 hover:bg-gray-50 transition-colors">
                        <FaPlus className="w-3 h-3" /> เพิ่มรายการภายนอก
                      </button>
                    </div>
                  </div>

                  {formData.accessories.length === 0 ? (
                    <div className="text-center py-8 text-gray-400">
                      <TbTool className="w-8 h-8 mx-auto mb-2 text-gray-300" />
                      <p className="text-xs">ยังไม่มีรายการอุปกรณ์</p>
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm">
                        <thead>
                          <tr className="border-b border-gray-100">
                            {['รหัส', 'ชื่ออุปกรณ์', 'ที่มา', 'ของแถม', 'จำนวน', 'ราคา/หน่วย', 'ส่วนลด', 'ยอดรวม', ''].map((h) => (
                              <th key={h} className="px-3 py-2 text-left text-xs font-bold text-gray-400 tracking-wide uppercase whitespace-nowrap">{h}</th>
                            ))}
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50">
                          {formData.accessories.map((acc) => {
                            const total = acc.unit_price * acc.quantity - acc.discount;
                            return (
                              <tr key={acc.id} className="hover:bg-gray-50/50 group">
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
                                  <button onClick={() => removeAccessory(acc.id)}
                                    className="opacity-0 group-hover:opacity-100 p-1.5 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 transition-all">
                                    <FaTrash className="w-3 h-3" />
                                  </button>
                                </td>
                              </tr>
                            );
                            
                            })}
                          
                        </tbody>
                        <tfoot>
                          <tr className="border-t border-gray-200">
                            <td colSpan={7} className="px-3 py-2.5 text-xs font-bold text-gray-500 text-right uppercase tracking-wide">รวมอุปกรณ์</td>
                            <td className="px-3 py-2.5 text-sm font-black text-gray-800 tabular-nums text-right">฿{accessoryTotal.toLocaleString()}</td>
                            <td />
                          </tr>
                        </tfoot>
                      </table>
                    </div>
                  )}
                </CollapsibleSection>
              </>
            )}

              {/* ── Tab 3: ตัวรถ ── */}
            {activeTab === 'datacar' && (
              <>
                {/* รายละเอียดรถ */}
                <CollapsibleSection
                  title="รายละเอียดรถ"
                  subtitle="ประเภท ยี่ห้อ รุ่น สี ราคา"
                  icon={<TbCar className="w-4 h-4" />}
                  defaultOpen
                >
                  <div className="space-y-5">
                    {/* เลขถัง */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-5 gap-y-4">
                      <Field label="เลือกเลขตัวถัง">
                        <button
                          onClick={() => set({ variant: '' })}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2.5 bg-gray-900 text-white text-sm font-bold rounded-xl hover:bg-gray-700 transition-colors"
                        >
                          <FaSearch className="w-3 h-3" /> ระบุเลขตัวถัง
                        </button>
                        <p className="text-xs text-gray-400 mt-1.5 leading-relaxed">กรณีจองใหม่และระบุเลขถัง ระบบจะ Popup มาแสดงให้เอง</p>
                      </Field>
                      <Field label="เลขถัง">
                        <input type="text" value={formData.variant} onChange={(e) => set({ variant: e.target.value })} className={inputCls} placeholder="เลขถังรถ" />
                      </Field>
                      <Field label="รหัสคลังสินค้า">
                        <LookupField label="" value={(formData as any).warehouse_code ?? ''} placeholder="เลือกคลังสินค้า" onClick={() => set({ variant: '' } as any)} />
                      </Field>
                    </div>

                    <div className="border-t border-dashed border-gray-200 pt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-5 gap-y-4">
                      <Field label="ประเภทสินค้า">
                        <LookupField label="" value={PRODUCT_TYPE_OPTIONS.find((p) => p.code === formData.product_type)?.name ?? ''} placeholder="เลือกประเภท" onClick={() => setProductTypeModalOpen(true)} />
                      </Field>
                      <Field label="ยี่ห้อ">
                        <LookupField label="" value={formData.brand} placeholder="เลือกยี่ห้อ" onClick={() => set({ brand: '' })} />
                      </Field>
                      <Field label="รุ่น">
                        <LookupField label="" value={formData.model} placeholder="เลือกรุ่น" onClick={() => set({ model: '' })} />
                      </Field>
                      <Field label="แบบ">
                        <LookupField label="" value={formData.variant} placeholder="เลือกแบบ" onClick={() => set({ variant: '' })} />
                      </Field>
                      <Field label="สี">
                        <LookupField label="" value={formData.color} placeholder="เลือกสี" onClick={() => set({ color: '' })} />
                      </Field>
                      <Field label="ขนาด (cc)">
                        <LookupField label="" value={formData.size} placeholder="เลือกขนาด" onClick={() => set({ size: '' })} />
                      </Field>
                      <Field label="สถานะ">
                        <LookupField label="" value={VEHICLE_STATUS_OPTIONS.find((s) => s.code === formData.vehicle_status)?.name ?? ''} placeholder="เลือกสถานะ" onClick={() => setVehicleStatusModalOpen(true)} />
                      </Field>
                    </div>

                    {/* ราคา */}
                    <div className="border-t border-dashed border-gray-200 pt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-5 gap-y-4">
                      <Field label="ราคารถมาตรฐาน">
                        <input type="number" value={formData.vehicle_price} min={0} onChange={(e) => set({ vehicle_price: Number(e.target.value) })} className={inputCls} />
                      </Field>
                      <Field label="ราคาอุปกรณ์">
                        <input type="number" value={accessoryTotal} readOnly className={readOnlyCls} />
                      </Field>
                      <Field label="ส่วนลดเงินสด">
                        <input type="number" value={formData.vehicle_discount} min={0} onChange={(e) => set({ vehicle_discount: Number(e.target.value) })} className={inputCls} />
                      </Field>
                      <Field label="ราคาขายรวม">
                        <input type="number" value={grandTotal} readOnly className={readOnlyCls} />
                      </Field>
                      <Field label="เงินจอง (10%)">
                        <input type="number" value={grandTotal * 0.1} readOnly className={readOnlyCls} />
                      </Field>
                      <Field label="ยอดคงเหลือ">
                        <input type="number" value={grandTotal - grandTotal * 0.1} readOnly className={readOnlyCls} />
                      </Field>
                    </div>

                    {/* วันนัดรถ */}
                    <div className="border-t border-dashed border-gray-200 pt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-5 gap-y-4">
                      <Field label="วันนัดรับรถ">
                        <input type="date" value={formData.booking_date} onChange={(e) => set({ booking_date: e.target.value })} className={inputCls} />
                      </Field>
                      <Field label="วันรับรถจริง">
                        <input type="date" value={formData.booking_date} onChange={(e) => set({ booking_date: e.target.value })} className={inputCls} />
                      </Field>
                      <Field label="ชำระเงินจองแล้ว">
                        <input type="number" value={grandTotal * 0.1} readOnly className={readOnlyCls} />
                      </Field>
                      <Field label="ยอดค้างชำระ">
                        <input type="number" value={grandTotal - grandTotal * 0.1} readOnly className={readOnlyCls} />
                      </Field>
                    </div>

                    {/* หมายเหตุ */}
                    <div className="border-t border-dashed border-gray-200 pt-4">
                      <Field label="หมายเหตุ">
                        <textarea value={formData.remark} onChange={(e) => set({ remark: e.target.value })} className={`${inputCls} resize-none`} rows={2} />
                      </Field>
                    </div>
                  </div>
                </CollapsibleSection>
</>
            )}


          </div>



          {/* Bottom Action Bar */}
          <div className="bg-gray-100 px-6 py-4 border-t border-gray-200 flex flex-wrap gap-2 justify-between shrink-0">
            <div className="flex items-center gap-2">
              <button type="button" className="w-10 h-10 border border-gray-300 rounded-lg hover:bg-white bg-gray-50 flex items-center justify-center transition-colors">
                <TbTools className="text-gray-600 w-5 h-5" />
              </button>
              <button type="button" className="w-10 h-10 border border-gray-300 rounded-lg hover:bg-white bg-gray-50 flex items-center justify-center transition-colors">
                <TbFileText className="text-gray-600 w-5 h-5" />
              </button>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => { resetForm(); setActiveTab('booker'); }}
                className="px-6 py-2 border border-blue-200 rounded-lg bg-blue-50 hover:bg-blue-100 text-sm font-bold text-blue-700 flex items-center gap-2 transition-colors"
              >
                <span className="text-blue-500 font-bold text-base leading-none">+</span> เริ่มรายการใหม่
              </button>
              <InquiryButton
                title="สอบถามใบจอง"
                columns={[
                  { key: 'booking_code', label: 'เลขที่จอง' },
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
                  <button type="button" onClick={onClick} className="px-6 py-2 border border-indigo-200 rounded-lg hover:bg-indigo-50 bg-white text-sm font-bold text-indigo-700 flex items-center gap-2 transition-colors">
                    <span className="text-indigo-500 font-bold text-base leading-none">?</span> สอบถาม
                  </button>
                )}
              />
              <button
                type="button"
                onClick={handleSubmit}
                className="px-8 py-2 bg-gradient-to-br from-emerald-500 to-emerald-600 text-white rounded-lg hover:from-emerald-600 hover:to-emerald-700 text-sm font-bold flex items-center gap-2 shadow-md shadow-emerald-200 transition-all hover:-translate-y-0.5"
              >
                บันทึกข้อมูล
              </button>
              <div className="w-[1px] h-6 bg-gray-300 mx-2" />
              <button
                type="button"
                onClick={() => { resetForm(); setIsFormOpen(false); }}
                className="px-6 py-2 border border-gray-300 rounded-lg hover:bg-white bg-gray-50 text-sm font-bold text-gray-700 transition-colors"
              >
                ยกเลิก
              </button>
              <button
                type="button"
                onClick={() => setIsFormOpen(false)}
                className="px-6 py-2 border border-gray-300 rounded-lg hover:bg-rose-50 hover:text-rose-700 hover:border-rose-200 bg-white text-sm font-bold text-gray-700 transition-all"
              >
                ออก
              </button>
            </div>
          </div>
        </div>
      </Modal>

      {/* Lookup Modals */}
      <LookupModal
        open={branchModalOpen}
        title="เลือกสาขา"
        columns={[
          { key: 'branch_code', label: 'รหัสสาขา' },
          { key: 'branch_name', label: 'ชื่อสาขา' },
        ]}
        data={activeBranches.map((b: any) => ({
          id: b.id,
          branch_code: b.branch_code ?? `BR-${b.id}`,
          branch_name: b.branch_name,
        }))}
        onClose={() => setBranchModalOpen(false)}
        onSelect={(row) => {
          set({ branch_id: Number(row.id ?? 0) });
          setBranchModalOpen(false);
        }}
      />
      <LookupModal
        open={customerModalOpen}
        title="เลือกลูกค้า"
        columns={[
          { key: 'customer_id', label: 'รหัสลูกค้า' },
          { key: 'full_name', label: 'ชื่อ-นามสกุล' },
          { key: 'phone', label: 'โทรศัพท์' },
        ]}
        data={customerLookupData}
        onClose={() => setCustomerModalOpen(false)}
        onSelect={(row) => {
          set({ customer_id: String(row.customer_id ?? '') });
          setCustomerModalOpen(false);
        }}
      />
      <LookupModal
        open={quotationModalOpen}
        title="เลือกใบเสนอราคา"
        columns={[{ key: 'quotation_no', label: 'เลขที่ใบเสนอราคา' }]}
        data={quotationLookupData}
        onClose={() => setQuotationModalOpen(false)}
        onSelect={(row) => {
          set({ quotation_no: String(row.quotation_no ?? '') });
          setQuotationModalOpen(false);
        }}
      />
      <LookupModal
        open={creditApprovalModalOpen}
        title="เลือกใบอนุมัติสินเชื่อ"
        columns={[{ key: 'credit_approval_no', label: 'เลขที่ใบอนุมัติสินเชื่อ' }]}
        data={creditApprovalLookupData}
        onClose={() => setCreditApprovalModalOpen(false)}
        onSelect={(row) => {
          set({ credit_approval_no: String(row.credit_approval_no ?? '') });
          setCreditApprovalModalOpen(false);
        }}
      />
      <LookupModal
        open={prefixModalOpen}
        title="เลือกคำนำหน้า"
        columns={[{ key: 'code', label: 'คำนำหน้า' }, { key: 'name', label: 'รายละเอียด' }]}
        data={PREFIX_OPTIONS}
        onClose={() => setPrefixModalOpen(false)}
        onSelect={(row) => {
          set({ prefix: String(row.code ?? '') });
          setPrefixModalOpen(false);
        }}
      />
      <LookupModal
        open={bookerModalOpen}
        title="เลือกผู้รับจอง"
        columns={[{ key: 'booker_code', label: 'รหัสผู้รับจอง' }]}
        data={bookerLookupData}
        onClose={() => setBookerModalOpen(false)}
        onSelect={(row) => {
          set({ booker_code: String(row.booker_code ?? '') });
          setBookerModalOpen(false);
        }}
      />
      <LookupModal
        open={salespersonModalOpen}
        title="เลือกพนักงานขาย"
        columns={[{ key: 'salesperson_code', label: 'รหัสพนักงานขาย' }]}
        data={salespersonLookupData}
        onClose={() => setSalespersonModalOpen(false)}
        onSelect={(row) => {
          set({ salesperson_code: String(row.salesperson_code ?? '') });
          setSalespersonModalOpen(false);
        }}
      />
      <LookupModal
        open={productTypeModalOpen}
        title="เลือกประเภทสินค้า"
        columns={[{ key: 'code', label: 'รหัส' }, { key: 'name', label: 'ชื่อ' }]}
        data={PRODUCT_TYPE_OPTIONS}
        onClose={() => setProductTypeModalOpen(false)}
        onSelect={(row) => { set({ product_type: String(row.code) }); setProductTypeModalOpen(false); }}
      />
      <LookupModal
        open={vehicleStatusModalOpen}
        title="เลือกสถานะรถ"
        columns={[{ key: 'code', label: 'รหัส' }, { key: 'name', label: 'ชื่อ' }]}
        data={VEHICLE_STATUS_OPTIONS}
        onClose={() => setVehicleStatusModalOpen(false)}
        onSelect={(row) => { set({ vehicle_status: String(row.code) }); setVehicleStatusModalOpen(false); }}
      />

    </div>
  );
};

export default SalesBookingPage;