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
  TbPrinter,
} from 'react-icons/tb';
import { MdOutlineBookmarkAdd } from 'react-icons/md';
import { useSalesAgent } from '../hooks/useSalesAgent';
import { LookupField, LookupModal, Pagination, SearchBar, InquiryButton } from '../../../stock/components';
import { formatDate } from '../../../stock/utils/formatDate';

// ─── Shared Styles ─────────────────────────────────────────────────────────────

const inputCls =
  'w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-accent-400 focus:ring-4 focus:ring-accent-500/10 outline-none transition-all text-[15px] font-medium';
const readOnlyCls =
  'w-full px-4 py-2.5 rounded-xl border border-gray-100 bg-gray-50 text-gray-500 text-[15px] font-medium cursor-default select-none';
const labelCls = 'text-sm font-bold text-gray-700 block mb-1';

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
    isFormOpen,
    setIsFormOpen,
    activeTab,
    setActiveTab,
    editingId,
    searchTerm,
    setSearchTerm,
    selectedOrderId,
    setSelectedOrderId,
    openNew,
    openEdit,
    handleSave,
    handleDelete,
    handleComplete,
    currentPage,
    pageSize,
    paginatedItems,
    totalItems,
    setCurrentPage,
    setPageSize,
    filteredItems,
    paymentItems,
    activeBranches,
    importExcelRef,
    handleExcelImportChange,
    branchModalOpen,
    setBranchModalOpen,
    bookingModalOpen,
    setBookingModalOpen,
    quotationModalOpen,
    setQuotationModalOpen,
    customerModalOpen,
    setCustomerModalOpen,
    prefixModalOpen,
    setPrefixModalOpen,
    chassisModalOpen,
    setChassisModalOpen,
    licensePlateModalOpen,
    setLicensePlateModalOpen,
    paymentMethodModalOpen,
    setPaymentMethodModalOpen,
    salespersonModalOpen,
    setSalespersonModalOpen,
    salesActivityModalOpen,
    setSalesActivityModalOpen,
    referrerModalOpen,
    setReferrerModalOpen,
    inquiryRows,
    branchLookupData,
    bookingLookupData,
    quotationLookupData,
    customerLookupData,
    prefixLookupData,
    chassisLookupData,
    licensePlateLookupData,
    paymentMethodLookupData,
    salespersonLookupData,
    salesActivityLookupData,
    referrerLookupData,
  } = useSalesAgent();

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
              { key: 'payment',     label: 'รายการสินค้า',       icon: <TbReportMoney className="w-4 h-4 opacity-80" />, count: paymentItems.length },
              { key: 'notes',    label: 'บันทึกเพิ่มเติม',       icon: <TbFileText className="w-4 h-4 opacity-80" /> },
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
                      <Field label="รหัสลูกค้า">
                        <LookupField
                          label=""
                          value={formData.customerCode ?? ''}
                          placeholder="เลือกลูกค้า"
                          onClick={() => setCustomerModalOpen(true)}
                        />
                        
                          </Field>
                      <Field label="เลขที่ใบอนุมัติ">
                        <input className={inputCls} value={formData.approvalNo ?? ''} onChange={(e) => setField('approvalNo', e.target.value)} />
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

                  {/* กลุ่ม 4: ข้อมูลกลุ่มรถ */}
                  <div>
                    <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-3">ข้อมูลการเงิน</p>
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

              

                </div>
              </CollapsibleSection>
            )}

            {/* ── Tab 2:  ── */}
          {activeTab === 'payment' && (
  <CollapsibleSection
    title="รายการสินค้า"
    subtitle="บันทึกตัวเลขถังและราคาขาย"
    icon={<TbReportMoney className="w-4 h-4" />}
    defaultOpen
  >
    <div className="flex justify-end gap-2 mb-3">
      <input
        ref={importExcelRef}
        type="file"
        accept=".xlsx,.xls"
        className="hidden"
        onChange={handleExcelImportChange}
      />
      <button
        type="button"
        onClick={() => importExcelRef.current?.click()}
        className="inline-flex items-center gap-1.5 px-4 py-2 border border-gray-300 bg-white text-gray-700 text-xs font-bold rounded-lg hover:bg-gray-50 transition-colors"
      >
        <TbFileText className="w-3 h-3" /> Import File
      </button>
      <button
        type="button"
        onClick={() =>
          setField('paymentItems', [
            ...paymentItems,
            {
              id: Date.now(),
              chassisNo: '',
              productCode: '',
              salePrice: 0,
              productValue: 0,
              vat: 0,
              salePriceIncVat: 0,
              vatRate: formData.vatRate ?? 7,
              remark: '',
              creditNote: '',
            },
          ])
        }
        className="inline-flex items-center gap-1.5 px-4 py-2 bg-gray-900 text-white text-xs font-bold rounded-lg hover:bg-gray-700 transition-colors"
      >
        <FaPlus className="w-3 h-3" /> เพิ่มรายการ
      </button>
    </div>

    <div className="overflow-x-auto rounded-xl border border-gray-200">
      <table className="w-full text-sm" style={{ minWidth: '900px' }}>
        <thead>
          <tr className="bg-gray-50 border-b border-gray-200">
            {[
              'เลขตัวถัง',
              'รหัสสินค้า',
              'ราคาขาย',
              'มูลค่าสินค้า',
              'ภาษีมูลค่าเพิ่ม',
              'ราคาขายรวมภาษี',
              'อัตราภาษี (%)',
              'หมายเหตุ',
              'ใบลดหนี้',
              '',
            ].map((h) => (
              <th
                key={h}
                className="px-3 py-3 text-left text-xs font-bold text-gray-400 tracking-wide uppercase whitespace-nowrap"
              >
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-50">
          {(formData.paymentItems ?? []).map((row: any, idx: number) => {
            const vatRate = row.vatRate ?? formData.vatRate ?? 7;
            const salePrice = Number(row.salePrice) || 0;
            const productValue =
              formData.vatType === 'include'
                ? Math.round((salePrice / (1 + vatRate / 100)) * 100) / 100
                : salePrice;
            const vat = Math.round((productValue * vatRate) / 100 * 100) / 100;
            const salePriceIncVat =
              formData.vatType === 'include'
                ? salePrice
                : Math.round((salePrice + vat) * 100) / 100;

            return (
              <tr key={row.id} className="hover:bg-gray-50/60 group transition-colors">
                {/* เลขตัวถัง */}
                <td className="px-3 py-2">
                  <input
                    type="text"
                    className={inputCls}
                    style={{ minWidth: '130px' }}
                    placeholder="เลขตัวถัง..."
                    value={row.chassisNo ?? ''}
                    onChange={(e) =>
                      setField(
                        'paymentItems',
                        (formData.paymentItems ?? []).map((item: any, i: number) =>
                          i === idx ? { ...item, chassisNo: e.target.value } : item,
                        ),
                      )
                    }
                  />
                </td>
                {/* รหัสสินค้า */}
                <td className="px-3 py-2">
                  <input
                    type="text"
                    className={inputCls}
                    style={{ minWidth: '110px' }}
                    placeholder="รหัสสินค้า..."
                    value={row.productCode ?? ''}
                    onChange={(e) =>
                      setField(
                        'paymentItems',
                        (formData.paymentItems ?? []).map((item: any, i: number) =>
                          i === idx ? { ...item, productCode: e.target.value } : item,
                        ),
                      )
                    }
                  />
                </td>
                {/* ราคาขาย */}
                <td className="px-3 py-2">
                  <input
                    type="number"
                    min={0}
                    className={`${inputCls} text-right`}
                    style={{ minWidth: '110px' }}
                    value={row.salePrice ?? 0}
                    onChange={(e) =>
                      setField(
                        'paymentItems',
                        (formData.paymentItems ?? []).map((item: any, i: number) =>
                          i === idx
                            ? { ...item, salePrice: Number(e.target.value) || 0 }
                            : item,
                        ),
                      )
                    }
                  />
                </td>
                {/* มูลค่าสินค้า (คำนวณ) */}
                <td className="px-3 py-2">
                  <div
                    className={`${readOnlyCls} text-right tabular-nums`}
                    style={{ minWidth: '110px' }}
                  >
                    {productValue.toLocaleString('th-TH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </div>
                </td>
                {/* ภาษีมูลค่าเพิ่ม (คำนวณ) */}
                <td className="px-3 py-2">
                  <div
                    className={`${readOnlyCls} text-right tabular-nums`}
                    style={{ minWidth: '100px' }}
                  >
                    {vat.toLocaleString('th-TH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </div>
                </td>
                {/* ราคาขายรวมภาษี (คำนวณ) */}
                <td className="px-3 py-2">
                  <div
                    className={`${readOnlyCls} text-right tabular-nums font-bold text-gray-700`}
                    style={{ minWidth: '120px' }}
                  >
                    {salePriceIncVat.toLocaleString('th-TH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </div>
                </td>
                {/* อัตราภาษี */}
                <td className="px-3 py-2">
                  <input
                    type="number"
                    min={0}
                    max={100}
                    className={`${inputCls} text-right`}
                    style={{ minWidth: '80px' }}
                    value={row.vatRate ?? formData.vatRate ?? 7}
                    onChange={(e) =>
                      setField(
                        'paymentItems',
                        (formData.paymentItems ?? []).map((item: any, i: number) =>
                          i === idx
                            ? { ...item, vatRate: Number(e.target.value) || 0 }
                            : item,
                        ),
                      )
                    }
                  />
                </td>
                {/* หมายเหตุ */}
                <td className="px-3 py-2">
                  <input
                    type="text"
                    className={inputCls}
                    style={{ minWidth: '120px' }}
                    placeholder="หมายเหตุ..."
                    value={row.remark ?? ''}
                    onChange={(e) =>
                      setField(
                        'paymentItems',
                        (formData.paymentItems ?? []).map((item: any, i: number) =>
                          i === idx ? { ...item, remark: e.target.value } : item,
                        ),
                      )
                    }
                  />
                </td>
                {/* ใบลดหนี้ */}
                <td className="px-3 py-2">
                  <input
                    type="text"
                    className={inputCls}
                    style={{ minWidth: '110px' }}
                    placeholder="เลขที่ใบลดหนี้..."
                    value={row.creditNote ?? ''}
                    onChange={(e) =>
                      setField(
                        'paymentItems',
                        (formData.paymentItems ?? []).map((item: any, i: number) =>
                          i === idx ? { ...item, creditNote: e.target.value } : item,
                        ),
                      )
                    }
                  />
                </td>
                {/* ลบ */}
                <td className="px-3 py-2">
                  <button
                    type="button"
                    onClick={() =>
                      setField(
                        'paymentItems',
                        (formData.paymentItems ?? []).filter((_: any, i: number) => i !== idx),
                      )
                    }
                    className="opacity-0 group-hover:opacity-100 p-1.5 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 transition-all"
                  >
                    <FaTrash className="w-3.5 h-3.5" />
                  </button>
                </td>
              </tr>
            );
          })
          }
        </tbody>
      </table>
    </div>

    {/* ── Summary Footer ── */}
    {(() => {
      const rows: any[] = formData.paymentItems ?? [];
      const totalSalePrice = rows.reduce((s, r) => s + (Number(r.salePrice) || 0), 0);
      const vatRate = formData.vatRate ?? 7;
      const totalProductValue =
        formData.vatType === 'include'
          ? Math.round((totalSalePrice / (1 + vatRate / 100)) * 100) / 100
          : totalSalePrice;
      const totalVat = Math.round(totalProductValue * vatRate / 100 * 100) / 100;
      const totalIncVat =
        formData.vatType === 'include'
          ? totalSalePrice
          : Math.round((totalSalePrice + totalVat) * 100) / 100;

      const fmt = (n: number) =>
        n.toLocaleString('th-TH', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

      const summaryFields = [
        { label: 'เลขที่ใบกำกับ',     value: formData.taxInvoiceNo ?? '-',         isInput: true,  field: 'taxInvoiceNo' },
        { label: 'วันที่ใบกำกับ',      value: formData.taxInvoiceDate ?? '',         isInput: true,  field: 'taxInvoiceDate', type: 'date' },
        { label: 'รวมราคาขาย',         value: `฿${fmt(totalSalePrice)}`,             isInput: false },
        { label: 'มูลค่าสินค้า',       value: `฿${fmt(totalProductValue)}`,          isInput: false },
        { label: 'ภาษีมูลค่าเพิ่ม',    value: `฿${fmt(totalVat)}`,                   isInput: false },
        { label: 'ชำระแล้ว',           value: formData.paidAmount != null ? `฿${fmt(Number(formData.paidAmount))}` : '฿0.00', isInput: true, field: 'paidAmount', type: 'number' },
      ];

      return (
        <div className="mt-4 rounded-xl border border-gray-200 bg-gray-50 px-5 py-4">
          <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-3">สรุปรายการ</p>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-x-5 gap-y-3">
            {summaryFields.map((sf) => (
              <div key={sf.label}>
                <p className="text-xs font-bold text-gray-500 mb-1">{sf.label}</p>
                {sf.isInput ? (
                  <input
                    type={sf.type ?? 'text'}
                    className={inputCls}
                    value={sf.value.startsWith('฿') ? String(formData[sf.field as keyof typeof formData] ?? '') : sf.value}
                    placeholder={sf.label}
                    onChange={(e) => setField(sf.field as any, sf.type === 'number' ? Number(e.target.value) || 0 : e.target.value)}
                  />
                ) : (
                  <div className={`${readOnlyCls} text-right tabular-nums font-bold text-gray-700`}>
                    {sf.value}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      );
    })()}

    <p className="mt-3 text-xs text-gray-400 text-center">
      ⚠️ โปรดตรวจสอบรายการที่ต้องเก็บเงินจากลูกค้าก่อนบันทึก หลังจากบันทึกการขายแล้วจะไม่สามารถแก้ไขได้
    </p>
  </CollapsibleSection>
)}

            {/* ── Tab 3: บันทึกเพิ่มเติม ── */}
            {activeTab === 'notes' && (
              <CollapsibleSection
                title="บันทึกเพิ่มเติม"
                subtitle="ข้อมูลเพิ่มเติมเกี่ยวกับการขาย เช่น บันทึกการติดต่อกับลูกค้า หรือหมายเหตุอื่นๆ"
                icon={<TbFileText className="w-4 h-4" />}
                defaultOpen
              >
                <div className="space-y-4">
 <Field label="ยอดเงินตามใบลดหนี้">
                        <input type="number" className={inputCls} value={formData.creditNoteAmount ?? 0} onChange={(e) => setField('creditNoteAmount', Number(e.target.value))} />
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

                  <Field label="หมายเหตุอื่นๆ">
                    <textarea
                      className={`${inputCls} h-24 resize-none`}
                      placeholder="หมายเหตุอื่นๆ..."
                      value={formData.otherNotes ?? ''}
                      onChange={(e) => setField('otherNotes', e.target.value)}
                    />
                  </Field>
                </div>
              </CollapsibleSection>
            )}

          </div>

          {/* Bottom Action Bar */}
          <div className="bg-gray-100 px-6 py-4 border-t border-gray-200 flex flex-wrap gap-2 justify-between shrink-0">
            <div className="flex items-center gap-2">
              <button type="button" className="w-10 h-10 border border-gray-300 rounded-lg hover:bg-white bg-gray-50 flex items-center justify-center transition-colors">
                <TbPrinter className="text-gray-600 w-5 h-5"/>
              </button>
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
