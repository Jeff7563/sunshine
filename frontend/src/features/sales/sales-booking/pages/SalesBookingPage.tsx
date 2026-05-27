import { useState } from 'react';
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
import { InquiryButton, SearchBar, ScrollToTop, LookupModal } from '../../../stock/components';
import { formatDate } from '../../../stock/utils/formatDate';
import { usePagination } from '../../../stock/hooks/usePagination';
import { DashboardMainTable, StatusBadge, SummaryCard, FeatureCard } from '@/components/data-display';
import { PageTitle, BodyText, SectionTitle } from '@/components/data-display/Typography';
import { ActionSpeedDial, FormField as Field, FormSection, InputField, LookupField, Button } from '@/components';
import { StickyFormHeader } from '@/components/layout';
import { SubNavbar, LineTabs } from '@/components/navigation';
import type { SalesBookingFormData, SalesAccessoryItem } from '../../types';
import { useNavigate } from 'react-router-dom';
import {
  WAREHOUSE_OPTIONS,
  PRODUCT_TYPE_OPTIONS,
  VEHICLE_STATUS_OPTIONS,
  VEHICLE_BRAND_OPTIONS,
  VEHICLE_MODEL_OPTIONS,
  VEHICLE_STYLE_OPTIONS,
  VEHICLE_SIZE_OPTIONS,
  PREFIX_OPTIONS,
  emptyAccessory,
  emptyCustomerDetailMockup,
  emptyForm,
  type CustomerDetailMockup,
} from './SalesBookingPage.mock';
import {
  generateMockBookingCode,
} from './SalesBookingPage.helpers';


// ─── Empty States ──────────────────────────────────────────────────────────────

const SalesBookingPage = () => {
  const navigate = useNavigate()
  const { items, filteredItems, searchTerm, setSearchTerm, addItem, updateItem, deleteItem, completeItem } = useSalesBooking();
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
    variant: false, po: false,
  });
  const setModalOpen = (key: keyof typeof modals, open: boolean) =>
    setModals(prev => ({ ...prev, [key]: open }));

  const activeBranches = branches.filter((b) => b.is_active);

  // Using filteredItems directly from useSalesBooking hook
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
      sale_date: item.sale_date, sale_price: item.sale_price, discount: item.discount,
      net_price: item.net_price, payment_type: item.payment_type, finance_amount: item.finance_amount,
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
          <div>
            <div className="flex flex-col h-full bg-white">

              {/* ── Sticky Top Bar ── */}
              <StickyFormHeader
                title="บันทึกการจอง"
                icon={TbReceipt}
                onBack={() => setViewMode('dashboard')}
                onSave={handleSubmit}
                onNew={() => handleNew(false)}
                recorderName={(formData as any).created_by || '-'}
                recordDate={formData.booking_date || formatDate(new Date().toISOString())}
                docNo={formData.booking_code || '--'}
                docLabel="Booking No."
                saveLabel="บันทึกการจอง"
                leftActions={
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
                  />
                }
              />

              {/* ── Tab Bar ── */}
              <LineTabs
                tabs={[
                  { id: 'booker', label: 'รายละเอียดผู้จอง' },
                  { id: 'vehicle', label: 'อุปกรณ์ & ของแถม', badge: formData.accessories.length || undefined },
                  { id: 'datacar', label: 'รายละเอียดตัวรถ' }
                ]}
                activeTab={activeTab}
                onChange={(val) => setActiveTab(val)}
                rightContent={
                  <span className="px-3 py-1 bg-orange-50 border border-orange-100 rounded-lg text-sm font-semibold text-orange-600 uppercase tracking-widest italic">
                    {editingId ? `View Mode / ${formData.booking_code}` : 'New Transaction'}
                  </span>
                }
              />

              {/* ── Tab Content ── */}
              <div className="flex-1 min-h-0 bg-transparent p-8 space-y-4">

                {/* ── Tab: ผู้จอง ── */}
                {activeTab === 'booker' && (
                  <div className="space-y-4">
                      <FormSection title="ข้อมูลการจอง" showDivider={false}>
                        <Field label="จองโดยสาขา" required>
                          <LookupField
                            value={activeBranches.find((b) => b.branch_id === formData.branch_id)?.branch_name ?? ''}
                            placeholder="เลือกสาขา"
                            onClick={() => setModalOpen('branch', true)}
                          />
                        </Field>
                        <Field label="เลขที่ใบจอง" required>
                          <InputField hideLabel disabled value={formData.booking_code} placeholder="18RV-2605000001" />
                        </Field>
                        <Field label="วันที่รับจอง" required>
                          <InputField hideLabel type="date" value={formData.booking_date} onChange={(e) => set({ booking_date: e.target.value })} />
                        </Field>

                        {/* รหัสลูกค้า (มีปุ่มพิเศษ) */}
                        <div className="flex flex-col gap-1.5">
                          <div className="flex items-center justify-between">
                            <label className="text-sm font-bold text-gray-700 block cursor-pointer">รหัสลูกค้า</label>
                            <button
                              type="button"
                              onClick={() => navigate('parameters/setup-sell/customer-profile')}
                              className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md border border-green-200 bg-green-50 text-green-600 text-[10px] font-semibold hover:bg-green-100 transition-colors"
                            >
                              <TbUser className="w-3 h-3" />
                              จัดการข้อมูลลูกค้า
                            </button>
                          </div>
                          <LookupField
                            value={formData.customer_id}
                            placeholder="เลือกลูกค้า"
                            onClick={() => setModalOpen('customer', true)}
                          />
                        </div>

                        <Field label="เลขที่ใบเสนอราคา">
                          <LookupField
                            value={formData.quotation_no}
                            placeholder="เลือกใบเสนอราคา"
                            onClick={() => setModalOpen('quotation', true)}
                          />
                        </Field>
                        <Field label="เลขที่ใบอนุมัติสินเชื่อ">
                          <LookupField
                            value={formData.credit_approval_no}
                            placeholder="เลือกใบอนุมัติสินเชื่อ"
                            onClick={() => setModalOpen('creditApproval', true)}
                          />
                        </Field>
                      </FormSection>

                      <FormSection title="ข้อมูลผู้จอง">
                        <Field label="คำนำหน้า" required>
                          <LookupField
                            value={formData.prefix}
                            placeholder="เลือกคำนำหน้า"
                            onClick={() => setModalOpen('prefix', true)}
                          />
                        </Field>
                        <Field label="ชื่อจริง" required>
                          <InputField hideLabel value={formData.first_name} onChange={(e) => set({ first_name: e.target.value })} placeholder="ชื่อจริง" />
                        </Field>

                        {/* นามสกุล (มีปุ่มพิเศษ) */}
                        <div className="flex flex-col gap-1.5">
                          <div className="flex items-center justify-between">
                            <label className="text-sm font-bold text-gray-700 block cursor-pointer">นามสกุล <span className="text-rose-500 ml-1">*</span></label>
                            <button
                              type="button"
                              onClick={openCustomerDetailPopup}
                              className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md border border-indigo-200 bg-indigo-50 text-indigo-600 text-[10px] font-semibold hover:bg-indigo-100 transition-colors"
                            >
                              <TbUser className="w-3 h-3" />
                              รายละเอียดผู้จอง
                            </button>
                          </div>
                          <InputField hideLabel value={formData.last_name} onChange={(e) => set({ last_name: e.target.value })} placeholder="นามสกุล" />
                        </div>

                        <Field label="รหัสผู้รับจอง">
                          <LookupField
                            value={formData.booker_code}
                            placeholder="เลือกผู้รับจอง"
                            onClick={() => setModalOpen('booker', true)}
                          />
                        </Field>
                        <Field label="รหัสพนักงานขาย">
                          <LookupField
                            value={formData.salesperson_code}
                            placeholder="เลือกพนักงานขาย"
                            onClick={() => setModalOpen('salesperson', true)}
                          />
                        </Field>
                        <Field label="อัตราภาษี (%)">
                          <InputField hideLabel type="number" value={formData.tax_rate} onChange={(e) => set({ tax_rate: Number(e.target.value) })} min={0} max={100} step={0.5} />
                        </Field>
                      </FormSection>

                      <FormSection title="ข้อมูลทางการเงิน">
                        <Field label="เลขที่ใบกำกับ"><InputField hideLabel value={formData.invoice_no} disabled placeholder="เลขที่ใบกำกับ" /></Field>
                        <Field label="วันที่ใบกำกับ"><InputField hideLabel value={formData.invoice_date} disabled placeholder="วันที่ใบกำกับ" /></Field>
                        <Field label="เลขที่คืนเงินมัดจำ"><InputField hideLabel value={formData.refund_number} disabled placeholder="เลขที่คืนเงินมัดจำ" /></Field>
                        <Field label="วันที่คืนเงินมัดจำ"><InputField hideLabel value={formData.deposit_refund_date} disabled placeholder="วันที่คืนเงินมัดจำ" /></Field>
                        <Field label="เลขที่ใบลดจองหนี้"><InputField hideLabel value={formData.debt_reduction_number} disabled placeholder="เลขที่ใบลดจองหนี้" /></Field>
                        <Field label="วันที่ลดจองหนี้"><InputField hideLabel value={formData.debt_reduction_date} disabled placeholder="วันที่ลดจองหนี้" /></Field>
                      </FormSection>
                  </div>
                )}

                {/* ── Tab: อุปกรณ์ & ของแถม ── */}
                {activeTab === 'vehicle' && (
                  <div>
                      {/* ── Add Form ── */}
                      <div className="bg-gray-50 rounded-xl p-4 mb-4 border border-gray-100">
                        <div className="flex flex-wrap items-end gap-3">
                          <div className="flex-1 min-w-[200px]">
                            <InputField
                              label="รหัสอุปกรณ์"
                              value={newAcc.code}
                              onChange={(e) => setNewAcc({ ...newAcc, code: e.target.value })}
                              placeholder="กรอกรหัส"
                              wrapperClass="w-full"
                            />
                          </div>
                          
                          <div className="flex-2 min-w-[300px]">
                            <InputField
                              label="ชื่ออุปกรณ์"
                              value={newAcc.name}
                              onChange={(e) => setNewAcc({ ...newAcc, name: e.target.value })}
                              placeholder="ชื่ออุปกรณ์"
                              wrapperClass="w-full"
                            />
                          </div>

                          <div className="w-32 shrink-0">
                            <Field label="ของแถม">
                              <select
                                value={newAcc.is_gift}
                                onChange={(e) => setNewAcc({ ...newAcc, is_gift: e.target.value as 'Y' | 'N' })}
                                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-orange-500 focus:ring-2 focus:ring-orange-500/10 text-sm font-normal text-gray-800 outline-none transition-all bg-white hover:bg-gray-50/30"
                              >
                                <option value="N">ไม่ใช่</option>
                                <option value="Y">ใช่</option>
                              </select>
                            </Field>
                          </div>

                          <div className="w-20 shrink-0">
                            <InputField
                              label="จำนวน"
                              type="number"
                              value={newAcc.quantity}
                              min={1}
                              onChange={(e) => setNewAcc({ ...newAcc, quantity: Number(e.target.value) })}
                            />
                          </div>

                          <div className="w-28 shrink-0">
                            <InputField
                              label="ราคา/หน่วย"
                              type="number"
                              value={newAcc.unit_price}
                              min={0}
                              onChange={(e) => setNewAcc({ ...newAcc, unit_price: Number(e.target.value) })}
                            />
                          </div>

                          <div className="w-24 shrink-0">
                            <InputField
                              label="ส่วนลด"
                              type="number"
                              value={newAcc.discount}
                              min={0}
                              onChange={(e) => setNewAcc({ ...newAcc, discount: Number(e.target.value) })}
                            />
                          </div>

                          <div className="w-28 shrink-0">
                            <InputField
                              label="ยอดรวม"
                              type="number"
                              value={newAcc.quantity * newAcc.unit_price - newAcc.discount}
                              disabled
                            />
                          </div>
                        </div>

                        {/* Buttons */}
                        <div className="flex gap-2 mt-3 pt-3 border-t border-gray-200">
                          <Button
                            variant="primary"
                            icon={FaPlus}
                            onClick={() => addAccessory('internal')}
                          >
                            เพิ่มรายการภายใน
                          </Button>
                          <Button
                            variant="outline"
                            icon={FaPlus}
                            onClick={() => addAccessory('external')}
                          >
                            เพิ่มรายการภายนอก
                          </Button>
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
                  </div>
                )}

                {/* ── Tab: รายละเอียดรถ ── */}
                {activeTab === 'datacar' && (
                  <div>
                      <FormSection title="การระบุตัวรถ" showDivider={false}>
                        <div className="flex flex-col gap-1.5">
                          <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide px-0.5">เลือกเลขตัวถัง</label>
                          <LookupField value={formData.variant} placeholder="เลขถังรถ" onClick={() => setModalOpen('variant', true)} />
                          <p className="text-[10px] text-gray-400 mt-1 leading-relaxed">กรณีจองใหม่และระบุเลขถัง ระบบจะ Popup มาแสดงให้เอง</p>
                        </div>
                        <Field label="ระบุจาก PO">
                          <LookupField value={formData.po_no} placeholder="เลขที่ใบสั่งซื้อ" onClick={() => setModalOpen('po', true)} />
                        </Field>
                        <div></div>
                        <Field label="เลขถัง"><InputField hideLabel value={formData.variant} onChange={(e) => set({ variant: e.target.value })} placeholder="เลขถังรถ" /></Field>
                        <Field label="รหัสคลังสินค้า"><InputField hideLabel value={formData.warehouse_code} disabled placeholder="" /></Field>
                      </FormSection>

                      <FormSection title="การระบุตัวรถ">
                        {/*  เลือกยี่ห้อ-รุ่น-แบบ-สี-ขนาด-สถานะ (มีปุ่มพิเศษ) */}
                        <div className="flex flex-col gap-1.5">
                          <div className="flex items-center justify-between">
                            <label className="text-sm font-bold text-gray-700 block cursor-pointer">ประเภทสินค้า</label>
                            <button
                              type="button"
                              onClick={openCustomerDetailPopup} //ยังไม่ทำ popup ตัวนี้
                              className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md border border-orange-200 bg-orange-50 text-orange-600 text-[10px] font-semibold hover:bg-orange-100 transition-colors"
                            >
                              <TbCar className="w-3 h-3" />
                              เลือกยี่ห้อ-รุ่น-แบบ-สี-ขนาด-สถานะ
                            </button>
                          </div>
                          <LookupField value={PRODUCT_TYPE_OPTIONS.find((p) => p.code === formData.product_type)?.name ?? ''}
                            placeholder="เลือกประเภท" onClick={() => setModalOpen('productType', true)} />
                        </div>
                        <Field label="ยี่ห้อ">
                          <LookupField value={VEHICLE_BRAND_OPTIONS.find((p) => p.code === formData.vehicle_brand)?.name ?? ''} placeholder="เลือกยี่ห้อ" onClick={() => setModalOpen('vehicleBrand', true)} />
                        </Field>
                        <Field label="รุ่น">
                          <LookupField value={VEHICLE_MODEL_OPTIONS.find((p) => p.code === formData.vehicle_model)?.name ?? ''} placeholder="เลือกรุ่น" onClick={() => setModalOpen('vehicleModel', true)} />
                        </Field>
                        <Field label="แบบ">
                          <LookupField value={VEHICLE_STYLE_OPTIONS.find((p) => p.code === formData.vehicle_style)?.name ?? ''} placeholder="เลือกแบบ" onClick={() => setModalOpen('vehicleStyle', true)} />
                        </Field>
                        <Field label="สี">
                          <LookupField value={formData.color} placeholder="เลือกสี" onClick={() => setModalOpen('color', true)} />
                        </Field>
                        <Field label="ขนาด (cc)">
                          <LookupField value={VEHICLE_SIZE_OPTIONS.find((p) => p.code === formData.size)?.name ?? ''} placeholder="เลือกขนาด" onClick={() => setModalOpen('size', true)} />
                        </Field>
                        <Field label="สถานะ">
                          <LookupField value={VEHICLE_STATUS_OPTIONS.find((s) => s.code === formData.vehicle_status)?.name ?? ''} placeholder="เลือกสถานะ" onClick={() => setModalOpen('vehicleStatus', true)} />
                        </Field>
                      </FormSection>

                      <FormSection title="ราคามาตรฐาน">
                        <Field label="ราคารถมาตรฐาน"><InputField hideLabel type="number" value={formData.vehicle_price} min={0} onChange={(e) => set({ vehicle_price: Number(e.target.value) })} /></Field>
                        <Field label="ราคาอุปกรณ์"><InputField hideLabel type="number" value={accessoryTotal} disabled /></Field>
                        <Field label="ส่วนลดเงินสด"><InputField hideLabel type="number" value={accessoryTotal} disabled /></Field>
                        <Field label="ราคาขาย+อุปกรณ์รวมภาษี"><InputField hideLabel type="number" value={formData.total_price} onChange={(e) => set({ total_price: Number(e.target.value) })} /></Field>
                        <Field label="เงินจองรวมภาษี"><InputField hideLabel type="number" value={formData.total_price_vat} onChange={(e) => set({ total_price_vat: Number(e.target.value) })} /></Field>
                        <Field label="ยอดคงเหลือ"><InputField hideLabel type="number" value={grandTotal} disabled /></Field>
                      </FormSection>

                      <FormSection title="วันที่นัดรับรถและยอดค้างชำระ">
                        <Field label="วันนัดรับรถ"><InputField hideLabel type="date" value={formData.booking_date} onChange={(e) => set({ booking_date: e.target.value })} /></Field>
                        <Field label="วันรับรถจริง"><InputField hideLabel type="text" value={formData.booking_date_succeed} disabled placeholder=" " /></Field>
                        <div></div>
                        <Field label="ชำระเงินจองแล้ว"><InputField hideLabel type="number" value={grandTotal * 0.1} disabled /></Field>
                        <Field label="ยอดค้างชำระ"><InputField hideLabel type="number" value={grandTotal - grandTotal * 0.1} disabled /></Field>
                      </FormSection>

                      <FormSection title="ข้อมูลเพิ่มเติม">
                        <Field label="หมายเหตุ" colSpan={3}>
                          <textarea
                            value={formData.remark}
                            onChange={(e) => set({ remark: e.target.value })}
                            rows={3}
                            placeholder="ระบุหมายเหตุเพิ่มเติม (ถ้ามี)"
                            className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-orange-500 focus:ring-2 focus:ring-orange-500/10 text-sm font-normal text-gray-800 outline-none transition-all placeholder:text-gray-300 bg-white hover:bg-gray-50/30"
                          />
                        </Field>
                      </FormSection>
                  </div>
                )}
              </div>
            </div>
          </div>
        );
      default:
        return (
          <div className="space-y-6 p-8">

            {/* ── Header & Quick Actions ── */}
            <section className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-orange-50 rounded-lg border border-orange-100 text-orange-500 shadow-sm">
                  <TbReceipt size={22} />
                </div>
                <div>
                  <PageTitle>การจัดการบันทึกการจอง</PageTitle>
                </div>
              </div>
              <SectionTitle className="pt-2 px-1">รายการบันทึกด่วน</SectionTitle>
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
                <FeatureCard
                  icon={MdOutlineBookmarkAdd}
                  title="บันทึกการจองใหม่"
                  description="สร้างใบจองใหม่ ระบุข้อมูลลูกค้า รายละเอียดอุปกรณ์และของแถม รายละเอียดรถ"
                  variant="accent"
                  onClick={() => handleNew(true)}
                />
              </div>
            </section>

            {/* ── Summary Cards ── */}
            <section className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
              <SummaryCard
                icon={TbReceipt}
                label="Total Bookings"
                value={filteredItems.length}
                unit="รายการ"
                color="blue"
              />
              <SummaryCard
                icon={TbReceipt}
                label="มูลค่ารวม"
                value={filteredItems.reduce((s, i) => s + (i.grand_total ?? 0), 0).toLocaleString()}
                unit="บาท"
                color="gray"
              />
              <SummaryCard
                icon={TbReceipt}
                label="COMPLETED / เสร็จสิ้น"
                value={filteredItems.filter(i => i.status === 'completed').length}
                unit="รายการ"
                color="emerald"
              />
              <SummaryCard
                icon={TbReceipt}
                label="PROCESSING / รอดำเนินการ"
                value={filteredItems.filter(i => i.status === 'pending').length}
                unit="รายการ"
                color="amber"
              />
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
        actions={['tax_invoice', 'print_booking']}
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
