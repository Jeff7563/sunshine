import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  FaFloppyDisk, FaPlus, FaTrash,
  FaPencil, FaCircleCheck, FaChevronDown,
} from 'react-icons/fa6';
import { FaTimes } from 'react-icons/fa';
import {
  TbReceipt2, TbUser, TbTool, TbCurrencyBaht,
  TbFileText, TbShield, TbReportMoney, TbGift,
} from 'react-icons/tb';
import { MdOutlineBookmarkAdd } from 'react-icons/md';
import Swal from 'sweetalert2';
import { useSalesAgent } from '../hooks/useSalesAgent';
import { LookupField, LookupModal, Pagination, SearchBar, InquiryButton } from '../../../stock/components';
import { formatDate } from '../../../stock/utils/formatDate';
import { usePagination } from '../../../stock/hooks/usePagination';
import { useSetupBranch } from '../../../parameters';
import type { SalesAccessoryItem } from '../type';

// ─── Shared Styles ─────────────────────────────────────────────────────────────

const inputCls =
  'w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-accent-400 focus:ring-4 focus:ring-accent-500/10 outline-none transition-all text-[15px] font-medium';
const readOnlyCls =
  'w-full px-4 py-2.5 rounded-xl border border-gray-100 bg-gray-50 text-gray-500 text-[15px] font-medium cursor-default select-none';
const labelCls = 'text-sm font-bold text-gray-700 block mb-1';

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
            <TbReceipt2 className="text-accent-500 w-5 h-5" /> {title}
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
    pending:   { cls: 'bg-accent-100 text-accent-600 border-accent-200',  label: 'รอดำเนินการ' },
    completed: { cls: 'bg-green-100 text-green-600 border-green-200',     label: 'เสร็จสิ้น' },
    cancelled: { cls: 'bg-red-100 text-red-500 border-red-200',           label: 'ยกเลิก' },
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

const SalesAgentPage = () => {
  const {
    formData,
    setField,
    resetForm,
    submitOrder,
    items, addItem, updateItem, deleteItem, completeItem,
  } = useSalesAgent();

  const { items: branches } = useSetupBranch();

  const [isFormOpen, setIsFormOpen]     = useState(false);
  const [activeTab, setActiveTab]       = useState<'customer' | 'accessories' | 'pricing' | 'activities' | 'payment'>('customer');
  const [editingId, setEditingId]       = useState<number | null>(null);
  const [searchTerm, setSearchTerm]     = useState('');
  const [selectedOrderId, setSelectedOrderId] = useState<number | null>(null);
  const [newAcc, setNewAcc]             = useState<Omit<SalesAccessoryItem, 'id'>>({ ...emptyAccessory });
  const [branchModalOpen, setBranchModalOpen] = useState(false);
  const [bookingModalOpen, setBookingModalOpen] = useState(false);
  const [quotationModalOpen, setQuotationModalOpen] = useState(false);
  const [customerModalOpen, setCustomerModalOpen] = useState(false);
  const [prefixModalOpen, setPrefixModalOpen] = useState(false);
  const [chassisModalOpen, setChassisModalOpen] = useState(false);
  const [licensePlateModalOpen, setLicensePlateModalOpen] = useState(false);
  const [paymentMethodModalOpen, setPaymentMethodModalOpen] = useState(false);
  const [salespersonModalOpen, setSalespersonModalOpen] = useState(false);
  const [salesActivityModalOpen, setSalesActivityModalOpen] = useState(false);
  const [referrerModalOpen, setReferrerModalOpen] = useState(false);

  const activeBranches = branches.filter((b) => b.is_active);
  const accessories: SalesAccessoryItem[] = formData.accessories ?? [];

  const filteredItems = (items as any[]).filter(
    (item) =>
      item.saleDocumentNo?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.customerName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.customerCode?.toLowerCase().includes(searchTerm.toLowerCase()),
  );

  const { currentPage, pageSize, paginatedItems, totalItems, setCurrentPage, setPageSize } =
    usePagination(filteredItems);

  const accessoryTotal = accessories.reduce(
    (sum, a) => sum + (a.unit_price * a.quantity - a.discount), 0,
  );

  const paymentItems: any[] = formData.paymentItems ?? [
    { id: Date.now(), paidBy: '', label: '', hasTax: false, amount: 0, discount: 0 },
  ];

  // ── Handlers ──────────────────────────────────────────────────────────────

  const fireOnTop = (title: string, text: string, icon: 'warning' | 'success') =>
    Swal.fire({
      title, text, icon,
      didOpen: () => {
        const container = Swal.getContainer();
        if (container) container.style.zIndex = '12000';
      },
    });

  const openNew = () => {
    resetForm();
    setEditingId(null);
    setActiveTab('customer');
    setIsFormOpen(true);
  };

  const openEdit = (id: number) => {
    const item = (items as any[]).find((i: any) => i.id === id);
    if (!item) return;
    setEditingId(id);
    // populate formData from item if hook supports it
    setSelectedOrderId(id);
    setActiveTab('customer');
    setIsFormOpen(true);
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
      fireOnTop('สำเร็จ', 'แก้ไขรายการขายเอเยนต์', 'success');
    } else if (addItem) {
      addItem(payload);
      fireOnTop('สำเร็จ', 'บันทึกรายการขายเอเยนต์เรียบร้อย', 'success');
    } else {
      fireOnTop('สำเร็จ', 'บันทึกรายการขายเอเยนต์เรียบร้อย (Mockup)', 'success');
    }
    setIsFormOpen(false);
  };

  const handleDelete = async (id: number) => {
    const r = await Swal.fire({
      title: 'ยืนยันการยกเลิก', text: 'ต้องการยกเลิกรายการขายเอเยนต์นี้?', icon: 'warning',
      showCancelButton: true, confirmButtonColor: '#ef4444', cancelButtonColor: '#6b7280',
      confirmButtonText: 'ยกเลิกรายการ', cancelButtonText: 'ไม่',
    });
    if (r.isConfirmed && deleteItem) { deleteItem(id); Swal.fire('ยกเลิกแล้ว', '', 'success'); }
  };

  const handleComplete = async (id: number) => {
    const r = await Swal.fire({
      title: 'ยืนยันการปิดการขาย', text: 'ต้องการปิดรายการขายเอเยนต์นี้?', icon: 'question',
      showCancelButton: true, confirmButtonColor: '#10b981', cancelButtonColor: '#6b7280',
      confirmButtonText: 'ปิดการขาย', cancelButtonText: 'ยกเลิก',
    });
    if (r.isConfirmed && completeItem) { completeItem(id); Swal.fire('สำเร็จ', 'ปิดรายการขายเอเยนต์เรียบร้อย', 'success'); }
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

  const inquiryRows = filteredItems.map((item: any) => ({
    ...item,
    contract_date_display: formatDate(item.contractDate),
    full_name: item.customerName,
  }));

  const branchLookupData = activeBranches.map((b: any) => ({
    id: b.id,
    branch_code: b.branch_code ?? `BR-${b.id}`,
    branch_name: b.branch_name,
  }));

  const bookingLookupData = Array.from(
    new Set((items as any[]).map((item: any) => item.bookingNo).filter(Boolean)),
  ).map((bookingNo) => ({ bookingNo }));

  const quotationLookupData = Array.from(
    new Set((items as any[]).map((item: any) => item.quotationNo).filter(Boolean)),
  ).map((quotationNo) => ({ quotationNo }));

  const customerLookupData = Array.from(
    new Map(
      (items as any[])
        .filter((item: any) => item.customerCode || item.customerName)
        .map((item: any) => [
          item.customerCode,
          { customerCode: item.customerCode, customerName: item.customerName },
        ]),
    ).values(),
  );

  const prefixLookupData = Array.from(
    new Set((items as any[]).map((item: any) => item.prefix).filter(Boolean)),
  ).map((prefix) => ({ prefix }));

  const chassisLookupData = Array.from(
    new Set((items as any[]).map((item: any) => item.chassisNo).filter(Boolean)),
  ).map((chassisNo) => ({ chassisNo }));

  const licensePlateLookupData = Array.from(
    new Set((items as any[]).map((item: any) => item.licensePlate).filter(Boolean)),
  ).map((licensePlate) => ({ licensePlate }));

  const paymentMethodLookupData = Array.from(
    new Set((items as any[]).map((item: any) => item.paymentMethod).filter(Boolean)),
  ).map((paymentMethod) => ({ paymentMethod }));

  const salespersonLookupData = Array.from(
    new Set((items as any[]).map((item: any) => item.salespersonId).filter(Boolean)),
  ).map((salespersonId) => ({ salespersonId }));

  const salesActivityLookupData = Array.from(
    new Set((items as any[]).map((item: any) => item.salesActivity).filter(Boolean)),
  ).map((salesActivity) => ({ salesActivity }));

  const referrerLookupData = Array.from(
    new Set((items as any[]).map((item: any) => item.referrer).filter(Boolean)),
  ).map((referrer) => ({ referrer }));

  // ──────────────────────────────────────────────────────────────────────────
  return (
    <div className="space-y-6">

      {/* 🚀 Dashboard Header */}
      <section className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 overflow-hidden relative">
        <div className="absolute top-0 right-0 w-64 h-64 bg-accent-50 rounded-full blur-3xl opacity-50 -translate-y-1/2 translate-x-1/2" />
        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-3 bg-accent-50 rounded-xl border border-accent-100 text-accent-600 shadow-sm">
              <TbReceipt2 size={28} />
            </div>
            <div>
              <h2 className="text-2xl font-black text-gray-800">บันทึกการขายเอเยนต์</h2>
              <p className="mt-1 text-sm font-medium text-gray-500">
                ศูนย์กลางการบันทึกใบขายเอเยนต์, เพิ่มรายการอุปกรณ์ และตรวจสอบสถานะการขายปัจจุบัน
              </p>
            </div>
          </div>

          <h3 className="text-sm font-bold text-gray-700 mb-4 px-1">บันทึกการขายส่งเอเยนต์</h3>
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
                  บันทึกการขายส่งเอเยนต์
                </p>
              </div>
              <p className="text-xs font-medium text-gray-500 leading-relaxed group-hover:text-gray-600">
                สร้างใบขายเอเยนต์ใหม่ ระบุข้อมูลลูกค้า สินค้า และรายละเอียดการชำระเงิน
              </p>
            </button>
          </div>
        </div>
      </section>

      {/* 📋 Data Table Section */}
      <section className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 overflow-hidden">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          <div>
            <h3 className="text-lg font-black text-gray-800">รายการขายเอเยนต์ (Agents Documents)</h3>
            <p className="text-xs font-medium text-gray-500 mt-0.5">ค้นหาและจัดการเอกสารการขายเอเยนต์ที่บันทึกในระบบ</p>
          </div>
          <div className="flex items-center gap-3">
            <InquiryButton
              title="สอบถามใบขายเอเยนต์"
              columns={[
                { key: 'saleDocumentNo', label: 'เลขที่เอกสาร' },
                { key: 'contract_date_display', label: 'วันทำสัญญา' },
                { key: 'full_name', label: 'ชื่อลูกค้า' },
                { key: 'productCode', label: 'รหัสสินค้า' },
              ]}
              data={inquiryRows}
              selectedRowId={selectedOrderId}
              selectOnRowClick
              onSelect={(row) => openEdit(row.id as number)}
            />
            <div className="w-[1px] h-8 bg-gray-200 mx-1" />
            <SearchBar value={searchTerm} onChange={setSearchTerm} placeholder="ค้นหาเลขที่เอกสาร, ชื่อลูกค้า..." />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-100">
                {['เลขที่เอกสาร', 'วันทำสัญญา', 'ชื่อลูกค้า', 'รหัสสินค้า', 'ราคาสุทธิ', 'ยอดคงเหลือ', 'สถานะ', ''].map((h) => (
                  <th key={h} className="px-5 py-3.5 text-left text-xs font-bold text-gray-400 tracking-wide uppercase whitespace-nowrap">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {paginatedItems.map((item: any) => (
                <tr
                  key={item.id}
                  onClick={() => setSelectedOrderId(item.id)}
                  className={`hover:bg-gray-50/60 transition-colors cursor-pointer ${selectedOrderId === item.id ? 'bg-accent-50/60 border-l-2 border-l-accent-400' : ''}`}
                >
                  <td className="px-5 py-3.5 text-sm font-mono font-bold text-gray-700">{item.saleDocumentNo}</td>
                  <td className="px-5 py-3.5 text-sm text-gray-500">{formatDate(item.contractDate)}</td>
                  <td className="px-5 py-3.5 text-sm text-gray-700">{item.customerName}</td>
                  <td className="px-5 py-3.5 text-sm text-gray-600 font-mono">{item.productCode}</td>
                  <td className="px-5 py-3.5 text-sm font-bold text-gray-800 tabular-nums">฿{item.netVehiclePrice?.toLocaleString()}</td>
                  <td className="px-5 py-3.5 text-sm font-bold text-gray-800 tabular-nums">฿{item.balance?.toLocaleString()}</td>
                  <td className="px-5 py-3.5"><StatusBadge status={item.status ?? 'pending'} /></td>
                  <td className="px-5 py-3.5">
                    {(item.status === 'pending' || !item.status) && (
                      <div className="flex items-center gap-1">
                        <button
                          onClick={(e) => { e.stopPropagation(); openEdit(item.id); }}
                          className="p-1.5 rounded-lg text-gray-400 hover:text-blue-600 hover:bg-blue-50 transition-colors" title="แก้ไข"
                        >
                          <FaPencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={(e) => { e.stopPropagation(); handleComplete(item.id); }}
                          className="p-1.5 rounded-lg text-gray-400 hover:text-emerald-600 hover:bg-emerald-50 transition-colors" title="ปิดการขาย"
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
                <TbReceipt2 className="w-6 h-6 text-gray-400" />
              </div>
              <p className="text-sm text-gray-400">ยังไม่มีรายการขายเอเยนต์</p>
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
          <p className="text-sm font-bold text-gray-500 relative z-10">ใบขายเอเยนต์ทั้งหมด</p>
          <p className="text-3xl font-black text-blue-600 mt-2 relative z-10">
            {filteredItems.length} <span className="text-base font-bold text-blue-400">รายการ</span>
          </p>
        </div>
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 flex flex-col justify-center items-center text-center">
          <p className="text-sm font-bold text-gray-500">มูลค่ารวมทั้งหมด</p>
          <p className="text-3xl font-black text-gray-800 mt-2">
            ฿{filteredItems.reduce((s: number, i: any) => s + (i.netVehiclePrice ?? 0), 0).toLocaleString()}
          </p>
        </div>
        <div className="bg-white rounded-2xl shadow-sm border border-green-100 p-5 flex flex-col justify-center items-center text-center">
          <p className="text-sm font-bold text-gray-500">สถานะ: เสร็จสิ้น</p>
          <p className="text-3xl font-black text-green-600 mt-2">
            {filteredItems.filter((i: any) => i.status === 'completed').length}{' '}
            <span className="text-base font-bold text-green-400">รายการ</span>
          </p>
        </div>
        <div className="bg-white rounded-2xl shadow-sm border border-accent-100 p-5 flex flex-col justify-center items-center text-center">
          <p className="text-sm font-bold text-gray-500">สถานะ: รอดำเนินการ</p>
          <p className="text-3xl font-black text-accent-600 mt-2">
            {filteredItems.filter((i: any) => i.status === 'pending' || !i.status).length}{' '}
            <span className="text-base font-bold text-accent-400">รายการ</span>
          </p>
        </div>
      </section>

      {/* 🪄 Popup Modal Form */}
      <Modal
        title="บันทึกการขายเอเยนต์"
        open={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        maxWidth="max-w-[72rem]"
      >
        <div className="flex flex-col h-full min-h-0 bg-gray-50/30">

          {/* Modal Navigation Tabs */}
          <div className="flex border-b border-gray-200 bg-white px-2 pt-2 overflow-x-auto">
            {[
              { key: 'customer',    label: 'ผู้ซื้อสินค้า',         icon: <TbUser className="w-4 h-4 opacity-80" /> },
              { key: 'accessories', label: 'อุปกรณ์ & ของแถม',         icon: <TbGift className="w-4 h-4 opacity-80" />, count: accessories.length },
              { key: 'pricing',     label: 'ราคาสินค้า',               icon: <TbCurrencyBaht className="w-4 h-4 opacity-80" /> },
              { key: 'activities',  label: 'กิจกรรม & ประกัน',         icon: <TbShield className="w-4 h-4 opacity-80" /> },
              { key: 'payment',     label: 'สรุปรายการเก็บเงิน',       icon: <TbReportMoney className="w-4 h-4 opacity-80" />, count: paymentItems.length },
            ].map((tab) => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key as any)}
                className={`flex items-center gap-2 px-6 py-3 text-sm font-bold transition-all border-b-2 rounded-t-lg whitespace-nowrap ${
                  activeTab === tab.key
                    ? 'border-accent-500 bg-accent-50/80 text-accent-700'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:bg-gray-50'
                }`}
              >
                {tab.icon} {tab.label}
                {tab.count !== undefined && tab.count > 0 && (
                  <span className="bg-accent-500 font-black text-white text-[10px] rounded px-1.5 py-0.5 shadow-sm">
                    {tab.count}
                  </span>
                )}
              </button>
            ))}
            <div className="flex-1" />
            <div className="pr-4 py-3 flex items-center shrink-0">
              <span className="px-3 py-1 bg-amber-50 border border-amber-200 rounded-md text-[11px] font-black text-amber-600 uppercase shadow-sm">
                {editingId ? `Edit / ${formData.saleDocumentNo ?? ''}` : 'New Record'}
              </span>
            </div>
          </div>

          {/* Modal Content */}
          <div className="flex-1 min-h-0 overflow-y-auto p-5 space-y-4">

            {/* ── Tab 1: ผู้ซื้อและสินค้า ── */}
            {activeTab === 'customer' && (
              <CollapsibleSection
                title="ผู้ซื้อและสินค้า"
                subtitle="ข้อมูลสาขา วันทำสัญญา ลูกค้า และรายละเอียดสินค้า"
                icon={<TbUser className="w-4 h-4" />}
                defaultOpen
              >
                <div className="space-y-6">

                  {/* กลุ่ม 1: ข้อมูลเอกสาร */}
                  <div>
                    <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-3">ข้อมูลเอกสาร</p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-5 gap-y-4">
                      <Field label="ทำสัญญาขายที่สาขา">
                        <LookupField
                          label=""
                          value={activeBranches.find((b) => b.id === formData.branch_id)?.branch_name ?? ''}
                          placeholder="เลือกสาขา"
                          onClick={() => setBranchModalOpen(true)}
                        />
                      </Field>
                         <Field label="เลขที่สัญญา">
                        <input className={inputCls} value={formData.saleDocumentNo ?? ''} onChange={(e) => setField('saleDocumentNo', e.target.value)} />
                      </Field>

                      <Field label="วันทำสัญญา *">
                        <input type="date" className={inputCls} value={formData.contractDate ?? ''} onChange={(e) => setField('contractDate', e.target.value)} />
                      </Field>

                      <Field label="เลขที่ใบจอง">
                        <LookupField
                          label=""
                          value={formData.bookingNo ?? ''}
                          placeholder="เลือกใบจอง"
                          onClick={() => setBookingModalOpen(true)}
                        />
                      </Field>
                      <Field label="เลขที่ใบอนุมัติ">
                        <input className={inputCls} value={formData.creditApprovalNo ?? ''} onChange={(e) => setField('creditApprovalNo', e.target.value)} />
                      </Field>
                      <Field label="เลขที่ใบเสนอราคา">
                        <LookupField
                          label=""
                          value={formData.quotationNo ?? ''}
                          placeholder="เลือกใบเสนอราคา"
                          onClick={() => setQuotationModalOpen(true)}
                        />
                      </Field>
                    </div>
                  </div>

                  <div className="border-t border-dashed border-gray-200" />

                  {/* กลุ่ม 2: ข้อมูลลูกค้า */}
                  <div>
                    <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-3">ข้อมูลลูกค้า</p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-5 gap-y-4">
                      <Field label="รหัสลูกค้า">
                        <LookupField
                          label=""
                          value={formData.customerId ?? ''}
                          placeholder="เลือกลูกค้า"
                          onClick={() => setCustomerModalOpen(true)}
                        />
                      </Field>
                      <Field label="คำนำหน้า">
                        <LookupField
                          label=""
                          value={formData.prefix ?? ''}
                          placeholder="เลือกคำนำหน้า"
                          onClick={() => setPrefixModalOpen(true)}
                        />
                      </Field>
                      <div className="hidden lg:block" />
                      <Field label="ชื่อจริง *">
                        <input type="text" className={inputCls} placeholder="ชื่อจริง" value={formData.firstName ?? ''} onChange={(e) => setField('firstName', e.target.value)} />
                      </Field>
                      <Field label="นามสกุล *">
                        <input type="text" className={inputCls} placeholder="นามสกุล" value={formData.lastName ?? ''} onChange={(e) => setField('lastName', e.target.value)} />
                      </Field>
                    </div>
                  </div>

                  <div className="border-t border-dashed border-gray-200" />

                  {/* กลุ่ม 3: ข้อมูลสินค้า */}
                  <div>
                    <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-3">ข้อมูลสินค้า</p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-5 gap-y-4">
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
                      <Field label="อัตราภาษี (%)">
                        <input type="number" className={inputCls} value={formData.vatRate ?? 7} onChange={(e) => setField('vatRate', Number(e.target.value))} />
                      </Field>
                      <Field label="การชำระเงิน">
                        <LookupField
                          label=""
                          value={formData.paymentMethod ?? ''}
                          placeholder="เลือกวิธีการชำระเงิน"
                          onClick={() => setPaymentMethodModalOpen(true)}
                        />
                         </Field>
                        
                         <Field label="เครดิต">
                        <input type="number" className={inputCls} value={formData.creditTerm ?? 0} onChange={(e) => setField('creditTerm', Number(e.target.value))} />
                        </Field>
                         <Field label="วันที่ครบกำหนดชำระ">
                        <input type="date" className={inputCls} value={formData.dueDate ?? ''} onChange={(e) => setField('dueDate', e.target.value)} />
                        </Field>
                        <Field label="รหัสพนักงานขาย">
                        <LookupField
                          label=""
                          value={formData.salespersonId ?? ''}
                          placeholder="เลือกพนักงานขาย"
                          onClick={() => setSalespersonModalOpen(true)}
                        />
                        </Field>
                        <Field label="ค่านายหน้าขาย">
                        <input type="number" className={inputCls} value={formData.commission ?? 0} onChange={(e) => setField('commission', Number(e.target.value))} />
                       </Field>
                        <Field label="เลขที่ปล่อยรถ">
                        <input type="text" className={inputCls} value={formData.releaseNo ?? ''} onChange={(e) => setField('releaseNo', e.target.value)} />
                        </Field>
                        <Field label="วันที่ปล่อยรถ">
                        <input type="date" className={inputCls} value={formData.releaseDate ?? ''} onChange={(e) => setField('releaseDate', e.target.value)} />
                         </Field>
                    </div>
                  </div>

                  <div className="border-t border-dashed border-gray-200" />

                  {/* กลุ่ม 4: ตัวเลือกการขาย */}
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
                            <LookupField
                              label=""
                              value={formData.paymentMethod ?? ''}
                              placeholder="เลือกวิธีการชำระเงิน"
                              onClick={() => setPaymentMethodModalOpen(true)}
                            />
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
            )}

            {/* ── Tab 2: อุปกรณ์ & ของแถม ── */}
            {activeTab === 'accessories' && (
              <CollapsibleSection
                title="รายละเอียดอุปกรณ์และของแถม"
                subtitle="เพิ่มอุปกรณ์ภายในและภายนอก"
                icon={<TbGift className="w-4 h-4" />}
                badge={accessories.length > 0 ? `${accessories.length} รายการ` : undefined}
                defaultOpen
              >
                <div className="bg-gray-50 rounded-xl p-4 mb-4">
                  <p className="text-xs font-bold text-gray-500 uppercase tracking-wide mb-3">เพิ่มรายการใหม่</p>
                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                    <Field label="รหัสอุปกรณ์">
                      <input type="text" value={newAcc.code} className={inputCls} placeholder="ACC-001" onChange={(e) => setNewAcc({ ...newAcc, code: e.target.value })} />
                    </Field>
                    <div className="sm:col-span-2">
                      <Field label="ชื่ออุปกรณ์">
                        <input type="text" value={newAcc.name} className={inputCls} placeholder="ชื่ออุปกรณ์" onChange={(e) => setNewAcc({ ...newAcc, name: e.target.value })} />
                      </Field>
                    </div>
                    <Field label="สถานะของแถม">
                      <select value={newAcc.is_gift} className={inputCls} onChange={(e) => setNewAcc({ ...newAcc, is_gift: e.target.value as 'Y' | 'N' | 'A' })}>
                        <option value="N">N</option>
                        <option value="Y">Y</option>
                        <option value="A">A</option>
                      </select>
                    </Field>
                    <Field label="จำนวน">
                      <input type="number" value={newAcc.quantity} min={1} className={inputCls} onChange={(e) => setNewAcc({ ...newAcc, quantity: Number(e.target.value) })} />
                    </Field>
                    <Field label="ราคา/หน่วย">
                      <input type="number" value={newAcc.unit_price} min={0} className={inputCls} onChange={(e) => setNewAcc({ ...newAcc, unit_price: Number(e.target.value) })} />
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

                {accessories.length === 0 ? (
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
                        {accessories.map((acc) => {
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
            )}

            {/* ── Tab 3: ราคาสินค้า ── */}
            {activeTab === 'pricing' && (
              <CollapsibleSection
                title="ราคาสินค้า"
                subtitle="ราคา ส่วนลด เงินดาวน์ และราคาสุทธิ"
                icon={<TbCurrencyBaht className="w-4 h-4" />}
                defaultOpen
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-5 gap-y-4">
                  <Field label="ราคาขายหน้าร้าน">
                    <input type="number" min={0} className={inputCls} value={formData.vehiclePrice ?? 0} onChange={(e) => setField('vehiclePrice', Number(e.target.value) || 0)} />
                  </Field>
                  <Field label="ราคาขายรถ">
                    <input type="number" min={0} className={inputCls} value={formData.vehiclePrice ?? 0} onChange={(e) => setField('vehiclePrice', Number(e.target.value) || 0)} />
                  </Field>
                  <Field label="ราคาขายจริงรวมอุปกรณ์">
                    <input type="number" min={0} className={inputCls} value={(formData.vehiclePrice ?? 0) + accessoryTotal}
                      onChange={(e) => {
                        const val = Number(e.target.value) - accessoryTotal;
                        setField('vehiclePrice', val > 0 ? val : 0);
                      }} />
                  </Field>
                  <Field label="ส่วนลดเงินสด">
                    <input type="number" min={0} className={inputCls} value={formData.cashDiscount ?? 0} onChange={(e) => setField('cashDiscount', Number(e.target.value) || 0)} />
                  </Field>
                  <Field label="เลขที่ใบกำกับ">
                    <input className={inputCls} value={formData.invoiceNumber ?? ''} onChange={(e) => setField('invoiceNumber', e.target.value)} />
                  </Field>
                  <Field label="วันที่ใบกำกับ">
                    <input type="date" className={inputCls} value={formData.invoiceDate ?? ''} onChange={(e) => setField('invoiceDate', e.target.value)} />
                  </Field>
                  <Field label="เครดิต (วัน)">
                    <input type="number" min={0} className={inputCls} value={formData.creditTerm ?? 0} onChange={(e) => setField('creditTerm', Number(e.target.value) || 0)} />
                  </Field>
                  <Field label="วันครบกำหนดชำระ">
                    <input type="date" className={inputCls} value={formData.dueDate ?? ''} onChange={(e) => setField('dueDate', e.target.value)} />
                  </Field>
                  <Field label="รหัสพนักงานขาย">
                    <LookupField
                      label=""
                      value={formData.salespersonId ?? ''}
                      placeholder="เลือกพนักงานขาย"
                      onClick={() => setSalespersonModalOpen(true)}
                    />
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
              </CollapsibleSection>
            )}

            {/* ── Tab 4: กิจกรรม & ประกัน ── */}
            {activeTab === 'activities' && (
              <>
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
                      <input className={inputCls} value={formData.debitNoteNo ?? ''} onChange={(e) => setField('debitNoteNo', e.target.value)} />
                    </Field>
                    <Field label="จำนวนเงินใบลดหนี้">
                      <input type="number" min={0} className={inputCls} value={formData.debitNoteAmount ?? 0} onChange={(e) => setField('debitNoteAmount', Number(e.target.value) || 0)} />
                    </Field>
                    <Field label="กิจกรรมการขาย">
                      <LookupField
                        label=""
                        value={formData.salesActivity ?? ''}
                        placeholder="เลือกกิจกรรมการขาย"
                        onClick={() => setSalesActivityModalOpen(true)}
                      />
                    </Field>
                    <Field label="ผู้แนะนำการซื้อ">
                      <LookupField
                        label=""
                        value={formData.referrer ?? ''}
                        placeholder="เลือกผู้แนะนำการซื้อ"
                        onClick={() => setReferrerModalOpen(true)}
                      />
                    </Field>
                    <Field label="หมายเหตุ">
                      <input className={inputCls} value={formData.remark ?? ''} onChange={(e) => setField('remark', e.target.value)} />
                    </Field>
                  </div>
                </CollapsibleSection>

                <CollapsibleSection
                  title="แถมประกันและ พ.ร.บ"
                  subtitle="ค่าเบี้ยประกันและค่า พ.ร.บ ที่มอบให้ลูกค้า"
                  icon={<TbShield className="w-4 h-4" />}
                  defaultOpen
                >
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-5 gap-y-4">
                    <Field label="เลขที่ใบเบิก พ.ร.บ">
                      <input className={inputCls} value={formData.prorateDocumentNo ?? ''} onChange={(e) => setField('prorateDocumentNo', e.target.value)} />
                    </Field>
                    <Field label="เลขที่กรมธรรม์">
                      <input className={inputCls} value={formData.insurancePolicyNo ?? ''} onChange={(e) => setField('insurancePolicyNo', e.target.value)} />
                    </Field>
                    <Field label="ยอดเงินแถม พ.ร.บ">
                      <input type="number" min={0} className={inputCls} value={formData.prorateAmount ?? 0} onChange={(e) => setField('prorateAmount', Number(e.target.value) || 0)} />
                    </Field>
                    <Field label="ต้นทุน พ.ร.บ">
                      <input type="number" min={0} className={inputCls} value={formData.prorateCost ?? 0} onChange={(e) => setField('prorateCost', Number(e.target.value) || 0)} />
                    </Field>
                    <Field label="เลขที่ใบเบิกประกัน">
                      <input className={inputCls} value={formData.insuranceDocumentNo ?? ''} onChange={(e) => setField('insuranceDocumentNo', e.target.value)} />
                    </Field>
                    <Field label="เลขที่กรมธรรม์ประกัน">
                      <input className={inputCls} value={formData.insurancePolicyNo ?? ''} onChange={(e) => setField('insurancePolicyNo', e.target.value)} />
                    </Field>
                    <Field label="ยอดเงินแถมประกัน">
                      <input type="number" min={0} className={inputCls} value={formData.insuranceAmount ?? 0} onChange={(e) => setField('insuranceAmount', Number(e.target.value) || 0)} />
                    </Field>
                    <Field label="ต้นทุนประกัน">
                      <input type="number" min={0} className={inputCls} value={formData.insuranceCost ?? 0} onChange={(e) => setField('insuranceCost', Number(e.target.value) || 0)} />
                    </Field>
                  </div>
                </CollapsibleSection>
              </>
            )}

            {/* ── Tab 5: สรุปรายการเก็บเงิน ── */}
          {activeTab === 'payment' && (
                        <CollapsibleSection title="สรุปรายการเก็บเงิน" subtitle="ยอดรวมทั้งหมดและยอดที่ต้องชำระ" icon={<TbReportMoney className="w-4 h-4" />} defaultOpen>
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
                                      <input type="text" className={inputCls} placeholder="ชำระค่า..." value={row.paidBy}
                                        onChange={(e) => setField('paymentItems', (formData.paymentItems ?? []).map((item, i) =>
                                          i === idx ? { ...item, paidBy: e.target.value } : item
                                        ))} />
                                    </td>
                                    <td className="px-4 py-2.5">
                                      <input type="text" className={inputCls} placeholder="รายการ..." value={row.label}
                                        onChange={(e) => setField('paymentItems', (formData.paymentItems ?? []).map((item, i) =>
                                          i === idx ? { ...item, label: e.target.value } : item
                                        ))} />
                                    </td>
                                    <td className="px-4 py-2.5 text-center">
                                      <input type="checkbox" checked={row.hasTax} className="w-4 h-4 accent-gray-800 cursor-pointer"
                                        onChange={(e) => setField('paymentItems', (formData.paymentItems ?? []).map((item, i) =>
                                          i === idx ? { ...item, hasTax: e.target.checked } : item
                                        ))} />
                                    </td>
                                    <td className="px-4 py-2.5">
                                      <input type="number" min={0} className={`${inputCls} text-right`} value={row.amount}
                                        onChange={(e) => setField('paymentItems', (formData.paymentItems ?? []).map((item, i) =>
                                          i === idx ? { ...item, amount: Number(e.target.value) || 0 } : item
                                        ))} />
                                    </td>
                                    <td className="px-4 py-2.5">
                                      <input type="number" min={0} className={`${inputCls} text-right`} value={row.discount}
                                        onChange={(e) => setField('paymentItems', (formData.paymentItems ?? []).map((item, i) =>
                                          i === idx ? { ...item, discount: Number(e.target.value) || 0 } : item
                                        ))} />
                                    </td>
                                    <td className="px-4 py-2.5">
                                      <button type="button" onClick={() => setField('paymentItems', (formData.paymentItems ?? []).filter((_, i) => i !== idx))}
                                        className="opacity-0 group-hover:opacity-100 p-1.5 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 transition-all">
                                        <FaTrash className="w-3.5 h-3.5" />
                                      </button>
                                    </td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                             <p className="mt-3 text-xs text-gray-400 text-center">
                  ⚠️ โปรดตรวจสอบรายการที่ต้องเก็บเงินจากลูกค้าก่อนบันทึก หลังจากบันทึกการขายแล้วจะไม่สามารถแก้ไขได้
                             </p>
                        </CollapsibleSection>
                      )}

          </div>

          {/* Bottom Action Bar */}
          <div className="bg-gray-100 px-6 py-4 border-t border-gray-200 flex flex-wrap gap-2 justify-between shrink-0">
            <div className="flex items-center gap-2">
              <button type="button" className="w-10 h-10 border border-gray-300 rounded-lg hover:bg-white bg-gray-50 flex items-center justify-center transition-colors">
                <TbFileText className="text-gray-600 w-5 h-5" />
              </button>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => { resetForm(); setActiveTab('customer'); }}
                className="px-6 py-2 border border-blue-200 rounded-lg bg-blue-50 hover:bg-blue-100 text-sm font-bold text-blue-700 flex items-center gap-2 transition-colors"
              >
                <span className="text-blue-500 font-bold text-base leading-none">+</span> เริ่มรายการใหม่
              </button>
              <button
                type="button"
                onClick={handleSave}
                className="px-8 py-2 bg-gradient-to-br from-emerald-500 to-emerald-600 text-white rounded-lg hover:from-emerald-600 hover:to-emerald-700 text-sm font-bold flex items-center gap-2 shadow-md shadow-emerald-200 transition-all hover:-translate-y-0.5"
              >
                <FaFloppyDisk className="w-3.5 h-3.5" /> บันทึกข้อมูล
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

      <LookupModal
        open={branchModalOpen}
        title="เลือกสาขา"
        columns={[
          { key: 'branch_code', label: 'รหัสสาขา' },
          { key: 'branch_name', label: 'ชื่อสาขา' },
        ]}
        data={branchLookupData}
        onClose={() => setBranchModalOpen(false)}
        onSelect={(row) => {
          setField('branch_id', Number(row.id ?? 0));
          setBranchModalOpen(false);
        }}
      />

      <LookupModal
        open={bookingModalOpen}
        title="เลือกใบจอง"
        columns={[{ key: 'bookingNo', label: 'เลขที่ใบจอง' }]}
        data={bookingLookupData}
        onClose={() => setBookingModalOpen(false)}
        onSelect={(row) => {
          setField('bookingNo', String(row.bookingNo ?? ''));
          setBookingModalOpen(false);
        }}
      />

      <LookupModal
        open={quotationModalOpen}
        title="เลือกใบเสนอราคา"
        columns={[{ key: 'quotationNo', label: 'เลขที่ใบเสนอราคา' }]}
        data={quotationLookupData}
        onClose={() => setQuotationModalOpen(false)}
        onSelect={(row) => {
          setField('quotationNo', String(row.quotationNo ?? ''));
          setQuotationModalOpen(false);
        }}
      />

      <LookupModal
        open={customerModalOpen}
        title="เลือกลูกค้า"
        columns={[
          { key: 'customerCode', label: 'รหัสลูกค้า' },
          { key: 'customerName', label: 'ชื่อลูกค้า' },
        ]}
        data={customerLookupData}
        onClose={() => setCustomerModalOpen(false)}
        onSelect={(row) => {
          setField('customerId', String(row.customerCode ?? ''));
          setCustomerModalOpen(false);
        }}
      />

      <LookupModal
        open={prefixModalOpen}
        title="เลือกคำนำหน้า"
        columns={[{ key: 'prefix', label: 'คำนำหน้า' }]}
        data={prefixLookupData}
        onClose={() => setPrefixModalOpen(false)}
        onSelect={(row) => {
          setField('prefix', String(row.prefix ?? ''));
          setPrefixModalOpen(false);
        }}
      />

      <LookupModal
        open={chassisModalOpen}
        title="เลือกเลขตัวถัง"
        columns={[{ key: 'chassisNo', label: 'เลขตัวถัง' }]}
        data={chassisLookupData}
        onClose={() => setChassisModalOpen(false)}
        onSelect={(row) => {
          setField('chassisNo', String(row.chassisNo ?? ''));
          setChassisModalOpen(false);
        }}
      />

      <LookupModal
        open={licensePlateModalOpen}
        title="เลือกทะเบียน"
        columns={[{ key: 'licensePlate', label: 'ทะเบียน' }]}
        data={licensePlateLookupData}
        onClose={() => setLicensePlateModalOpen(false)}
        onSelect={(row) => {
          setField('licensePlate', String(row.licensePlate ?? ''));
          setLicensePlateModalOpen(false);
        }}
      />

      <LookupModal
        open={paymentMethodModalOpen}
        title="เลือกวิธีการชำระเงิน"
        columns={[{ key: 'paymentMethod', label: 'วิธีการชำระเงิน' }]}
        data={paymentMethodLookupData}
        onClose={() => setPaymentMethodModalOpen(false)}
        onSelect={(row) => {
          setField('paymentMethod', String(row.paymentMethod ?? ''));
          setPaymentMethodModalOpen(false);
        }}
      />

      <LookupModal
        open={salespersonModalOpen}
        title="เลือกพนักงานขาย"
        columns={[{ key: 'salespersonId', label: 'รหัสพนักงานขาย' }]}
        data={salespersonLookupData}
        onClose={() => setSalespersonModalOpen(false)}
        onSelect={(row) => {
          setField('salespersonId', String(row.salespersonId ?? ''));
          setSalespersonModalOpen(false);
        }}
      />

      <LookupModal
        open={salesActivityModalOpen}
        title="เลือกกิจกรรมการขาย"
        columns={[{ key: 'salesActivity', label: 'กิจกรรมการขาย' }]}
        data={salesActivityLookupData}
        onClose={() => setSalesActivityModalOpen(false)}
        onSelect={(row) => {
          setField('salesActivity', String(row.salesActivity ?? ''));
          setSalesActivityModalOpen(false);
        }}
      />

      <LookupModal
        open={referrerModalOpen}
        title="เลือกผู้แนะนำการซื้อ"
        columns={[{ key: 'referrer', label: 'ผู้แนะนำการซื้อ' }]}
        data={referrerLookupData}
        onClose={() => setReferrerModalOpen(false)}
        onSelect={(row) => {
          setField('referrer', String(row.referrer ?? ''));
          setReferrerModalOpen(false);
        }}
      />

    </div>
  );
};

export default SalesAgentPage;
