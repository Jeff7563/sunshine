import { useState, useRef, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { exportRawToExcel } from "../../../../stock/utils/excelUtils";
import { FaArrowLeft } from 'react-icons/fa6';
import {
  TbFilter, TbPrinter, TbPlayerPlay,
  TbUser, TbDownload, TbFolder, TbBookmarkPlus,
  TbCalendar, TbCake, TbCreditCard, TbStar,
  TbCurrencyBaht, TbId, TbCar, TbFileDescription,
} from 'react-icons/tb';
import { useSetupBranch } from '../../../../parameters/setup-organization/branch/hooks/useSetupBranch';
import { useMotorcycleCategories } from '@/features/motorcycles/hooks/useMotorcycles';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { LookupModal, PageHeader, ScrollToTop, DashboardMainTable } from '@/components';
import { usePagination } from '../../../../stock/hooks/usePagination';
import type { Account } from '@/features/auth/types';

// ─── Typess ────────────────────────────────────────────────────────────────────

type PrinterType = 'laser' | 'dot_matrix';
type BookingSource = 'all' | 'ipad' | 'general';
type StatusCar = 'รถเก่า' | 'รถใหม่' | 'ทั้งหมด';
type Sort = 'รหัสลูกค้า' | 'ชื่อลูกค้า' | 'วันหมดอายุบัตร' | 'เกรด/กลุ่ม';
type CustomerStatus = 'ทั้งหมด' | 'ลูกค้าใหม่' | 'ลูกค้าเก่า';
type MemberStatus = 'ทั้งหมด' | 'เป็นสมาชิก' | 'ไม่เป็นสมาชิก';
type ActiveTab = 'customer_info' | 'customer_vehicle';
type SaleType = 'ขายสด' | 'ขายผ่อน' | 'ขายไฟแนนซ์' | 'ขายส่งเอเยนต์';

const THAI_MONTHS = [
  { val: '01', label: 'มกราคม' }, { val: '02', label: 'กุมภาพันธ์' },
  { val: '03', label: 'มีนาคม' }, { val: '04', label: 'เมษายน' },
  { val: '05', label: 'พฤษภาคม' }, { val: '06', label: 'มิถุนายน' },
  { val: '07', label: 'กรกฎาคม' }, { val: '08', label: 'สิงหาคม' },
  { val: '09', label: 'กันยายน' }, { val: '10', label: 'ตุลาคม' },
  { val: '11', label: 'พฤศจิกายน' }, { val: '12', label: 'ธันวาคม' },
];

const ALL_SALE_TYPES: SaleType[] = ['ขายสด', 'ขายผ่อน', 'ขายไฟแนนซ์', 'ขายส่งเอเยนต์'];

interface CarReservationRow {
  id: number;
  booking_no: string;
  booking_date: string;
  branch_name: string;
  sales_code: string;
  sales_name: string;
  customer_name: string;
  brand_name: string;
  model_name: string;
  type_name: string;
  color_name: string;
  product_type: string;
  booking_source: BookingSource;
  deposit_amount: number;
  status: string;
  payment_type: string;
  status_car: StatusCar;
  customer_id: string;
}

// ─── Component ────────────────────────────────────────────────────────────────
const CustomerHistoryReport = () => {
  const navigate = useNavigate();
  const scrollRef = useRef<HTMLDivElement>(null);
  const resultRef = useRef<HTMLDivElement>(null);
  const [processedData, setProcessedData] = useState<CarReservationRow[]>([]);
  const [activeTab, setActiveTab] = useState<ActiveTab>('customer_info');

  const {
    currentPage, pageSize, paginatedItems: paginatedResults, totalItems: totalResults,
    setCurrentPage, setPageSize,
  } = usePagination(processedData);

  const { items: branches } = useSetupBranch();
  const { brands, models, colors } = useMotorcycleCategories();

  // ─── Filter state — Tab 1: ข้อมูลลูกค้า ────────────────────────────────
  const [filters, setFilters] = useState({
    customer_id: '', customer_name: '',
    branch_id: '', branch_name: '',
    customer_group: '', customer_group_name: '',
    district: '', district_name: '',
    subdistrict: '', subdistrict_name: '',
    province: '', province_name: '',
    id_expire_from: '', id_expire_to: '',
    birth_mode: 'month' as 'month' | 'range',
    birth_month: '', birth_date_from: '', birth_date_to: '',
    customer_grade: '', customer_grade_name: '',
    age_from: '', age_to: '',
    income_monthly: '', income_yearly: '', credit_limit: '',
    member_no: '',
  });

  // ─── Filter state — Tab 2: ประวัติการซื้อรถ ─────────────────────────────
  const [vehicleFilters, setVehicleFilters] = useState({
    product_type: '', product_type_name: '',
    model: '', model_name: '',
    brand: '', brand_name: '',
    variant: '', variant_name: '',
    color: '', color_name: '',
    branch: '', branch_name: '',
    sale_date_from: '', sale_date_to: '',
    contract_no: '', contract_no_name: '',
  });

  const [printerType, setPrinterType] = useState<PrinterType>('dot_matrix');
  const [shouldScroll, setShouldScroll] = useState(false);
  const [statusCar, setStatusCar] = useState<StatusCar>('ทั้งหมด');
  const [sort, setSort] = useState<Sort>('รหัสลูกค้า');
  const [customerStatus, setCustomerStatus] = useState<CustomerStatus>('ทั้งหมด');
  const [memberStatus, setMemberStatus] = useState<MemberStatus>('ทั้งหมด');
 const [selectedSaleTypes, setSelectedSaleTypes] = useState<Set<SaleType>>(
  new Set(ALL_SALE_TYPES)
);
  // ─── Modals ────────────────────────────────────────────────────────────────
  const [modals, setModals] = useState({
    customer: false, customer_group: false, district: false,
    subdistrict: false, province: false, customer_grade: false,
    v_product_type: false, v_model: false, v_brand: false,
    v_variant: false, v_color: false, v_branch: false, v_contract_no: false,
  });
  const setModal = (key: keyof typeof modals, val: boolean) =>
    setModals((p) => ({ ...p, [key]: val }));

  useEffect(() => {
    if (shouldScroll) {
      const timer = setTimeout(() => {
        resultRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        setShouldScroll(false);
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [shouldScroll]);

  const summaryRows = useMemo<CarReservationRow[]>(() => [], [filters, vehicleFilters]);
  const grandDeposit = processedData.reduce((s, r) => s + r.deposit_amount, 0);

  // ─── Styles ────────────────────────────────────────────────────────────────
  const inputCls = 'w-full px-4 py-3 rounded-xl border border-gray-200 text-[14px] font-bold text-gray-950 focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10 outline-none bg-white transition-all shadow-sm';
  const labelCls = 'text-base font-semibold text-gray-700 ml-1 mb-1';
  const selectCls = 'w-full px-4 py-3 rounded-xl border border-gray-200 text-[14px] font-bold text-gray-950 focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10 outline-none bg-white transition-all shadow-sm appearance-none cursor-pointer';

  // ─── LookupInput ──────────────────────────────────────────────────────────
  const LookupInput = ({ label, value, onClick }: { label: string; value: string; onClick: () => void }) => (
    <div className="flex flex-col group/field">
      <label className={labelCls}>{label}</label>
      <div className="relative flex overflow-hidden rounded-xl border border-gray-200 bg-white transition-all group-hover/field:border-orange-300 focus-within:ring-4 focus-within:ring-orange-500/10 focus-within:border-orange-500">
        <input readOnly value={value} placeholder="-- ทั้งหมด --" onClick={onClick}
          className="w-full px-4 py-3 text-[14px] font-bold text-gray-950 outline-none cursor-pointer bg-transparent" />
        <button onClick={onClick} className="px-4 bg-orange-500 text-white flex items-center justify-center hover:bg-orange-600 transition-colors">
          <TbFolder size={20} />
        </button>
      </div>
    </div>
  );

  // ─── Radio CheckboxGroup (single) ─────────────────────────────────────────
  const CheckboxGroup = <T extends string>({
    label, options, value, onChange,
  }: { label: string; options: { val: T; label: string }[]; value: T; onChange: (v: T) => void }) => (
    <div className="flex flex-col group/field">
      <label className={labelCls}>{label}</label>
      <div className="flex flex-wrap gap-3 mt-1">
        {options.map((opt) => (
          <label key={opt.val}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl border-2 cursor-pointer text-[13px] font-bold transition-all select-none ${
              value === opt.val ? 'bg-gray-950 text-white border-gray-800 shadow-md' : 'bg-white text-gray-500 border-gray-200 hover:border-orange-300 hover:text-orange-600'
            }`}>
            <input type="radio" name={label} className="hidden" checked={value === opt.val} onChange={() => onChange(opt.val)} />
            <span className={`w-4 h-4 rounded-full border-2 flex items-center justify-center shrink-0 ${value === opt.val ? 'border-orange-400 bg-orange-400' : 'border-gray-300 bg-white'}`}>
              {value === opt.val && <span className="w-1.5 h-1.5 rounded-full bg-white block" />}
            </span>
            {opt.label}
          </label>
        ))}
      </div>
    </div>
  );

  // ─── Multi CheckboxGroup ──────────────────────────────────────────────────
  const MultiCheckboxGroup = ({
    label, options, value, onChange,
  }: { label: string; options: SaleType[]; value: Set<SaleType>; onChange: (v: Set<SaleType>) => void }) => (
    <div className="flex flex-col group/field">
      <label className={labelCls}>{label}</label>
      <div className="flex flex-wrap gap-3 mt-1">
        {options.map((opt) => {
          const checked = value.has(opt);
          return (
            <label key={opt}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl border-2 cursor-pointer text-[13px] font-bold transition-all select-none ${
                checked ? 'bg-gray-950 text-white border-gray-800 shadow-md' : 'bg-white text-gray-500 border-gray-200 hover:border-orange-300 hover:text-orange-600'
              }`}>
              <input type="checkbox" className="hidden" checked={checked} onChange={() => {
                const next = new Set(value);
                if (checked) next.delete(opt); else next.add(opt);
                onChange(next);
              }} />
              <span className={`w-4 h-4 rounded border-2 flex items-center justify-center shrink-0 transition-all ${checked ? 'border-orange-400 bg-orange-400' : 'border-gray-300 bg-white'}`}>
                {checked && (
                  <svg className="w-2.5 h-2.5 text-white" fill="none" viewBox="0 0 10 10">
                    <path d="M1.5 5l2.5 2.5 4.5-4.5" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                )}
              </span>
              {opt}
            </label>
          );
        })}
      </div>
    </div>
  );

  // ─── DateRangeField ───────────────────────────────────────────────────────
  const DateRangeField = ({
    label, fromVal, toVal, onFromChange, onToChange, icon: Icon,
  }: { label: string; fromVal: string; toVal: string; onFromChange: (v: string) => void; onToChange: (v: string) => void; icon?: any }) => (
    <div className="flex flex-col group/field col-span-2">
      <label className={labelCls + ' flex items-center gap-1.5'}>
        {Icon && <Icon size={14} className="text-orange-400" />}
        {label}
      </label>
      <div className="grid grid-cols-2 gap-3">
        <div className="relative">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[11px] font-bold text-gray-400 pointer-events-none">จากวันที่</span>
          <input type="date" value={fromVal} onChange={(e) => onFromChange(e.target.value)}
            className="w-full pl-[4.5rem] pr-4 py-3 rounded-xl border border-gray-200 text-[14px] font-bold text-gray-950 focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10 outline-none bg-white transition-all shadow-sm" />
        </div>
        <div className="relative">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[11px] font-bold text-gray-400 pointer-events-none">ถึงวันที่</span>
          <input type="date" value={toVal} onChange={(e) => onToChange(e.target.value)}
            className="w-full pl-[4.5rem] pr-4 py-3 rounded-xl border border-gray-200 text-[14px] font-bold text-gray-950 focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10 outline-none bg-white transition-all shadow-sm" />
        </div>
      </div>
    </div>
  );

  // ─── NumberRangeField ─────────────────────────────────────────────────────
  const NumberRangeField = ({
    label, fromKey, toKey, icon: Icon,
  }: { label: string; fromKey: keyof typeof filters; toKey: keyof typeof filters; icon?: any }) => (
    <div className="flex flex-col group/field col-span-2">
      <label className={labelCls + ' flex items-center gap-1.5'}>
        {Icon && <Icon size={14} className="text-orange-400" />}
        {label}
      </label>
      <div className="grid grid-cols-2 gap-3">
        <div className="relative">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[11px] font-bold text-gray-400 pointer-events-none">จาก</span>
          <input type="number" min={0} value={filters[fromKey] as string}
            onChange={(e) => setFilters((p) => ({ ...p, [fromKey]: e.target.value }))}
            className="w-full pl-12 pr-4 py-3 rounded-xl border border-gray-200 text-[14px] font-bold text-gray-950 focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10 outline-none bg-white transition-all shadow-sm" />
        </div>
        <div className="relative">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[11px] font-bold text-gray-400 pointer-events-none">ถึง</span>
          <input type="number" min={0} value={filters[toKey] as string}
            onChange={(e) => setFilters((p) => ({ ...p, [toKey]: e.target.value }))}
            className="w-full pl-12 pr-4 py-3 rounded-xl border border-gray-200 text-[14px] font-bold text-gray-950 focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10 outline-none bg-white transition-all shadow-sm" />
        </div>
      </div>
    </div>
  );

  // ─── SidebarToggle ────────────────────────────────────────────────────────
  const SidebarToggle = <T extends string>({
    value, options, onChange,
  }: { value: T; options: { val: T; label: string; icon?: any }[]; onChange: (v: T) => void }) => (
    <div className="grid grid-cols-1 gap-2">
      {options.map(({ val, label, icon: Icon }) => (
        <button key={val} onClick={() => onChange(val)}
          className={`w-full text-left px-5 py-3 rounded-xl text-[13px] font-bold transition-all border-2 flex items-center gap-3 ${
            value === val ? 'bg-gray-950 text-white border-gray-800 shadow-xl' : 'bg-white text-gray-500 border-gray-100 hover:border-orange-200 hover:text-orange-600'
          }`}>
          {value === val && <div className="w-1 h-5 bg-orange-500 rounded-full" />}
          {Icon && <Icon size={16} />}
          {label}
        </button>
      ))}
    </div>
  );

  // ─── Options ───────────────────────────────────────────────────────────────
  const printerOptions: { val: PrinterType; label: string }[] = [
    { val: 'laser', label: 'Laser Print' }, { val: 'dot_matrix', label: 'Dot Matrix' },
  ];
  const statusCarOptions: { val: StatusCar; label: string }[] = [
    { val: 'ทั้งหมด', label: 'ทั้งหมด' }, { val: 'รถใหม่', label: 'รถใหม่' }, { val: 'รถเก่า', label: 'รถเก่า' },
  ];
  const sortOptionsdata: { val: Sort; label: string }[] = [
    { val: 'รหัสลูกค้า', label: 'รหัสลูกค้า' }, { val: 'ชื่อลูกค้า', label: 'ชื่อลูกค้า' },
    { val: 'วันหมดอายุบัตร', label: 'วันหมดอายุบัตร' }, { val: 'เกรด/กลุ่ม', label: 'เกรด/กลุ่ม' },
  ];
  const customerStatusOptions: { val: CustomerStatus; label: string }[] = [
    { val: 'ทั้งหมด', label: 'ทั้งหมด' }, { val: 'ลูกค้าใหม่', label: 'ลูกค้าใหม่' }, { val: 'ลูกค้าเก่า', label: 'ลูกค้าเก่า' },
  ];
  const memberStatusOptions: { val: MemberStatus; label: string }[] = [
    { val: 'ทั้งหมด', label: 'ทั้งหมด' }, { val: 'เป็นสมาชิก', label: 'เป็นสมาชิก' }, { val: 'ไม่เป็นสมาชิก', label: 'ไม่เป็นสมาชิก' },
  ];

  // ─── Tabs ──────────────────────────────────────────────────────────────────
  const tabs: { key: ActiveTab; label: string; icon: any; color: 'orange' | 'blue' }[] = [
    { key: 'customer_info', label: 'รายละเอียดลูกค้าใหม่', icon: TbUser, color: 'orange' },
    { key: 'customer_vehicle', label: 'รายละเอียดลูกค้าเก่า', icon: TbCar, color: 'blue' },
  ];

  // ─── Render ────────────────────────────────────────────────────────────────
  return (
    <div className="flex flex-col h-full bg-white overflow-hidden">

      {/* ── Top Bar ────────────────────────────────────────────────────────── */}
      <div className="sticky top-0 z-10 backdrop-blur-md bg-white/95 px-8 py-4 border-b border-gray-100 flex items-center justify-between gap-4 shrink-0 shadow-sm">
        <div className="flex-1 flex items-center gap-3">
          <button onClick={() => navigate('/sales/report')}
            className="p-2.5 bg-gray-50 hover:bg-gray-200 text-gray-500 rounded-xl transition-all border border-gray-100 shadow-inner">
            <FaArrowLeft size={16} />
          </button>
          <PageHeader
            icon={TbBookmarkPlus}
            title="รายงานประวัติการขายของลูกค้า"
            breadcrumbs={[
              { label: 'ระบบการขาย', onClick: () => navigate('/sales') },
              { label: 'รายงาน', onClick: () => navigate('/sales/report') },
              { label: 'รายงานประวัติของลูกค้า', active: true },
            ]}
          />
        </div>
        <div className="flex items-center gap-3">
          <button onClick={() => exportRawToExcel(processedData, 'CustomerHistoryReport.xlsx')}
            className="flex items-center gap-2 px-6 py-2.5 bg-white border-2 border-gray-200 rounded-xl text-[13px] font-bold text-gray-600 hover:bg-gray-50 transition-all shadow-sm">
            <TbDownload size={18} className="text-gray-400" /> Export Excel
          </button>
          <button onClick={() => window.print()}
            className="flex items-center gap-2 px-6 py-2.5 bg-white border-2 border-gray-200 rounded-xl text-[13px] font-bold text-gray-600 hover:bg-gray-50 transition-all shadow-sm">
            <TbPrinter size={18} className="text-gray-400" /> Print
          </button>
          <button
            onClick={() => { setProcessedData(summaryRows); setShouldScroll(true); }}
            className="flex items-center gap-3 px-8 py-2.5 bg-orange-500 hover:bg-orange-600 text-white rounded-xl text-[13px] font-bold border border-orange-400 transition-all shadow-xl shadow-orange-200/50">
            <TbPlayerPlay size={18} /> ประมวลผลหน้าจอ
          </button>
        </div>
      </div>

      {/* ── Tab Bar ────────────────────────────────────────────────────────── */}
      <div className="sticky top-[73px] z-10 flex border-b border-gray-100 bg-white px-8 pt-2 shrink-0">
        {tabs.map(({ key, label, icon: Icon, color }) => {
          const isActive = activeTab === key;
          const activeStyle = color === 'orange'
            ? 'border-orange-500 text-orange-700 bg-orange-50/50'
            : 'border-blue-500 text-blue-700 bg-blue-50/50';
          const iconActive = color === 'orange'
            ? 'bg-white border-orange-100 text-orange-500'
            : 'bg-white border-blue-100 text-blue-500';
          return (
            <button key={key} type="button" onClick={() => setActiveTab(key)}
              className={`flex items-center gap-3 px-8 py-4 text-sm font-bold transition-all border-b-4 rounded-t-2xl ${
                isActive ? activeStyle : 'border-transparent text-gray-400 hover:text-gray-600 hover:bg-gray-50'
              }`}>
              <div className={`p-1.5 rounded-lg border transition-colors ${isActive ? iconActive : 'bg-gray-50 border-gray-100 text-gray-400'}`}>
                <Icon size={16} />
              </div>
              {label}
            </button>
          );
        })}
        <div className="flex-1" />
      </div>

      {/* ── Main Content ───────────────────────────────────────────────────── */}
      <div className="flex-1 flex gap-0 overflow-hidden">

        {/* Left: Filter Form */}
        <div ref={scrollRef} className="flex-1 overflow-y-auto p-8 space-y-6 border-r border-gray-100">

          {/* ════════════════════════════════════════════════════════
              TAB 1 — ข้อมูลลูกค้า
          ════════════════════════════════════════════════════════ */}
          {activeTab === 'customer_info' && (
            <div className="animate-in fade-in duration-300 space-y-6">

              <div className="grid grid-cols-2 gap-5">
                <LookupInput label="รหัสลูกค้า" value={filters.customer_id} onClick={() => setModal('customer', true)} />
                <LookupInput label="กลุ่มลูกค้า" value={filters.customer_group_name} onClick={() => setModal('customer_group', true)} />
                <LookupInput label="อำเภอ" value={filters.district_name} onClick={() => setModal('district', true)} />
                <LookupInput label="ตำบล" value={filters.subdistrict_name} onClick={() => setModal('subdistrict', true)} />
                <LookupInput label="จังหวัด" value={filters.province_name} onClick={() => setModal('province', true)} />
               
                <div className="col-span-2">
                  <CheckboxGroup label="สถานะลูกค้า" options={customerStatusOptions} value={customerStatus} onChange={setCustomerStatus} />
                </div>
             
              </div>

              <div className="grid grid-cols-2 gap-5">
                <DateRangeField
                  label="วันบัตรหมดอายุ"
                  fromVal={filters.id_expire_from} toVal={filters.id_expire_to}
                  onFromChange={(v) => setFilters((p) => ({ ...p, id_expire_from: v }))}
                  onToChange={(v) => setFilters((p) => ({ ...p, id_expire_to: v }))}
                />
                <div className="col-span-2 flex flex-col gap-3">
                  <label className={labelCls + ' flex items-center gap-1.5'}>                   
                  </label>
                  <div className="flex gap-2">
                    {(['month', 'range'] as const).map((m) => (
                      <button key={m} onClick={() => setFilters((p) => ({ ...p, birth_mode: m }))}
                        className={`px-4 py-2 rounded-lg text-[12px] font-bold border-2 transition-all ${
                          filters.birth_mode === m ? 'bg-gray-950 text-white border-gray-800' : 'bg-white text-gray-400 border-gray-200 hover:border-orange-300'
                        }`}>
                        {m === 'month' ? 'เลือกเดือน' : 'ช่วงวันที่'}
                      </button>
                    ))}
                  </div>
                  {filters.birth_mode === 'month' && (
                    <div className="relative">
                      <select value={filters.birth_month} onChange={(e) => setFilters((p) => ({ ...p, birth_month: e.target.value }))} className={selectCls}>
                        <option value="">-- ทุกเดือน --</option>
                        {THAI_MONTHS.map((m) => <option key={m.val} value={m.val}>{m.label}</option>)}
                      </select>
                      <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-gray-400">▾</span>
                    </div>
                  )}
                  {filters.birth_mode === 'range' && (
                    <div className="grid grid-cols-2 gap-3">
                      <div className="relative">
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[11px] font-bold text-gray-400 pointer-events-none">จากวันที่</span>
                        <input type="date" value={filters.birth_date_from} onChange={(e) => setFilters((p) => ({ ...p, birth_date_from: e.target.value }))}
                          className="w-full pl-[4.5rem] pr-4 py-3 rounded-xl border border-gray-200 text-[14px] font-bold text-gray-950 focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10 outline-none bg-white transition-all shadow-sm" />
                      </div>
                      <div className="relative">
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[11px] font-bold text-gray-400 pointer-events-none">ถึงวันที่</span>
                        <input type="date" value={filters.birth_date_to} onChange={(e) => setFilters((p) => ({ ...p, birth_date_to: e.target.value }))}
                          className="w-full pl-[4.5rem] pr-4 py-3 rounded-xl border border-gray-200 text-[14px] font-bold text-gray-950 focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10 outline-none bg-white transition-all shadow-sm" />
                      </div>
                    </div>
                  )}
                </div>
              </div>

            
              <div className="grid grid-cols-2 gap-5">
                <LookupInput label="เกรดลูกค้า" value={filters.customer_grade_name} onClick={() => setModal('customer_grade', true)} />
                <div />
                <NumberRangeField label="ช่วงอายุ (ปี)" fromKey="age_from" toKey="age_to" />
                <div className="flex flex-col group/field">
                  <label className={labelCls + ' flex items-center gap-1.5'}> รายได้ต่อเดือน (บาท)</label>
                  <input type="number" min={0} value={filters.income_monthly} onChange={(e) => setFilters((p) => ({ ...p, income_monthly: e.target.value }))} placeholder="ระบุรายได้ต่อเดือน..." className={inputCls} />
                </div>
                <div className="flex flex-col group/field">
                  <label className={labelCls + ' flex items-center gap-1.5'}> รายได้ต่อปี (บาท)</label>
                  <input type="number" min={0} value={filters.income_yearly} onChange={(e) => setFilters((p) => ({ ...p, income_yearly: e.target.value }))} placeholder="ระบุรายได้ต่อปี..." className={inputCls} />
                </div>
                <div className="flex flex-col group/field col-span-2">
                  <label className={labelCls + ' flex items-center gap-1.5'}> วงเงินเครดิต (บาท)</label>
                  <input type="number" min={0} value={filters.credit_limit} onChange={(e) => setFilters((p) => ({ ...p, credit_limit: e.target.value }))} placeholder="ระบุวงเงินเครดิต..." className={inputCls} />
                </div>
              </div>


              <div className="grid grid-cols-2 gap-5">
                <div className="col-span-2">
                  <CheckboxGroup label="สถานะสมาชิก" options={memberStatusOptions} value={memberStatus} onChange={setMemberStatus} />
                </div>
                {memberStatus === 'เป็นสมาชิก' && (
                  <div className="col-span-2 flex flex-col group/field animate-in fade-in slide-in-from-top-2 duration-200">
                    <label className={labelCls + ' flex items-center gap-1.5'}>เลขที่สมาชิก</label>
                    <input type="text" value={filters.member_no} onChange={(e) => setFilters((p) => ({ ...p, member_no: e.target.value }))} placeholder="ระบุเลขที่สมาชิก..." className={inputCls} />
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ════════════════════════════════════════════════════════
              TAB 2 — รายละเอียดการซื้อรถ
          ════════════════════════════════════════════════════════ */}
          {activeTab === 'customer_vehicle' && (
            <div className="animate-in fade-in duration-300 space-y-6">

          
              <div className="grid grid-cols-2 gap-5">
                <LookupInput label="ประเภทรถ" value={vehicleFilters.product_type_name} onClick={() => setModal('v_product_type', true)} />
                <LookupInput label="ยี่ห้อสินค้า" value={vehicleFilters.brand_name} onClick={() => setModal('v_brand', true)} />
                <LookupInput label="รุ่นสินค้า" value={vehicleFilters.model_name} onClick={() => setModal('v_model', true)} />
                <LookupInput label="แบบ" value={vehicleFilters.variant_name} onClick={() => setModal('v_variant', true)} />
                <LookupInput label="สี" value={vehicleFilters.color_name} onClick={() => setModal('v_color', true)} />
                <LookupInput label="ลูกค้าสาขา" value={vehicleFilters.branch_name} onClick={() => setModal('v_branch', true)} />
              </div>

            
              <div className="grid grid-cols-2 gap-5">
                <DateRangeField
                  label="ขายจากวันที่"
                  fromVal={vehicleFilters.sale_date_from} toVal={vehicleFilters.sale_date_to}
                  onFromChange={(v) => setVehicleFilters((p) => ({ ...p, sale_date_from: v }))}
                  onToChange={(v) => setVehicleFilters((p) => ({ ...p, sale_date_to: v }))}
                />
                <LookupInput label="เลขที่สัญญา" value={vehicleFilters.contract_no_name} onClick={() => setModal('v_contract_no', true)} />
                <div />
                <div className="col-span-2">
                  <CheckboxGroup label="สถานะสินค้า" options={statusCarOptions} value={statusCar as StatusCar} onChange={(v) => setStatusCar(v)} />
                </div>
              </div>

        
              <div className="grid grid-cols-2 gap-5">
                <div className="col-span-2">
                  <MultiCheckboxGroup
                    label="ประเภทการขาย"
                    options={ALL_SALE_TYPES}
                    value={selectedSaleTypes}
                    onChange={setSelectedSaleTypes}
                  />
                </div>
              </div>
            </div>
          )}

          {/* ── Result Table (shared) ──────────────────────────────────────── */}
          {processedData.length > 0 && (
            <div ref={resultRef} className="mt-8 print-section">
              <DashboardMainTable
                title="รายงานประวัติการขายของลูกค้า"
                subtitle={`รวมทั้งสิ้น: ${processedData.length} รายการ`}
                icon={TbBookmarkPlus}
                data={paginatedResults}
                columns={[
                  {
                    header: '#', width: '60px', align: 'center',
                    render: (_, idx) => <span className="text-gray-400 font-bold">{(currentPage - 1) * pageSize + idx + 1}</span>,
                  },
                  {
                    header: 'เลขที่ใบจอง', key: 'booking_no',
                    render: (row) => <span className="text-orange-600 font-bold tracking-tight">{row.booking_no}</span>,
                  },
                  {
                    header: 'วันที่จอง', key: 'booking_date',
                    render: (row) => <span className="text-gray-700 font-bold tabular-nums">{row.booking_date}</span>,
                  },
                  {
                    header: 'สาขา', key: 'branch_name',
                    render: (row) => <span className="text-gray-950 font-bold">{row.branch_name}</span>,
                  },
                  {
                    header: 'พนักงานขาย', key: 'sales_name',
                    render: (row) => <span className="text-gray-950 font-bold">{row.sales_name}</span>,
                  },
                  {
                    header: 'ลูกค้า', key: 'customer_name',
                    render: (row) => <span className="text-gray-950 font-bold">{row.customer_name}</span>,
                  },
                  {
                    header: 'ยี่ห้อ / รุ่น / สี',
                    render: (row) => (
                      <div className="flex flex-col">
                        <span className="text-gray-950 font-bold">{row.brand_name} {row.model_name}</span>
                        <span className="text-gray-400 text-[12px] font-semibold">{row.type_name} · {row.color_name}</span>
                      </div>
                    ),
                  },
                  {
                    header: 'แหล่งจอง', align: 'center',
                    render: (row) => (
                      <span className={`px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-widest ${
                        row.booking_source === 'ipad' ? 'bg-blue-50 text-blue-600 border border-blue-200' : 'bg-gray-50 text-gray-500 border border-gray-200'
                      }`}>
                        {row.booking_source === 'ipad' ? 'IPAD' : 'ทั่วไป'}
                      </span>
                    ),
                  },
                  {
                    header: 'เงินจอง', align: 'right',
                    render: (row) => (
                      <span className="text-gray-950 font-bold tabular-nums">
                        {(row.deposit_amount || 0).toLocaleString('th-TH', { minimumFractionDigits: 2 })}
                      </span>
                    ),
                  },
                ]}
                pagination={{
                  currentPage, totalItems: totalResults, pageSize,
                  onPageChange: setCurrentPage,
                  onPageSizeChange: (size) => { setPageSize(size); setCurrentPage(1); },
                }}
                footer={
                  <div className="bg-gray-50/80 px-10 py-8 border-t-2 border-gray-100">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                      <div className="flex items-center gap-4">
                        <span className="text-sm font-bold text-gray-400 uppercase tracking-widest">สรุปรายการจองทั้งสิ้น:</span>
                        <div className="px-4 py-2 bg-white rounded-xl border border-gray-100 shadow-inner">
                          <span className="text-2xl font-black text-gray-950 tracking-tighter">{processedData.length} รายการ</span>
                        </div>
                      </div>
                      <div className="flex flex-col items-end">
                        <span className="text-base font-semibold text-orange-500 mb-2">ยอดเงินจองรวมสุทธิ</span>
                        <div className="flex items-baseline gap-2">
                          <span className="text-4xl font-black text-gray-950 tracking-tighter tabular-nums leading-none">
                            {grandDeposit.toLocaleString('th-TH', { minimumFractionDigits: 2 })}
                          </span>
                          <span className="text-sm font-bold text-gray-400 uppercase">บาท</span>
                        </div>
                      </div>
                    </div>
                  </div>
                }
              />
            </div>
          )}
        </div>

        {/* ── Right: Filter Panel ─────────────────────────────────────────── */}
        <div className="w-[280px] shrink-0 overflow-y-auto p-6 space-y-6 bg-white border-l border-gray-100">
          <div className="flex items-center gap-2">
            <TbFilter size={18} className="text-gray-400" />
            <h3 className="text-[14px] font-bold text-gray-700">ตัวกรองข้อมูล</h3>
          </div>
          <div>
            <label className="text-base font-semibold text-gray-700 ml-1">เรียงลำดับข้อมูล</label>
            <SidebarToggle value={sort} options={sortOptionsdata} onChange={setSort} />
          </div>
          <div className="space-y-3">
            <label className="text-base font-semibold text-gray-700 ml-1">ประเภทเครื่องพิมพ์</label>
            <SidebarToggle value={printerType} options={printerOptions} onChange={setPrinterType} />
          </div>
          {summaryRows.length > 0 && (
            <div className="space-y-2">
              <label className="text-[11px] font-bold text-gray-400 uppercase tracking-widest">สรุปผล</label>
              <div className="bg-gray-50 rounded-2xl border border-gray-100 p-4 space-y-3 shadow-inner">
                <div className="flex justify-between items-center">
                  <span className="text-[12px] font-bold text-gray-400">รายการ</span>
                  <span className="text-[14px] font-bold text-gray-900">{summaryRows.length} รายการ</span>
                </div>
                <div className="w-full h-px bg-gray-100" />
                <div className="flex justify-between items-center">
                  <span className="text-[12px] font-bold text-gray-400">เงินจองรวม</span>
                  <span className="text-[13px] font-bold text-indigo-700 tabular-nums">
                    {summaryRows.reduce((s, r) => s + r.deposit_amount, 0).toLocaleString('th-TH', { minimumFractionDigits: 2 })}
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ── Lookup Modals — Tab 1 ───────────────────────────────────────────── */}
      <LookupModal open={modals.customer} title="เลือกลูกค้า"
        columns={[{ key: 'customer_id', label: 'รหัสลูกค้า' }, { key: 'customer_name', label: 'ชื่อลูกค้า' }]}
        data={[]} onClose={() => setModal('customer', false)}
        onSelect={(s: any) => { setFilters((p) => ({ ...p, customer_id: String(s.customer_id) })); setModal('customer', false); }}
      />
      <LookupModal open={modals.customer_group} title="เลือกกลุ่มลูกค้า"
        columns={[{ key: 'group_code', label: 'รหัส' }, { key: 'group_name', label: 'ชื่อกลุ่ม' }]}
        data={[]} onClose={() => setModal('customer_group', false)}
        onSelect={(s: any) => { setFilters((p) => ({ ...p, customer_group: String(s.group_code), customer_group_name: String(s.group_name) })); setModal('customer_group', false); }}
      />
      <LookupModal open={modals.district} title="เลือกอำเภอ"
        columns={[{ key: 'district_code', label: 'รหัส' }, { key: 'district_name', label: 'ชื่ออำเภอ' }]}
        data={[]} onClose={() => setModal('district', false)}
        onSelect={(s: any) => { setFilters((p) => ({ ...p, district: String(s.district_code), district_name: String(s.district_name) })); setModal('district', false); }}
      />
      <LookupModal open={modals.subdistrict} title="เลือกตำบล"
        columns={[{ key: 'subdistrict_code', label: 'รหัส' }, { key: 'subdistrict_name', label: 'ชื่อตำบล' }]}
        data={[]} onClose={() => setModal('subdistrict', false)}
        onSelect={(s: any) => { setFilters((p) => ({ ...p, subdistrict: String(s.subdistrict_code), subdistrict_name: String(s.subdistrict_name) })); setModal('subdistrict', false); }}
      />
      <LookupModal open={modals.province} title="เลือกจังหวัด"
        columns={[{ key: 'province_code', label: 'รหัส' }, { key: 'province_name', label: 'ชื่อจังหวัด' }]}
        data={[]} onClose={() => setModal('province', false)}
        onSelect={(s: any) => { setFilters((p) => ({ ...p, province: String(s.province_code), province_name: String(s.province_name) })); setModal('province', false); }}
      />
      <LookupModal open={modals.customer_grade} title="เลือกเกรดลูกค้า"
        columns={[{ key: 'grade_code', label: 'รหัส' }, { key: 'grade_name', label: 'ชื่อเกรด' }]}
        data={[]} onClose={() => setModal('customer_grade', false)}
        onSelect={(g: any) => { setFilters((p) => ({ ...p, customer_grade: String(g.grade_code), customer_grade_name: String(g.grade_name) })); setModal('customer_grade', false); }}
      />

      {/* ── Lookup Modals — Tab 2 ───────────────────────────────────────────── */}
      <LookupModal open={modals.v_product_type} title="เลือกประเภทรถ"
        columns={[{ key: 'code', label: 'รหัส' }, { key: 'name', label: 'ประเภทรถ' }]}
        data={[]} onClose={() => setModal('v_product_type', false)}
        onSelect={(s: any) => { setVehicleFilters((p) => ({ ...p, product_type: String(s.code), product_type_name: String(s.name) })); setModal('v_product_type', false); }}
      />
      <LookupModal open={modals.v_brand} title="เลือกยี่ห้อสินค้า"
        columns={[{ key: 'brand_code', label: 'รหัส' }, { key: 'brand_name', label: 'ยี่ห้อ' }]}
        data={brands} onClose={() => setModal('v_brand', false)}
        onSelect={(b: any) => { setVehicleFilters((p) => ({ ...p, brand: String(b.brand_id), brand_name: String(b.brand_name) })); setModal('v_brand', false); }}
      />
      <LookupModal open={modals.v_model} title="เลือกรุ่นสินค้า"
        columns={[{ key: 'model_code', label: 'รหัส' }, { key: 'model_name', label: 'รุ่น' }]}
        data={models.filter((m) => !vehicleFilters.brand || m.brand_id === Number(vehicleFilters.brand))}
        onClose={() => setModal('v_model', false)}
        onSelect={(m: any) => { setVehicleFilters((p) => ({ ...p, model: String(m.model_id), model_name: String(m.model_name) })); setModal('v_model', false); }}
      />
      <LookupModal open={modals.v_variant} title="เลือกแบบ"
        columns={[{ key: 'variant_code', label: 'รหัส' }, { key: 'variant_name', label: 'แบบ' }]}
        data={[]} onClose={() => setModal('v_variant', false)}
        onSelect={(v: any) => { setVehicleFilters((p) => ({ ...p, variant: String(v.variant_code), variant_name: String(v.variant_name) })); setModal('v_variant', false); }}
      />
      <LookupModal open={modals.v_color} title="เลือกสี"
        columns={[{ key: 'color_code', label: 'รหัส' }, { key: 'color_name', label: 'ชื่อสี' }]}
        data={colors} onClose={() => setModal('v_color', false)}
        onSelect={(c: any) => { setVehicleFilters((p) => ({ ...p, color: String(c.color_id || c.coler_id), color_name: String(c.color_name || c.coler_name) })); setModal('v_color', false); }}
      />
      <LookupModal open={modals.v_branch} title="เลือกสาขาลูกค้า"
        columns={[{ key: 'branch_code', label: 'รหัส' }, { key: 'branch_name', label: 'ชื่อสาขา' }]}
        data={branches} onClose={() => setModal('v_branch', false)}
        onSelect={(b: any) => { setVehicleFilters((p) => ({ ...p, branch: String(b.branch_id), branch_name: String(b.branch_name) })); setModal('v_branch', false); }}
      />
      <LookupModal open={modals.v_contract_no} title="เลือกเลขที่สัญญา"
        columns={[{ key: 'contract_no', label: 'เลขที่สัญญา' }, { key: 'customer_name', label: 'ชื่อลูกค้า' }]}
        data={[]} onClose={() => setModal('v_contract_no', false)}
        onSelect={(c: any) => { setVehicleFilters((p) => ({ ...p, contract_no: String(c.contract_no), contract_no_name: String(c.contract_no) })); setModal('v_contract_no', false); }}
      />

      <ScrollToTop containerRef={scrollRef} />
    </div>
  );
};

export default CustomerHistoryReport;