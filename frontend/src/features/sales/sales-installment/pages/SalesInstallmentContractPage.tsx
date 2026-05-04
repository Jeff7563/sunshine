import { useEffect, useState, useMemo } from 'react';
import {
  FaPlus, FaTrash, FaPencil, FaCircleCheck, FaChevronDown, FaArrowLeft, FaFloppyDisk,
} from 'react-icons/fa6';
import { FaTimes } from 'react-icons/fa';
import {
  TbReceipt2, TbUser, TbCar, TbFileText, TbTools, TbGift,
  TbCreditCard, TbBuildingBank,
  TbFile,
  TbFile3D,
  TbReportMoney,
  TbUserCircle,
  TbCalendarSearch,
} from 'react-icons/tb';
import { MdOutlinePostAdd } from 'react-icons/md';
import Swal from 'sweetalert2';

import { useSalesInstallmentContract } from '../hook/useSalesInstallmentContract';
import { useSetupBranch } from '../../../parameters/setup-branch/hooks/useSetupBranch';
import { InquiryButton, SearchBar } from '../../../stock/components';
import { Pagination, LookupModal, LookupField, PageHeader, ScrollToTop } from '../../../stock/components';
import { formatDate } from '../../../stock/utils/formatDate';
import { usePagination } from '../../../stock/hooks/usePagination';

import type {
  SalesInstallmentContractFormData,
  SalesAccessoryItem,
  SalesInstallmentCollateral,
  SalesInstallmentGuarantor,
} from '../type';

let _gid = 1;
let _cid = 1;

const thCls =
  'py-2.5 px-4 text-left text-[11px] font-bold uppercase tracking-wider text-gray-400 border-b border-gray-100 bg-gray-50/80';
const tdCls = 'py-1.5 px-4 text-sm text-gray-700 border-b border-gray-50';
const inlineInput =
  'h-[26px] w-full rounded-lg border border-transparent bg-transparent px-1.5 text-sm text-gray-700 outline-none focus:border-accent-200 focus:bg-accent-50/30 placeholder:text-gray-300 transition';
const tableActionBtn =
  'h-8 rounded-xl border border-gray-200 bg-white px-4 text-[12px] font-bold text-gray-600 hover:bg-gray-50 active:scale-[0.98] transition-all whitespace-nowrap disabled:opacity-40 disabled:cursor-not-allowed';

const SectionLabel = ({ children }: { children: React.ReactNode }) => (
  <p className="mb-3 text-[11px] font-bold uppercase tracking-wider text-accent-500">{children}</p>
);

function TableRow<T extends { id: number }>({
  row, idx, selected, onSelect, columns, onChange,
}: {
  row: T;
  idx: number;
  selected: boolean;
  onSelect: () => void;
  columns: { key: keyof T; placeholder: string }[];
  onChange: (id: number, key: keyof T, val: string) => void;
}) {
  return (
    <tr
      onClick={onSelect}
      className={`cursor-pointer transition-colors ${selected ? 'bg-accent-50' : 'hover:bg-gray-50/80'}`}
    >
      <td className={tdCls + ' text-center text-xs text-gray-400'}>{idx + 1}</td>
      {columns.map((col) => (
        <td key={String(col.key)} className={tdCls}>
          <input
            value={String(row[col.key])}
            onChange={(e) => onChange(row.id, col.key, e.target.value)}
            onClick={(e) => e.stopPropagation()}
            className={inlineInput}
            placeholder={col.placeholder}
          />
        </td>
      ))}
    </tr>
  );
}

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

const FINANCE_COMPANY_OPTIONS = [
  { code: 'AEON', name: 'บริษัท อิออน ธนสิน' },
  { code: 'KBANK', name: 'ธนาคารกสิกรไทย' },
  { code: 'SCB', name: 'ธนาคารไทยพาณิชย์' },
  { code: 'BAY', name: 'ธนาคารกรุงศรีอยุธยา' },
  { code: 'TTB', name: 'ธนาคาร ทีทีบี' },
  { code: 'KTC', name: 'บัตรกรุงไทย KTC' },
  { code: 'OTHER', name: 'อื่นๆ' },
];

const LEASE_TERM_OPTIONS = [12, 18, 24, 36, 48, 60, 72].map((m) => ({
  code: String(m), name: `${m} งวด (${m / 12} ปี)`,
}));

// ─── Empty States ──────────────────────────────────────────────────────────────

const emptyForm: SalesInstallmentContractFormData = {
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
  delivery_date: '',
  actual_delivery_date: '',
  accessories: [],
  remark: '',
  vatType: 'exclusive',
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
  sales_district: '',
  sales_region: '',
  late_payment_grace_period: 0,
  late_payment_penalty_rate: 0,
  effective_interest_rate: 0,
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

const emptyAccessory: Omit<SalesAccessoryItem, 'id'> = {
  code: '',
  name: '',
  is_gift: 'N',
  quantity: 1,
  unit_price: 0,
  discount: 0,
  source: 'internal',
};

// ─── Types ─────────────────────────────────────────────────────────────────────

type ActiveTab = 'customer' | 'conditions' | 'vehicle' | 'accessories' | 'guarantees' | 'finance' | 'documents';
type ViewMode = 'dashboard' | 'contract_form';

// ─── Collapsible Section ───────────────────────────────────────────────────────

interface CollapsibleSectionProps {
  title: string;
  subtitle?: string;
  icon: React.ReactNode;
  badge?: string;
  defaultOpen?: boolean;
  children: React.ReactNode;
}

const CollapsibleSection = ({
  title, subtitle, icon, badge, defaultOpen = true, children,
}: CollapsibleSectionProps) => {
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
        <FaChevronDown
          className={`w-3.5 h-3.5 text-gray-400 transition-transform duration-200 ${open ? 'rotate-180' : ''}`}
        />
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

// ─── Main Component ────────────────────────────────────────────────────────────

const SalesInstallmentContractPage = () => {
  const { items, addItem, updateItem, deleteItem, completeItem } = useSalesInstallmentContract();
  const { items: branches } = useSetupBranch();

  // ── View mode (dashboard | contract_form) ──────────────────────────────────
  const [viewMode, setViewMode] = useState<ViewMode>('dashboard');
  const [activeTab, setActiveTab] = useState<ActiveTab>('customer');
  const [editingId, setEditingId] = useState<number | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [formData, setFormData] = useState<SalesInstallmentContractFormData>({ ...emptyForm });
  const [newAcc, setNewAcc] = useState<Omit<SalesAccessoryItem, 'id'>>({ ...emptyAccessory });
  const [selectedG, setSelectedG] = useState<number | null>(null);
  const [selectedC, setSelectedC] = useState<number | null>(null);
  const [guarantors, setGuarantors] = useState<SalesInstallmentGuarantor[]>([]);
  const [collaterals, setCollaterals] = useState<SalesInstallmentCollateral[]>([]);

  // Lookup modal states
  const [chassisModalOpen, setChassisModalOpen] = useState(false);
  const [branchModalOpen, setBranchModalOpen] = useState(false);
  const [customerModalOpen, setCustomerModalOpen] = useState(false);
  const [bookingModalOpen, setBookingModalOpen] = useState(false);
  const [quotationModalOpen, setQuotationModalOpen] = useState(false);
  const [creditApprovalModalOpen, setCreditApprovalModalOpen] = useState(false);
  const [prefixModalOpen, setPrefixModalOpen] = useState(false);
  const [salespersonModalOpen, setSalespersonModalOpen] = useState(false);
  const [financeStaffModalOpen, setFinanceStaffModalOpen] = useState(false);
  const [financeCompanyModalOpen, setFinanceCompanyModalOpen] = useState(false);
  const [leaseTermModalOpen, setLeaseTermModalOpen] = useState(false);
  const [productTypeModalOpen, setProductTypeModalOpen] = useState(false);
  const [vehicleStatusModalOpen, setVehicleStatusModalOpen] = useState(false);
  const [salesActivityModalOpen, setSalesActivityModalOpen] = useState(false);

  const activeBranches = branches.filter((b) => b.is_active);

  const filteredItems = useMemo(() => items.filter(
    (item) =>
      item.contract_no.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.first_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.last_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.salesperson_code.toLowerCase().includes(searchTerm.toLowerCase()),
  ), [items, searchTerm]);

  const { currentPage, pageSize, paginatedItems, totalItems, setCurrentPage, setPageSize } =
    usePagination(filteredItems);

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

  // ── Computed Totals ──────────────────────────────────────────────────────────
  const accessoryTotal = formData.accessories.reduce(
    (sum, a) => sum + (a.unit_price * a.quantity - a.discount), 0,
  );
  const vehicleNet = formData.vehicle_price - formData.vehicle_discount;
  const grandTotal = vehicleNet + accessoryTotal;
  const remainingAfterDown = grandTotal - formData.down_payment;
  const totalInterest = remainingAfterDown * (formData.interest_rate / 100) * (formData.lease_term_months / 12);
  const totalWithInterest = remainingAfterDown + totalInterest;
  const computedMonthly = formData.lease_term_months > 0
    ? totalWithInterest / formData.lease_term_months
    : 0;

  // ── Helpers ──────────────────────────────────────────────────────────────────
  const resetForm = () => {
    setFormData({ ...emptyForm });
    setNewAcc({ ...emptyAccessory });
    setGuarantors([]);
    setCollaterals([]);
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

  const removeAccessory = (id: number) =>
    setFormData((p) => ({ ...p, accessories: p.accessories.filter((a) => a.id !== id) }));

  const fireOnTop = (title: string, text: string, icon: 'warning' | 'success') =>
    Swal.fire({ title, text, icon });

  // ── Open New / Edit ───────────────────────────────────────────────────────────
  const openNew = (isQuick = false) => {
    const doNew = () => {
      resetForm();
      setActiveTab('customer');
      setViewMode('contract_form');
    };
    if (isQuick) { doNew(); return; }
    Swal.fire({
      title: 'เริ่มรายการใหม่?',
      text: 'ข้อมูลที่พิมพ์ค้างไว้จะถูกล้างทั้งหมด',
      icon: 'question',
      showCancelButton: true,
      confirmButtonText: 'ยืนยัน',
      cancelButtonText: 'ยกเลิก',
    }).then((r) => { if (r.isConfirmed) doNew(); });
  };

  const openEdit = (id: number) => {
    const item = items.find((i) => i.id === id);
    if (!item) return;
    setEditingId(id);
    const { id: _id, status, grand_total, ...rest } = item;
    setFormData(rest);
    setSelectedId(id);
    setActiveTab('customer');
    setViewMode('contract_form');
  };

  const handleSubmit = () => {
    if (!formData.contract_no || !formData.contract_date || !formData.branch_id) {
      fireOnTop('ข้อมูลไม่ครบ', 'กรุณากรอกข้อมูลให้ครบถ้วน', 'warning'); return;
    }
    if (!formData.first_name || !formData.last_name) {
      fireOnTop('ข้อมูลไม่ครบ', 'กรุณากรอกชื่อ-นามสกุลลูกค้า', 'warning'); return;
    }
    if (editingId) {
      updateItem(editingId, formData);
      fireOnTop('สำเร็จ', 'แก้ไขสัญญาเช่าซื้อเรียบร้อย', 'success');
    } else {
      addItem(formData);
      fireOnTop('สำเร็จ', 'บันทึกสัญญาเช่าซื้อเรียบร้อย', 'success');
    }
    setViewMode('dashboard');
  };

  const handleDelete = async (id: number) => {
    const r = await Swal.fire({
      title: 'ยืนยันการยกเลิก', text: 'ต้องการยกเลิกสัญญาเช่าซื้อนี้?', icon: 'warning',
      showCancelButton: true, confirmButtonColor: '#ef4444', cancelButtonColor: '#6b7280',
      confirmButtonText: 'ยกเลิกสัญญา', cancelButtonText: 'ไม่',
    });
    if (r.isConfirmed) { deleteItem(id); Swal.fire('ยกเลิกแล้ว', '', 'success'); }
  };

  const handleComplete = async (id: number) => {
    const r = await Swal.fire({
      title: 'ยืนยันการปิดสัญญา', text: 'ต้องการปิดสัญญาเช่าซื้อนี้?', icon: 'question',
      showCancelButton: true, confirmButtonColor: '#10b981', cancelButtonColor: '#6b7280',
      confirmButtonText: 'ปิดสัญญา', cancelButtonText: 'ยกเลิก',
    });
    if (r.isConfirmed) { completeItem(id); Swal.fire('สำเร็จ', 'ปิดสัญญาเช่าซื้อเรียบร้อย', 'success'); }
  };

  const addAccessory = (source: 'internal' | 'external') => {
    if (!newAcc.code || !newAcc.name) {
      Swal.fire('ข้อมูลไม่ครบ', 'กรุณากรอกรหัสและชื่ออุปกรณ์', 'warning'); return;
    }
    setFormData((p) => ({ ...p, accessories: [...p.accessories, { ...newAcc, id: Date.now(), source }] }));
    setNewAcc({ ...emptyAccessory });
  };

  // ── Inquiry Row Helpers ───────────────────────────────────────────────────────
  const inquiryRows = filteredItems.map((item) => ({
    ...item,
    contract_date_display: formatDate(item.contract_date),
    full_name: `${item.prefix}${item.first_name} ${item.last_name}`,
    vehicle_display: `${item.brand} ${item.model}`,
  }));

  // ── Lookup Data ───────────────────────────────────────────────────────────────
  const customerLookupData = Array.from(
    new Map(
      items.filter((i) => i.customer_id).map((i) => [
        i.customer_id,
        { customer_id: i.customer_id, full_name: `${i.prefix}${i.first_name} ${i.last_name}`, phone: i.phone },
      ]),
    ).values(),
  );
  const bookingLookupData = Array.from(new Set(items.map((i) => i.booking_no).filter(Boolean))).map((v) => ({ booking_no: v }));
  const quotationLookupData = Array.from(new Set(items.map((i) => i.quotation_no).filter(Boolean))).map((v) => ({ quotation_no: v }));
  const creditLookupData = Array.from(new Set(items.map((i) => i.credit_approval_no).filter(Boolean))).map((v) => ({ credit_approval_no: v }));
  const salespersonLookupData = Array.from(new Set(items.map((i) => i.salesperson_code).filter(Boolean))).map((v) => ({ salesperson_code: v }));
  const financeStaffLookupData = Array.from(new Set(items.map((i) => i.finance_staff_code).filter(Boolean))).map((v) => ({ finance_staff_code: v }));

  // ─── Tab definitions ──────────────────────────────────────────────────────────
  const tabs = [
    { key: 'customer',    icon: <TbUser className="w-4 h-4" />,         label: 'รายละเอียดผู้เช่าซื้อ/รถ' },
    { key: 'accessories', icon: <TbGift className="w-4 h-4" />,         label: 'อุปกรณ์ & ของแถม', count: formData.accessories.length },
    { key: 'conditions',  icon: <TbCar className="w-4 h-4" />,          label: 'เงื่อนไขการผ่อน' },
    { key: 'vehicle',     icon: <TbFile className="w-4 h-4" />,         label: 'รายละเอียดสัญญา' },
    { key: 'guarantees',  icon: <TbFile3D className="w-4 h-4" />,       label: 'การค้ำประกัน' },
    { key: 'finance',     icon: <TbBuildingBank className="w-4 h-4" />, label: 'สรุปการเก็บรับเงิน', badge: formData.finance_company || undefined },
    { key: 'documents',   icon: <TbFile className="w-4 h-4" />,         label: 'เอกสารทำสัญญา' },
  ] as const;

  // ─── Render content by viewMode ───────────────────────────────────────────────
  const renderContent = () => {
    switch (viewMode) {
      // ════════════════════════════════════════════════════════════════════════
      // CONTRACT FORM VIEW
      // ════════════════════════════════════════════════════════════════════════
      case 'contract_form':
        return (
          <div className="animate-in slide-in-from-bottom-4 duration-500">
            <div className="flex flex-col h-full bg-white">

              {/* ── Sticky Header ── */}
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
                      <div className="p-2 bg-accent-50 rounded-lg border border-accent-100 text-accent-600">
                        <TbReceipt2 size={18} />
                      </div>
                      <div>
                        <p className="text-sm font-black text-gray-800 leading-none">บันทึกสัญญาเช่าซื้อ</p>
                        <p className="text-[10px] text-gray-400 mt-0.5">Installment Contract</p>
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => openNew(false)}
                    className="whitespace-nowrap px-4 py-2 border border-blue-200 rounded-xl bg-blue-50/50 hover:bg-blue-100 text-[13px] font-semibold text-blue-700 flex items-center gap-2 transition-all active:scale-95"
                  >
                    <div className="w-5 h-5 rounded-md bg-blue-200 flex items-center justify-center font-semibold text-[10px] text-blue-700 shadow-sm">+</div>
                    เริ่มรายการใหม่
                  </button>

                  <InquiryButton
                    title="สอบถามสัญญาเช่าซื้อ"
                    columns={[
                      { key: 'contract_no', label: 'เลขที่สัญญา' },
                      { key: 'contract_date_display', label: 'วันที่ทำสัญญา' },
                      { key: 'full_name', label: 'ชื่อลูกค้า' },
                      { key: 'vehicle_display', label: 'รถ' },
                      { key: 'salesperson_code', label: 'พนักงานขาย' },
                    ]}
                    data={inquiryRows}
                    selectedRowId={selectedId}
                    selectOnRowClick
                    onSelect={(row) => openEdit(row.id as number)}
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

                {/* Meta info */}
                <div className="hidden xl:flex items-center gap-6 shrink-0 mx-4 px-6 py-2 bg-gray-50/30 rounded-2xl border border-gray-100/50 shadow-inner">
                  <div className="flex items-center gap-3">
                    <div className="p-1.5 bg-white rounded-lg border border-gray-100 text-gray-400 shadow-sm">
                      <TbUserCircle size={18} />
                    </div>
                    <div className="flex flex-col">
                      <span className="text-[10px] font-semibold text-gray-300 uppercase tracking-widest leading-none mb-0.5">ลูกค้า</span>
                      <span className="text-[12px] font-semibold text-gray-700">
                        {formData.first_name ? `${formData.prefix}${formData.first_name} ${formData.last_name}` : '-'}
                      </span>
                    </div>
                  </div>
                  <div className="w-px h-6 bg-gray-200/50" />
                  <div className="flex items-center gap-3">
                    <div className="p-1.5 bg-white rounded-lg border border-gray-100 text-gray-400 shadow-sm">
                      <TbCalendarSearch size={18} />
                    </div>
                    <div className="flex flex-col">
                      <span className="text-[10px] font-semibold text-gray-300 uppercase tracking-widest leading-none mb-0.5">วันที่ทำสัญญา</span>
                      <span className="text-[12px] font-semibold text-gray-700">{formData.contract_date || '-'}</span>
                    </div>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-2">
                  <div className="hidden lg:flex flex-col items-end mr-2">
                    <span className="text-[10px] font-semibold text-gray-400 uppercase tracking-widest leading-none">Contract No.</span>
                    <span className="text-[14px] font-medium text-gray-700 tracking-tight leading-none mt-1">{formData.contract_no || '--'}</span>
                  </div>
                  <div className="w-px h-6 bg-gray-200 mx-2" />
                  <button
                    type="button"
                    onClick={handleSubmit}
                    className="whitespace-nowrap px-8 py-2.5 bg-emerald-600 text-white rounded-xl hover:bg-emerald-700 text-[13px] font-medium flex items-center gap-2 transition-all active:scale-95 border border-emerald-500"
                  >
                    <FaFloppyDisk className="w-4 h-4" /> บันทึกสัญญา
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
              <div className="sticky top-[73px] z-40 flex border-b border-gray-100 bg-white px-8 pt-2 shrink-0 overflow-x-auto scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-transparent">
                <div className="flex shrink-0">
                  {tabs.map((tab) => (
                    <button
                      key={tab.key}
                      onClick={() => setActiveTab(tab.key as ActiveTab)}
                      className={`flex items-center gap-2 px-5 py-3.5 text-sm font-bold transition-all border-b-2 rounded-t-lg whitespace-nowrap ${
                        activeTab === tab.key
                          ? 'border-accent-500 bg-accent-50/80 text-accent-700'
                          : 'border-transparent text-gray-500 hover:text-gray-700 hover:bg-gray-50'
                      }`}
                    >
                      {tab.icon} {tab.label}
                      {'count' in tab && tab.count > 0 && (
                        <span className="bg-accent-500 font-black text-white text-[10px] rounded px-1.5 py-0.5 shadow-sm">
                          {tab.count}
                        </span>
                      )}
                      {'badge' in tab && tab.badge && (
                        <span className="bg-blue-100 text-blue-600 text-[10px] font-bold rounded px-1.5 py-0.5">
                          {tab.badge}
                        </span>
                      )}
                    </button>
                  ))}
                </div>
                <div className="flex-1" />
                <div className="flex items-center px-4 shrink-0">
                  <span className="px-3 py-1 bg-amber-50 border border-amber-100 rounded-lg text-[10px] font-medium text-amber-600 uppercase tracking-widest shadow-sm">
                    {editingId ? `Edit / ${formData.contract_no}` : 'New Record'}
                  </span>
                </div>
              </div>

              {/* ── Tab Content ── */}
              <div className="flex-1 min-h-0 bg-gray-50/30 p-8 space-y-4">

                {/* ── Tab 1: ข้อมูลลูกค้า ── */}
                {activeTab === 'customer' && (
                  <CollapsibleSection
                    title="ข้อมูลลูกค้าและเอกสาร"
                    subtitle="ข้อมูลสาขา วันที่ทำสัญญา ลูกค้า และเอกสารอ้างอิง"
                    icon={<TbUser className="w-4 h-4" />}
                    defaultOpen
                  >
                    <div className="space-y-5">
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-5 gap-y-4">
                        <Field label="ทำสัญญาขายที่สาขา*">
                          <LookupField
                            label=""
                            value={activeBranches.find((b) => b.id === formData.branch_id)?.branch_name ?? ''}
                            placeholder="เลือกสาขา"
                            onClick={() => setBranchModalOpen(true)}
                          />
                        </Field>
                        <Field label="วันที่ทำสัญญา*">
                          <input type="date" value={formData.contract_date} onChange={(e) => set({ contract_date: e.target.value })} className={inputCls} />
                        </Field>
                        <Field label="เลขที่ใบจอง">
                          <LookupField label="" value={formData.booking_no} placeholder="เลือกเลขที่ใบจอง" onClick={() => setBookingModalOpen(true)} />
                        </Field>
                        <Field label="เลขที่สัญญา">
                          <input type="text" value={formData.contract_no} onChange={(e) => set({ contract_no: e.target.value })} className={inputCls} placeholder="เลขที่สัญญา" />
                        </Field>
                        <Field label="เลขที่ใบอนุมัติ">
                          <LookupField label="" value={formData.credit_approval_no} placeholder="เลือกใบอนุมัติสินเชื่อ" onClick={() => setCreditApprovalModalOpen(true)} />
                        </Field>
                        <Field label="รหัสลูกค้า">
                          <LookupField label="" value={formData.customer_id} placeholder="เลือกลูกค้า" onClick={() => setCustomerModalOpen(true)} />
                        </Field>
                      </div>

                      <div className="border-t border-dashed border-gray-200 pt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-5 gap-y-4">
                        <Field label="คำนำหน้า *">
                          <LookupField label="" value={formData.prefix} placeholder="เลือกคำนำหน้า" onClick={() => setPrefixModalOpen(true)} />
                        </Field>
                        <Field label="ชื่อจริง *">
                          <input type="text" value={formData.first_name} onChange={(e) => set({ first_name: e.target.value })} className={inputCls} placeholder="ชื่อจริง" />
                        </Field>
                        <Field label="นามสกุล *">
                          <input type="text" value={formData.last_name} onChange={(e) => set({ last_name: e.target.value })} className={inputCls} placeholder="นามสกุล" />
                        </Field>
                      </div>

                      <div className="border-t border-dashed border-gray-200 pt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-5 gap-y-4">
                        <Field label="รูปแบบการป้อนจำนวนเงิน">
                          <div className="flex items-center gap-6 h-[42px]">
                            {['include', 'exclude'].map((v) => (
                              <label key={v} className="flex items-center gap-2 text-sm text-gray-700 cursor-pointer">
                                <input type="radio" name="vatType" value={v} checked={formData.vatType === v} onChange={() => set({ vatType: v as 'inclusive' | 'exclusive' })} className="accent-gray-800" />
                                {v === 'include' ? 'รวม VAT' : 'แยก VAT'}
                              </label>
                            ))}
                          </div>
                        </Field>
                        <Field label="อัตราภาษี (%)">
                          <input type="number" value={formData.tax_rate} onChange={(e) => set({ tax_rate: Number(e.target.value) })} className={inputCls} min={0} max={100} step={0.5} />
                        </Field>
                        <Field label="ที่อยู่พิมพ์">
                          <input type="text" className={`${inputCls} text-center`} value={formData.printAddress ?? '1'} maxLength={1} onChange={(e) => set({ printAddress: e.target.value })} />
                        </Field>
                      </div>

                      <div className="border-t border-dashed border-gray-200 pt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-5 gap-y-4">
                        <Field label="เลขถัง">
                          <LookupField label="" value={formData.chassisNo ?? ''} placeholder="เลือกเลขตัวถัง" onClick={() => setChassisModalOpen(true)} />
                        </Field>
                        <Field label="ทะเบียน">
                          <input type="text" value={formData.license_plate} onChange={(e) => set({ license_plate: e.target.value })} className={inputCls} placeholder="ทะเบียนรถ" />
                        </Field>
                        <Field label="วิธีชำระเงิน">
                          <LookupField label="" value={formData.payment_method} placeholder="เลือกวิธีชำระเงิน" onClick={() => set({ payment_method: '' })} />
                        </Field>
                        <Field label="รหัสคลังสินค้า">
                          <input type="text" value={formData.warehouse_code} onChange={(e) => set({ warehouse_code: e.target.value })} className={inputCls} placeholder="รหัสคลังสินค้า" />
                        </Field>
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
                          <select value={newAcc.is_gift} onChange={(e) => setNewAcc({ ...newAcc, is_gift: e.target.value as 'Y' | 'N' | 'A' })} className={inputCls}>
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
                        <button onClick={() => addAccessory('internal')} className="inline-flex items-center gap-1.5 px-4 py-2 bg-gray-900 text-white text-xs font-bold rounded-lg hover:bg-gray-700 transition-colors">
                          <FaPlus className="w-3 h-3" /> เพิ่มรายการภายใน
                        </button>
                        <button onClick={() => addAccessory('external')} className="inline-flex items-center gap-1.5 px-4 py-2 bg-white text-gray-700 text-xs font-bold rounded-lg border border-gray-300 hover:bg-gray-50 transition-colors">
                          <FaPlus className="w-3 h-3" /> เพิ่มรายการภายนอก
                        </button>
                      </div>
                    </div>

                    {formData.accessories.length === 0 ? (
                      <div className="text-center py-8 text-gray-400">
                        <TbGift className="w-8 h-8 mx-auto mb-2 text-gray-300" />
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
                                    <button onClick={() => removeAccessory(acc.id)} className="opacity-0 group-hover:opacity-100 p-1.5 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 transition-all">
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

                {/* ── Tab 3: เงื่อนไขการผ่อนชำระ ── */}
                {activeTab === 'conditions' && (
                  <CollapsibleSection
                    title="เงื่อนไขการผ่อนชำระ"
                    subtitle="ระยะเวลาผ่อนชำระ อัตราดอกเบี้ย แสดงอัตราดอกเบี้ย"
                    icon={<TbCar className="w-4 h-4" />}
                    defaultOpen
                  >
                    <div className="space-y-5">
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-5 gap-y-4">
                        <Field label="ราคาขายมาตรฐาน">
                          <input type="number" value={formData.vehicle_price} min={0} onChange={(e) => set({ vehicle_price: Number(e.target.value) })} className={inputCls} />
                        </Field>
                        <Field label="จำนวนงวดที่ผ่อน">
                          <input type="number" value={formData.lease_term_months} min={0} onChange={(e) => set({ lease_term_months: Number(e.target.value) })} className={inputCls} />
                        </Field>
                        <Field label="ราคาขาย+อุปกรณ์">
                          <input type="number" value={grandTotal} readOnly className={readOnlyCls} />
                        </Field>
                        <Field label="ผ่อนชำระต่อเดือน">
                          <input type="number" value={grandTotal} readOnly className={readOnlyCls} />
                        </Field>
                        <Field label="เงินดาวน์">
                          <input type="number" value={formData.down_payment} min={0} onChange={(e) => set({ down_payment: Number(e.target.value) })} className={inputCls} />
                        </Field>
                        <Field label="ใบกำกับเงินดาวน์">
                          <input type="text" value={formData.down_payment_receipt} onChange={(e) => set({ down_payment_receipt: e.target.value })} className={inputCls} placeholder="เลขที่ใบเสร็จรับเงินดาวน์" />
                        </Field>
                        <Field label="วันที่ใบกำกับเงิน">
                          <input type="date" value={formData.down_payment_receipt_date} onChange={(e) => set({ down_payment_receipt_date: e.target.value })} className={inputCls} />
                        </Field>
                      </div>

                      <div className="border-t border-dashed border-gray-200 pt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-5 gap-y-4">
                        <Field label="ค่างวดงวดแรก">
                          <input type="number" value={formData.first_monthly_payment} min={0} onChange={(e) => set({ first_monthly_payment: Number(e.target.value) })} className={inputCls} />
                        </Field>
                        <Field label="ค่างวดสุดท้าย+ภาษี">
                          <input type="number" value={formData.last_monthly_payment} min={0} onChange={(e) => set({ last_monthly_payment: Number(e.target.value) })} className={inputCls} />
                        </Field>
                        <Field label="งวดต่อไป">
                          <input type="number" value={formData.next_monthly_payment} min={0} onChange={(e) => set({ next_monthly_payment: Number(e.target.value) })} className={inputCls} />
                        </Field>
                        <Field label="ราคาขายหน้าร้าน+Vat">
                          <input type="number" value={formData.vehicle_price} min={0} onChange={(e) => set({ vehicle_price: Number(e.target.value) })} className={inputCls} />
                        </Field>
                        <Field label="ราคาขายสดสุทธิ">
                          <input type="number" value={formData.vehicle_price} min={0} onChange={(e) => set({ vehicle_price: Number(e.target.value) })} className={inputCls} />
                        </Field>
                        <Field label="ดอกผลเช่าซื้อ">
                          <input type="number" value={formData.interest_amount} min={0} onChange={(e) => set({ interest_amount: Number(e.target.value) })} className={inputCls} />
                        </Field>
                      </div>

                      <div className="border-t border-dashed border-gray-200 pt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-5 gap-y-4">
                        <Field label="วันดิวงวดแรก">
                          <input type="date" value={formData.first_payment_date} onChange={(e) => set({ first_payment_date: e.target.value })} className={inputCls} />
                        </Field>
                        <Field label="วันดิวงวดสุดท้าย">
                          <input type="date" value={formData.last_payment_date} onChange={(e) => set({ last_payment_date: e.target.value })} className={inputCls} />
                        </Field>
                        <Field label="เลขที่ใบปล่อยรถ">
                          <input type="text" value={formData.delivery_order_no} onChange={(e) => set({ delivery_order_no: e.target.value })} className={inputCls} placeholder="เลขที่ใบปล่อยรถ" />
                        </Field>
                        <Field label="วันที่ปล่อยรถ">
                          <input type="date" value={formData.delivery_order_date} onChange={(e) => set({ delivery_order_date: e.target.value })} className={inputCls} />
                        </Field>
                        <Field label="รหัสพนักงานเก็บเงิน">
                          <LookupField label="" value={formData.salesperson_code} placeholder="เลือกรหัสพนักงานขาย" onClick={() => setSalespersonModalOpen(true)} />
                        </Field>
                        <Field label="ชื่อพนักงานเก็บเงิน">
                          <input type="text" value={formData.salesperson_name} onChange={(e) => set({ salesperson_name: e.target.value })} className={inputCls} placeholder="ชื่อพนักงานขาย" />
                        </Field>
                        <Field label="เขตการขาย">
                          <input type="text" value={formData.sales_district} onChange={(e) => set({ sales_district: e.target.value })} className={inputCls} placeholder="เขตการขาย" />
                        </Field>
                        <Field label="ภาคการขาย">
                          <input type="text" value={formData.sales_region} onChange={(e) => set({ sales_region: e.target.value })} className={inputCls} placeholder="ภาคการขาย" />
                        </Field>
                        <Field label="รหัสผู้ตรวจสอบ">
                          <LookupField label="" value={formData.salesperson_code} placeholder="เลือกรหัสพนักงานขาย" onClick={() => setSalespersonModalOpen(true)} />
                        </Field>
                        <Field label="ชำระล่าช้าได้ไม่เกิน (วัน)">
                          <input type="number" value={formData.late_payment_grace_period} min={0} onChange={(e) => set({ late_payment_grace_period: Number(e.target.value) })} className={inputCls} />
                        </Field>
                      </div>

                      <div className="border-t border-dashed border-gray-200 pt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-5 gap-y-4">
                        <Field label="อัตราปรับล่าช้า">
                          <input type="number" value={formData.late_payment_penalty_rate} min={0} step={0.1} onChange={(e) => set({ late_payment_penalty_rate: Number(e.target.value) })} className={inputCls} />
                        </Field>
                        <Field label="อัตราดอกเบี้ยเช่าซื้อจริง">
                          <input type="number" value={formData.effective_interest_rate} min={0} step={0.1} onChange={(e) => set({ effective_interest_rate: Number(e.target.value) })} className={inputCls} />
                        </Field>
                        <Field label="อัตราดอกเบี้ยทำเช่าซื้อ">
                          <input type="number" value={formData.late_payment_penalty_rate} min={0} step={0.1} onChange={(e) => set({ late_payment_penalty_rate: Number(e.target.value) })} className={inputCls} />
                        </Field>
                        <Field label="ค่าคอมพนักงานขาย">
                          <input type="number" value={formData.sales_commission} min={0} step={0.1} onChange={(e) => set({ sales_commission: Number(e.target.value) })} className={inputCls} />
                        </Field>
                        <Field label="รหัสพนักงานขาย">
                          <input type="text" value={formData.salesperson_name} onChange={(e) => set({ salesperson_name: e.target.value })} className={inputCls} placeholder="รหัสพนักงานขาย" />
                        </Field>
                        <Field label="ชื่อพนักงานขาย">
                          <input type="text" value={formData.salesperson_name} onChange={(e) => set({ salesperson_name: e.target.value })} className={inputCls} placeholder="ชื่อพนักงานขาย" />
                        </Field>
                        <Field label="รหัสกิจกรรมการขาย">
                          <LookupField label="" value={formData.sales_activity_code} placeholder="เลือกกิจกรรมการขาย" onClick={() => setSalesActivityModalOpen(true)} />
                        </Field>
                        <Field label="ชื่อกิจกรรมการขาย">
                          <input type="text" value={formData.sales_activity_name} onChange={(e) => set({ sales_activity_name: e.target.value })} className={inputCls} placeholder="ชื่อกิจกรรมการขาย" />
                        </Field>
                      </div>
                    </div>
                  </CollapsibleSection>
                )}

                {/* ── Tab 4: รายละเอียดสัญญา ── */}
                {activeTab === 'vehicle' && (
                  <CollapsibleSection
                    title="รายละเอียดสัญญา"
                    subtitle="ผู้แนะนำ วิธีคำนวณ ค่าใช้จ่าย"
                    icon={<TbFile className="w-4 h-4" />}
                    defaultOpen
                  >
                    <div className="space-y-5">
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-5 gap-y-4">
                        <Field label="ผู้แนะนำการซื้อ">
                          <LookupField label="" value={formData.referrer_name} placeholder="เลือกผู้แนะนำ" onClick={() => set({ referrer_name: '' })} />
                        </Field>
                        <Field label="ชื่อผู้แนะนำการซื้อ">
                          <input type="text" value={formData.referrer_name} onChange={(e) => set({ referrer_name: e.target.value })} className={inputCls} placeholder="ชื่อผู้แนะนำ" />
                        </Field>
                      </div>

                      <div className="border-t border-dashed border-gray-200 pt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-5 gap-y-4">
                        <Field label="วิธีคำนวณดอกเบี้ย">
                          <select value={formData.interest_calculation_method} onChange={(e) => set({ interest_calculation_method: e.target.value })} className={inputCls}>
                            <option value="mrr_rate">ตามอัตรา MRR+ค่าคงที่</option>
                            <option value="premium_rate">ตามอัตราเบี้ยปรับต่อเดือน</option>
                          </select>
                        </Field>
                        <Field label="วิธีคำนวนส่วนลดตัดสดคำนวนจาก">
                          <select value={formData.discount_calculation_method} onChange={(e) => set({ discount_calculation_method: e.target.value })} className={inputCls}>
                            <option value="interest_discount">% ส่วนลดของดอกผลคงเหลือ(สคบ)</option>
                            <option value="interest_discount_pct">% ส่วนลดของดอกผลทั้งหมด</option>
                            <option value="hp_dos">% ส่วนลดต่อเดือน(HP DOS)</option>
                          </select>
                        </Field>
                      </div>

                      <div className="border-t border-dashed border-gray-200 pt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-5 gap-y-4">
                        <Field label="ชำระเงินดาวน์แล้ว">
                          <input type="number" value={formData.down_payment} min={0} onChange={(e) => set({ down_payment: Number(e.target.value) })} className={inputCls} />
                        </Field>
                        <Field label="รับชำระเงินแล้วทั้งหมด">
                          <input type="number" value={formData.down_payment} min={0} onChange={(e) => set({ down_payment: Number(e.target.value) })} className={inputCls} />
                        </Field>
                        <Field label="ค่าคอมบุคคลนอก">
                          <input type="number" value={formData.external_referrer_commission} min={0} onChange={(e) => set({ external_referrer_commission: Number(e.target.value) })} className={inputCls} />
                        </Field>
                        <Field label="ค่าของแถม">
                          <input type="number" value={accessoryTotal} readOnly className={readOnlyCls} />
                        </Field>
                        <Field label="ค่าใช้จ่ายอื่นๆ">
                          <input type="number" value={formData.other_expenses} min={0} onChange={(e) => set({ other_expenses: Number(e.target.value) })} className={inputCls} />
                        </Field>
                      </div>

                      <div className="border-t border-dashed border-gray-200 pt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-5 gap-y-4">
                        <Field label="หมายเหตุ">
                          <textarea value={formData.remarks} onChange={(e) => set({ remarks: e.target.value })} className={`${inputCls} h-24 resize-none`} placeholder="หมายเหตุเพิ่มเติม" />
                        </Field>
                      </div>
                    </div>
                  </CollapsibleSection>
                )}

                {/* ── Tab 5: การค้ำประกัน ── */}
                {activeTab === 'guarantees' && (
                  <>
                    <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
                      <SectionLabel>ผู้ค้าประกัน</SectionLabel>
                      <div className="flex gap-4">
                        <div className="flex-1 overflow-hidden rounded-xl border border-gray-100">
                          <table className="w-full">
                            <thead>
                              <tr>
                                <th className={thCls} style={{ width: 44 }}>ลำดับ</th>
                                <th className={thCls} style={{ width: 140 }}><span className="text-red-400">*</span> รหัสผู้ค้า</th>
                                <th className={thCls}>ชื่อผู้ค้า</th>
                                <th className={thCls} style={{ width: 150 }}><span className="text-red-400">*</span> ความสัมพันธ์</th>
                              </tr>
                            </thead>
                            <tbody>
                              {guarantors.length === 0 && (
                                <tr>
                                  <td colSpan={4} className="py-8 text-center text-sm text-gray-300">
                                    ยังไม่มีข้อมูล — กด <span className="font-bold text-accent-400">เพิ่ม</span> เพื่อเพิ่มผู้ค้าประกัน
                                  </td>
                                </tr>
                              )}
                              {guarantors.map((g, idx) => (
                                <TableRow key={g.id} row={g} idx={idx} selected={selectedG === g.id}
                                  onSelect={() => setSelectedG(g.id)}
                                  columns={[
                                    { key: 'code', placeholder: 'รหัส' },
                                    { key: 'name', placeholder: 'ชื่อ-นามสกุล' },
                                    { key: 'relation', placeholder: 'ความสัมพันธ์' },
                                  ]}
                                  onChange={updateGuarantor} />
                              ))}
                            </tbody>
                          </table>
                        </div>
                        <div className="flex flex-col gap-2 pt-1">
                          <button onClick={addGuarantor} className={tableActionBtn}><FaPlus className="inline mr-1 h-3 w-3" /> เพิ่ม</button>
                          <button onClick={removeGuarantor} disabled={selectedG === null} className={tableActionBtn}>− ลบ</button>
                          <button className={tableActionBtn}>ที่อยู่ผู้ค้า</button>
                          <button className={tableActionBtn}>บันทึก</button>
                        </div>
                      </div>
                    </div>

                    <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
                      <SectionLabel>หลักทรัพย์</SectionLabel>
                      <div className="flex gap-4">
                        <div className="flex-1 overflow-hidden rounded-xl border border-gray-100">
                          <table className="w-full">
                            <thead>
                              <tr>
                                <th className={thCls} style={{ width: 44 }}>ลำดับ</th>
                                <th className={thCls} style={{ width: 140 }}><span className="text-red-400">*</span> รหัสหลักทรัพย์</th>
                                <th className={thCls}>รายละเอียด</th>
                                <th className={thCls} style={{ width: 150 }}><span className="text-red-400">*</span> หมายเหตุ</th>
                              </tr>
                            </thead>
                            <tbody>
                              {collaterals.length === 0 && (
                                <tr>
                                  <td colSpan={4} className="py-8 text-center text-sm text-gray-300">
                                    ยังไม่มีข้อมูล — กด <span className="font-bold text-accent-400">เพิ่ม</span> เพื่อเพิ่มหลักทรัพย์
                                  </td>
                                </tr>
                              )}
                              {collaterals.map((c, idx) => (
                                <TableRow key={c.id} row={c} idx={idx} selected={selectedC === c.id}
                                  onSelect={() => setSelectedC(c.id)}
                                  columns={[
                                    { key: 'code', placeholder: 'รหัส' },
                                    { key: 'detail', placeholder: 'รายละเอียด' },
                                    { key: 'note', placeholder: 'หมายเหตุ' },
                                  ]}
                                  onChange={updateCollateral} />
                              ))}
                            </tbody>
                          </table>
                        </div>
                        <div className="flex flex-col gap-2 pt-1">
                          <button onClick={addCollateral} className={tableActionBtn}><FaPlus className="inline mr-1 h-3 w-3" /> เพิ่ม</button>
                          <button onClick={removeCollateral} disabled={selectedC === null} className={tableActionBtn}>− ลบ</button>
                          <button className={tableActionBtn}>รายละเอียด</button>
                          <button className={tableActionBtn}>บันทึก</button>
                        </div>
                      </div>
                    </div>
                  </>
                )}

                {/* ── Tab 6: สรุปการเก็บรับเงิน ── */}
                {activeTab === 'finance' && (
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
                                  onChange={(e) => setField('paymentItems', (formData.paymentItems ?? []).map((item, i) => i === idx ? { ...item, paidBy: e.target.value } : item))} />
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

                {/* ── Tab 7: เอกสารทำสัญญา ── */}
                {activeTab === 'documents' && (
                  <CollapsibleSection title="เอกสารทำสัญญา" subtitle="รายการเอกสารที่เกี่ยวข้อง" icon={<TbFileText className="w-4 h-4" />} defaultOpen>
                    <div className="py-8 text-center text-gray-400">
                      <TbFileText className="w-10 h-10 mx-auto mb-3 text-gray-300" />
                      <p className="text-sm">อยู่ระหว่างการพัฒนา</p>
                    </div>
                  </CollapsibleSection>
                )}

              </div>
            </div>
          </div>
        );

      // ════════════════════════════════════════════════════════════════════════
      // DASHBOARD VIEW (default)
      // ════════════════════════════════════════════════════════════════════════
      default:
        return (
          <div className="space-y-6 animate-in fade-in duration-500">

            {/* Dashboard Header */}
            <section className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 overflow-hidden relative">
              <div className="absolute top-0 right-0 w-64 h-64 bg-accent-50 rounded-full blur-3xl opacity-50 -translate-y-1/2 translate-x-1/2" />
              <div className="relative z-10">
                <div className="flex items-center gap-3 mb-6">
                  <div className="p-3 bg-accent-50 rounded-xl border border-accent-100 text-accent-600 shadow-sm">
                    <TbReceipt2 size={28} />
                  </div>
                  <div>
                    <h2 className="text-2xl font-black text-gray-800">การจัดการบันทึกการขายผ่อน (เช่าซื้อ)</h2>
                    <p className="mt-1 text-sm font-medium text-gray-500">
                      ศูนย์กลางการบันทึกสัญญาเช่าซื้อ, รายละเอียดการเงิน และตรวจสอบสถานะสัญญาปัจจุบัน
                    </p>
                  </div>
                </div>

                <h3 className="text-sm font-bold text-gray-700 mb-4 px-1">รายการบันทึกด่วน</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
                  <button
                    onClick={() => openNew(true)}
                    className="text-left rounded-xl border border-accent-100 bg-gradient-to-br from-accent-50 to-white px-5 py-5 hover:border-accent-300 hover:shadow-md transition-all active:scale-[0.98] group"
                  >
                    <div className="flex items-center gap-3 mb-3">
                      <div className="p-2.5 bg-accent-100 text-accent-700 rounded-lg group-hover:bg-accent-500 group-hover:text-white transition-colors shadow-inner border border-accent-200 group-hover:border-accent-600">
                        <MdOutlinePostAdd size={18} />
                      </div>
                      <p className="font-black text-gray-800 text-[15px] group-hover:text-accent-700 transition-colors">
                        บันทึกสัญญาเช่าซื้อใหม่
                      </p>
                    </div>
                    <p className="text-xs font-medium text-gray-500 leading-relaxed group-hover:text-gray-600">
                      สร้างสัญญาเช่าซื้อใหม่ ระบุข้อมูลลูกค้า รถ แผนการผ่อนชำระ
                    </p>
                  </button>
                </div>
              </div>
            </section>

            {/* Summary Cards */}
            <section className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="bg-white rounded-2xl shadow-sm border border-blue-100 p-5 flex flex-col justify-center items-center text-center relative overflow-hidden">
                <div className="absolute top-0 right-0 w-24 h-24 bg-blue-50 rounded-full blur-2xl opacity-60 -translate-y-1/2 translate-x-1/2" />
                <p className="text-sm font-bold text-gray-500 relative z-10">สัญญาทั้งหมด</p>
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

            {/* Data Table */}
            <section className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 overflow-hidden">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
                <div>
                  <h3 className="text-lg font-black text-gray-800">รายการสัญญาเช่าซื้อ (Installment Contracts)</h3>
                  <p className="text-xs font-medium text-gray-500 mt-0.5">ค้นหาและจัดการสัญญาเช่าซื้อที่บันทึกในระบบ</p>
                </div>
                <div className="flex items-center gap-3">
                  <InquiryButton
                    title="สอบถามสัญญาเช่าซื้อ"
                    columns={[
                      { key: 'contract_no', label: 'เลขที่สัญญา' },
                      { key: 'contract_date_display', label: 'วันที่ทำสัญญา' },
                      { key: 'full_name', label: 'ชื่อลูกค้า' },
                      { key: 'vehicle_display', label: 'รถ' },
                      { key: 'salesperson_code', label: 'พนักงานขาย' },
                    ]}
                    data={inquiryRows}
                    selectedRowId={selectedId}
                    selectOnRowClick
                    onSelect={(row) => openEdit(row.id as number)}
                  />
                  <div className="w-[1px] h-8 bg-gray-200 mx-1" />
                  <SearchBar value={searchTerm} onChange={setSearchTerm} placeholder="ค้นหาเลขที่สัญญา, ชื่อลูกค้า..." />
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-gray-100">
                      {['เลขที่สัญญา', 'วันที่ทำสัญญา', 'ชื่อลูกค้า', 'รถ', 'ยอดจัดไฟแนนซ์', 'ผ่อน/เดือน', 'สถานะ', ''].map((h) => (
                        <th key={h} className="px-5 py-3.5 text-left text-xs font-bold text-gray-400 tracking-wide uppercase whitespace-nowrap">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {paginatedItems.map((item) => (
                      <tr
                        key={item.id}
                        onClick={() => setSelectedId(item.id)}
                        className={`hover:bg-gray-50/60 transition-colors cursor-pointer ${selectedId === item.id ? 'bg-accent-50/60 border-l-2 border-l-accent-400' : ''}`}
                      >
                        <td className="px-5 py-3.5 text-sm font-mono font-bold text-gray-700">{item.contract_no}</td>
                        <td className="px-5 py-3.5 text-sm text-gray-500">{formatDate(item.contract_date)}</td>
                        <td className="px-5 py-3.5 text-sm text-gray-700">{item.prefix}{item.first_name} {item.last_name}</td>
                        <td className="px-5 py-3.5 text-sm text-gray-600">
                          {item.brand} {item.model}
                          <span className="text-gray-400 ml-1 text-xs">• {item.color}</span>
                        </td>
                        <td className="px-5 py-3.5 text-sm font-bold text-gray-800 tabular-nums">
                          ฿{(item.grand_total - item.down_payment).toLocaleString()}
                        </td>
                        <td className="px-5 py-3.5 text-sm text-gray-600 tabular-nums">
                          ฿{item.monthly_installment.toLocaleString()}<span className="text-gray-400 text-xs ml-1">/ เดือน</span>
                        </td>
                        <td className="px-5 py-3.5"><StatusBadge status={item.status} /></td>
                        <td className="px-5 py-3.5">
                          {item.status === 'pending' && (
                            <div className="flex items-center gap-1">
                              <button onClick={(e) => { e.stopPropagation(); openEdit(item.id); }} className="p-1.5 rounded-lg text-gray-400 hover:text-blue-600 hover:bg-blue-50 transition-colors" title="แก้ไข"><FaPencil className="w-3.5 h-3.5" /></button>
                              <button onClick={(e) => { e.stopPropagation(); handleComplete(item.id); }} className="p-1.5 rounded-lg text-gray-400 hover:text-emerald-600 hover:bg-emerald-50 transition-colors" title="ปิดสัญญา"><FaCircleCheck className="w-3.5 h-3.5" /></button>
                              <button onClick={(e) => { e.stopPropagation(); handleDelete(item.id); }} className="p-1.5 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 transition-colors" title="ยกเลิก"><FaTrash className="w-3.5 h-3.5" /></button>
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
                    <p className="text-sm text-gray-400">ยังไม่มีรายการสัญญาเช่าซื้อ</p>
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
          </div>
        );
    }
  };

  // ─────────────────────────────────────────────────────────────────────────────
  return (
    <div className="relative min-h-0">
      {renderContent()}

      {/* ── Lookup Modals (always rendered outside view) ── */}
      <LookupModal
        open={chassisModalOpen} title="เลือกเลขตัวถัง"
        columns={[{ key: 'chassisNo', label: 'เลขตัวถัง' }]}
        data={[]}
        onClose={() => setChassisModalOpen(false)}
        onSelect={(row) => { set({ chassisNo: String(row.chassisNo ?? '') }); setChassisModalOpen(false); }}
      />
      <LookupModal
        open={branchModalOpen} title="เลือกสาขา"
        columns={[{ key: 'branch_code', label: 'รหัสสาขา' }, { key: 'branch_name', label: 'ชื่อสาขา' }]}
        data={activeBranches.map((b: any) => ({ id: b.id, branch_code: b.branch_code ?? `BR-${b.id}`, branch_name: b.branch_name }))}
        onClose={() => setBranchModalOpen(false)}
        onSelect={(row) => { set({ branch_id: Number(row.id ?? 0) }); setBranchModalOpen(false); }}
      />
      <LookupModal
        open={customerModalOpen} title="เลือกลูกค้า"
        columns={[{ key: 'customer_id', label: 'รหัสลูกค้า' }, { key: 'full_name', label: 'ชื่อ-นามสกุล' }, { key: 'phone', label: 'โทรศัพท์' }]}
        data={customerLookupData}
        onClose={() => setCustomerModalOpen(false)}
        onSelect={(row) => { set({ customer_id: String(row.customer_id ?? '') }); setCustomerModalOpen(false); }}
      />
      <LookupModal
        open={bookingModalOpen} title="เลือกเลขที่ใบจอง"
        columns={[{ key: 'booking_no', label: 'เลขที่ใบจอง' }]}
        data={bookingLookupData}
        onClose={() => setBookingModalOpen(false)}
        onSelect={(row) => { set({ booking_no: String(row.booking_no ?? '') }); setBookingModalOpen(false); }}
      />
      <LookupModal
        open={quotationModalOpen} title="เลือกใบเสนอราคา"
        columns={[{ key: 'quotation_no', label: 'เลขที่ใบเสนอราคา' }]}
        data={quotationLookupData}
        onClose={() => setQuotationModalOpen(false)}
        onSelect={(row) => { set({ quotation_no: String(row.quotation_no ?? '') }); setQuotationModalOpen(false); }}
      />
      <LookupModal
        open={creditApprovalModalOpen} title="เลือกใบอนุมัติสินเชื่อ"
        columns={[{ key: 'credit_approval_no', label: 'เลขที่ใบอนุมัติสินเชื่อ' }]}
        data={creditLookupData}
        onClose={() => setCreditApprovalModalOpen(false)}
        onSelect={(row) => { set({ credit_approval_no: String(row.credit_approval_no ?? '') }); setCreditApprovalModalOpen(false); }}
      />
      <LookupModal
        open={prefixModalOpen} title="เลือกคำนำหน้า"
        columns={[{ key: 'code', label: 'คำนำหน้า' }, { key: 'name', label: 'รายละเอียด' }]}
        data={PREFIX_OPTIONS}
        onClose={() => setPrefixModalOpen(false)}
        onSelect={(row) => { set({ prefix: String(row.code ?? '') }); setPrefixModalOpen(false); }}
      />
      <LookupModal
        open={salespersonModalOpen} title="เลือกพนักงานขาย"
        columns={[{ key: 'salesperson_code', label: 'รหัสพนักงานขาย' }]}
        data={salespersonLookupData}
        onClose={() => setSalespersonModalOpen(false)}
        onSelect={(row) => { set({ salesperson_code: String(row.salesperson_code ?? '') }); setSalespersonModalOpen(false); }}
      />
      <LookupModal
        open={financeStaffModalOpen} title="เลือกพนักงานการเงิน"
        columns={[{ key: 'finance_staff_code', label: 'รหัสพนักงานการเงิน' }]}
        data={financeStaffLookupData}
        onClose={() => setFinanceStaffModalOpen(false)}
        onSelect={(row) => { set({ finance_staff_code: String(row.finance_staff_code ?? '') }); setFinanceStaffModalOpen(false); }}
      />
      <LookupModal
        open={financeCompanyModalOpen} title="เลือกบริษัทไฟแนนซ์"
        columns={[{ key: 'code', label: 'รหัส' }, { key: 'name', label: 'ชื่อบริษัท' }]}
        data={FINANCE_COMPANY_OPTIONS}
        onClose={() => setFinanceCompanyModalOpen(false)}
        onSelect={(row) => { set({ finance_company: String(row.code) }); setFinanceCompanyModalOpen(false); }}
      />
      <LookupModal
        open={leaseTermModalOpen} title="เลือกจำนวนงวด"
        columns={[{ key: 'code', label: 'จำนวนงวด' }, { key: 'name', label: 'รายละเอียด' }]}
        data={LEASE_TERM_OPTIONS}
        onClose={() => setLeaseTermModalOpen(false)}
        onSelect={(row) => { set({ lease_term_months: Number(row.code) }); setLeaseTermModalOpen(false); }}
      />
      <LookupModal
        open={productTypeModalOpen} title="เลือกประเภทสินค้า"
        columns={[{ key: 'code', label: 'รหัส' }, { key: 'name', label: 'ชื่อ' }]}
        data={PRODUCT_TYPE_OPTIONS}
        onClose={() => setProductTypeModalOpen(false)}
        onSelect={(row) => { set({ product_type: String(row.code) }); setProductTypeModalOpen(false); }}
      />
      <LookupModal
        open={vehicleStatusModalOpen} title="เลือกสถานะรถ"
        columns={[{ key: 'code', label: 'รหัส' }, { key: 'name', label: 'ชื่อ' }]}
        data={VEHICLE_STATUS_OPTIONS}
        onClose={() => setVehicleStatusModalOpen(false)}
        onSelect={(row) => { set({ vehicle_status: String(row.code) }); setVehicleStatusModalOpen(false); }}
      />

      <ScrollToTop />
    </div>
  );
};

export default SalesInstallmentContractPage;