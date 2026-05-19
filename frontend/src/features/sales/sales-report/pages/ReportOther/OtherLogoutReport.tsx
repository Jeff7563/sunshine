import { useState, useRef, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { exportRawToExcel } from "../../../../stock/utils/excelUtils";
import { FaArrowLeft } from 'react-icons/fa6';
import {
  TbChartBar, TbFilter, TbPrinter, TbPlayerPlay,
  TbUser, TbDownload, TbFolder, TbBookmarkPlus,
  TbSortAscending, TbDeviceIpad, TbDeviceDesktop,
} from 'react-icons/tb';
import { useSetupBranch } from '../../../../parameters/setup-organization/branch/hooks/useSetupBranch';
import { useMotorcycleCategories } from '@/features/motorcycles/hooks/useMotorcycles';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { LookupModal, PageHeader, ScrollToTop, DashboardMainTable, LookupField } from '@/components';
import { usePagination } from '../../../../stock/hooks/usePagination';
import type { Account } from '@/features/auth/types';

// ─── Typess ────────────────────────────────────────────────────────────────────

type PrinterType = 'laser' | 'dot_matrix';
type SortType = 'booking_no' | 'model_color';
type BookingSource = 'all' | 'ipad' | 'general';
type StatusCar = 'รถเก่า' | 'รถใหม่' | 'ทั้งหมด' ;
type Sort = 'วันที่ขาย' | 'รหัสลูกค้า' | 'เลขสัญญา' | 'เลขตัวถัง';
type ReportType = 'แบบเต็ม' | 'แบบย่อ' ;
type proviso = 'สรุป' | 'รายสัญญา' ;
type OptionEquipment = 'ของแถมภายใน' | 'ของแถมภายนอก' | 'ทั้งหมด'  ;
type OptionApprove = 'วันที่ใบคำขออนุมัติสินเชื่อ' | 'วันที่อนุมัติสินเชื่อ' ;
type StatusApprove = 'W: รอการพิจารณา' | 'P: ผ่านการอนุมัติสินเชื่อ' | 'C: ทำสัญญาแล้ว' | 'R: Reject' | 'U: ยกเลิกใบคำขอสินเชื่อ' | 'L: Lock สินเชื่อ' | 'ALL : ทั้งหมด';
type SalesType = 'ทั้งหมด' | 'ขายสด' | 'ขายไฟแนนซ์' | 'ขายเอเย่นต์' | 'ขายผ่อน' | 'อื่นๆ';

interface OtherLogoutReport {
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
  sales_type: SalesType;
}

// ─── Component ────────────────────────────────────────────────────────────────

const OtherLogoutReport = () => {
  const navigate = useNavigate();
  const scrollRef = useRef<HTMLDivElement>(null);
  const resultRef = useRef<HTMLDivElement>(null);
  const [processedData, setProcessedData] = useState<OtherLogoutReport[]>([]);

  const {
    currentPage, pageSize, paginatedItems: paginatedResults, totalItems: totalResults,
    setCurrentPage, setPageSize,
  } = usePagination(processedData);

  const { items: branches } = useSetupBranch();
  const { brands, models, colors } = useMotorcycleCategories();
  const auth = useAuth();
  const account = auth?.account as Account | null;
  const userName = account ? `${account.acc_fname} ${account.acc_lname}` : 'แอดมินระบบ';

  // ─── Filter state ──────────────────────────────────────────────────────────
  const [filters, setFilters] = useState({
    branch_id: '', branch_name: '-- ทั้งหมด --',
    sales_code: '',
    date_from: '', date_to: '',
    product_type: '', product_type_name: '',
    brand: '', brand_name: '',
    model: '', model_name: '',
    type_code: '', type_code_name: '',
    color: '', color_name: '',
    payment_type: '', payment_type_name: '',
    activities_type: '', activities_type_name: '', 
    customer_group: '', customer_group_name: '', 
    district: '', district_name: '',
    seller: '', seller_name: '', 
    subdistrict: '', subdistrict_name: '', 
    province: '', province_name: '', 
    month: String(new Date().getMonth() + 1),
    year: String(new Date().getFullYear() + 543),
    product_group: '-- ทั้งหมด -- ', product_group_name: '',

  });

  const [printerType, setPrinterType ] = useState<PrinterType>('dot_matrix');
  const [bookingSource, setBookingSource] = useState<BookingSource>('all');
  const [shouldScroll, setShouldScroll] = useState(false);
  const [statusCar, setStatusCar] = useState<StatusCar>('ทั้งหมด');
  const [sort , setSort] = useState<Sort>('วันที่ขาย');
  const [reportType, setReportType] = useState<ReportType>('แบบย่อ');
  const [proviso, setProviso] = useState<proviso>('สรุป');
  const [optionEquipment, setOptionEquipment] = useState<OptionEquipment>('ของแถมภายนอก');
  const [optionApprove, setOptionApprove] = useState<OptionApprove>('วันที่ใบคำขออนุมัติสินเชื่อ');
  const [statusApprove, setStatusApprove] = useState<StatusApprove>('ALL : ทั้งหมด');
  const [statusSales, setStatusSales] = useState<SalesType>('ทั้งหมด');

  
  // ─── Modals ────────────────────────────────────────────────────────────────
  const [modals, setModals] = useState({
    branch: false, sales: false, product_type: false, payment_type: false,
    brand: false, model: false, type_code: false, color: false,
    activities_type: false, customer_group: false, district: false, seller: false, subdistrict: false, province: false,
    product_group: false,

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

  // ─── Derived / computed data ───────────────────────────────────────────────
  // NOTE: Replace this mock logic with real hook (e.g. useCarReservation) when available.
  const summaryRows = useMemo<OtherLogoutReport[]>(() => {
    // TODO: replace with real data source
    return [];
  }, [filters, bookingSource]);

  const grandDeposit = processedData.reduce((s, r) => s + r.deposit_amount, 0);

  // ─── Styles ────────────────────────────────────────────────────────────────
  const inputCls =
    'w-full px-4 py-3 rounded-xl border border-gray-200 text-[14px] font-bold text-gray-950 focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10 outline-none bg-white transition-all shadow-sm group-hover/field:border-orange-300';
  const labelCls = 'text-base font-semibold text-gray-700 ml-1 mb-1';

  // ─── Sub-components ────────────────────────────────────────────────────────
  const LookupInput = ({
    label, value, onClick,
  }: { label: string; value: string; onClick: () => void }) => (
    <div className="flex flex-col group/field">
      <label className={labelCls}>{label}</label>
      <div className="relative flex overflow-hidden rounded-xl border border-gray-200 bg-white transition-all group-hover/field:border-orange-300 focus-within:ring-4 focus-within:ring-orange-500/10 focus-within:border-orange-500">
        <input
          readOnly
          value={value}
          placeholder="-- ทั้งหมด --"
          onClick={onClick}
          className="w-full px-4 py-3 text-[14px] font-bold text-gray-950 outline-none cursor-pointer bg-transparent"
        />
        <button
          onClick={onClick}
          className="px-4 bg-orange-500 text-white flex items-center justify-center hover:bg-orange-600 transition-colors"
        >
          <TbFolder size={20} />
        </button>
      </div>
    </div>
  );

  // ─── Sidebar option groups ─────────────────────────────────────────────────
  const printerOptions: { val: PrinterType; label: string }[] = [
    { val: 'laser', label: 'Laser Print' },
    { val: 'dot_matrix', label: 'Dot Matrix' },
  ];

  const bookingSourceOptions: { val: BookingSource; label: string; icon: any }[] = [
    { val: 'all', label: 'ทั้งหมด', icon: TbChartBar },
    { val: 'ipad', label: 'IPAD', icon: TbDeviceIpad },
    { val: 'general', label: 'ทั่วไป', icon: TbDeviceDesktop },
  ];
  const statusCarOptions: { val: StatusCar; label: string }[] = [
    { val: 'ทั้งหมด', label: 'ทั้งหมด' },
    { val: 'รถใหม่', label: 'รถใหม่' },
    { val: 'รถเก่า', label: 'รถเก่า' },
  ];
  const sortOptionsdata: { val: Sort; label: string }[] = [
    { val: 'วันที่ขาย', label: 'วันที่ขาย' },
    { val: 'รหัสลูกค้า', label: 'รหัสลูกค้า' },
    { val: 'เลขสัญญา', label: 'เลขสัญญา' },
    { val: 'เลขตัวถัง', label: 'เลขตัวถัง' },
  ];
  const reportTypeOptions: { val: ReportType; label: string }[] = [
    { val: 'แบบย่อ', label: 'แบบย่อ' },
    { val: 'แบบเต็ม', label: 'แบบเต็ม' },
  ];
  const provisoOptions: { val: proviso; label: string }[] = [
    { val: 'สรุป', label: 'สรุป' },
    { val: 'รายสัญญา', label: 'รายสัญญา' },
  ];
    const optionEquipmentOptions: { val: OptionEquipment; label: string }[] = [
    { val: 'ทั้งหมด', label: 'ทั้งหมด' },
    { val: 'ของแถมภายใน', label: 'ของแถมภายใน' },
    { val: 'ของแถมภายนอก', label: 'ของแถมภายนอก' },
    ];
    const optionApproveOptions: { val: OptionApprove; label: string }[] = [
    { val: 'วันที่ใบคำขออนุมัติสินเชื่อ', label: 'วันที่ใบคำขออนุมัติสินเชื่อ' },
    { val: 'วันที่อนุมัติสินเชื่อ', label: 'วันที่อนุมัติสินเชื่อ' },
    ];
    const statusApproveOptions: { val: StatusApprove; label: string }[] = [
    { val: 'ALL : ทั้งหมด', label: 'ALL : ทั้งหมด' },
    { val: 'W: รอการพิจารณา', label: 'W: รอการพิจารณา' },
    { val: 'P: ผ่านการอนุมัติสินเชื่อ', label: 'P: ผ่านการอนุมัติสินเชื่อ' },
    { val: 'C: ทำสัญญาแล้ว', label: 'C: ทำสัญญาแล้ว' },
    { val: 'R: Reject', label: 'R: Reject' },
    { val: 'U: ยกเลิกใบคำขอสินเชื่อ', label: 'U: ยกเลิกใบคำขอสินเชื่อ' },
    { val: 'L: Lock สินเชื่อ', label: 'L: Lock สินเชื่อ' },
    ];
    const statusSalesOptions: { val: SalesType; label: string }[] = [
    { val: 'ทั้งหมด', label: 'ทั้งหมด' },
    { val: 'ขายสด', label: 'ขายสด' },
    { val: 'ขายไฟแนนซ์', label: 'ขายไฟแนนซ์' },
    { val: 'ขายเอเย่นต์', label: 'ขายเอเย่นต์' },
    { val: 'ขายผ่อน', label: 'ขายผ่อน' },
    { val: 'อื่นๆ', label: 'อื่นๆ' },
    ];
  // ─── Sidebar toggle button renderer ───────────────────────────────────────
 
  const SidebarToggle = <T extends string>({
    value, options, onChange,
  }: {
    value: T;
    options: { val: T; label: string; icon?: any }[];
    onChange: (v: T) => void;
  }) => (
    <div className="grid grid-cols-1 gap-2">
      {options.map(({ val, label, icon: Icon }) => (
        <button
          key={val}
          onClick={() => onChange(val)}
          className={`w-full text-left px-5 py-3 rounded-xl text-[13px] font-bold transition-all border-2 flex items-center gap-3 ${
            value === val
              ? 'bg-gray-950 text-white border-gray-800 shadow-xl'
              : 'bg-white text-gray-500 border-gray-100 hover:border-orange-200 hover:text-orange-600'
          }`}
        >
          {value === val && <div className="w-1 h-5 bg-orange-500 rounded-full" />}
          {Icon && <Icon size={16} />}
          {label}
        </button>
      ))}
    </div>
  );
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
  // ─── Render ────────────────────────────────────────────────────────────────
  return (
    <div className="flex flex-col h-full bg-white overflow-hidden">

      {/* ── Top Bar ────────────────────────────────────────────────────────── */}
      <div className="sticky top-0 z-10 backdrop-blur-md bg-white/95 px-8 py-4 border-b border-gray-100 flex items-center justify-between gap-4 shrink-0 shadow-sm">
        <div className="flex-1 flex items-center gap-3">
          <button
            onClick={() => navigate('/sales/report')}
            className="p-2.5 bg-gray-50 hover:bg-gray-200 text-gray-500 rounded-xl transition-all border border-gray-100 shadow-inner"
          >
            <FaArrowLeft size={16} />
          </button>
          <PageHeader
            icon={TbBookmarkPlus}
            title="รายงานสัญญาที่ย้ายออกจากระบบ"
            breadcrumbs={[
              { label: 'ระบบการขาย', onClick: () => navigate('/sales') },
              { label: 'รายงาน', onClick: () => navigate('/sales/report') },
              { label: 'รายงานสัญญาที่ย้ายออกจากระบบ', active: true },
            ]}
          />
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => exportRawToExcel(processedData, 'LogoutReport.xlsx')}
            className="flex items-center gap-2 px-6 py-2.5 bg-white border-2 border-gray-200 rounded-xl text-[13px] font-bold text-gray-600 hover:bg-gray-50 transition-all shadow-sm"
          >
            <TbDownload size={18} className="text-gray-400" /> Export Excel
          </button>

          {/* Print — screen version triggers window.print(); for paper use printType */}
          <button
            onClick={() => window.print()}
            className="flex items-center gap-2 px-6 py-2.5 bg-white border-2 border-gray-200 rounded-xl text-[13px] font-bold text-gray-600 hover:bg-gray-50 transition-all shadow-sm"
          >
            <TbPrinter size={18} className="text-gray-400" /> Print
          </button>

          <button
            onClick={() => {
              setProcessedData(summaryRows);
              setShouldScroll(true);
            }}
            className="flex items-center gap-3 px-8 py-2.5 bg-orange-500 hover:bg-orange-600 text-white rounded-xl text-[13px] font-bold border border-orange-400 transition-all shadow-xl shadow-orange-200/50"
          >
            <TbPlayerPlay size={18} /> ประมวลผลหน้าจอ
          </button>
        </div>
      </div>
      {/* ── Main Content ───────────────────────────────────────────────────── */}
      <div className="flex-1 flex gap-0 overflow-hidden">       
        {/* Left: Filter Form */}
        <div ref={scrollRef} className="flex-1 overflow-y-auto p-8 space-y-5 border-r border-gray-100">
          <div className="grid grid-cols-2 gap-5"> 
            <LookupField 
                label="รหัสสาขา"
                value={filters.branch_name}
                onClick={() => setModal('branch', true)}
            />
               <LookupField 
                label="กลุ่มสินค้า"
                value={filters.product_group}
                onClick={() => setModal('product_group', true)}
            />
          </div>
          
  <div className="grid grid-cols-2 gap-5">  
             <div className="space-y-2">
                <label className={labelCls}>จากวันที่</label>
                <input
                    type="date"
                    value={filters.date_from}
                    onChange={(e) => setFilters((p) => ({ ...p, date_from: e.target.value }))}
                    className={inputCls}
                />
             </div>
             <div className="space-y-2">
                <label className={labelCls}>ถึงวันที่</label>
                <input
                    type="date"
                    value={filters.date_to}
                    onChange={(e) => setFilters((p) => ({ ...p, date_to: e.target.value }))}
                    className={inputCls}
                />
             </div>
             <div className="space-y-2">
                 <label className={labelCls}>รหัสสาขา</label>
                 <LookupInput
                        label=""
                        value={filters.branch_name}
                        onClick={() => setModal('branch', true)}
                    />
             </div>
          </div>
          {/* ── Result Table ──────────────────────────────────────────────── */}
          {processedData.length > 0 && (
            <div ref={resultRef} className="mt-8 print-section">
              <DashboardMainTable
                title="รายงานการเบิกอุปกรณ์และของแถม"
                subtitle={`รวมทั้งสิ้น: ${processedData.length} รายการ`}
                icon={TbBookmarkPlus}
                data={paginatedResults}
                columns={[
                  {
                    header: '#',
                    width: '60px',
                    align: 'center',
                    render: (_, idx) => (
                      <span className="text-gray-400 font-bold">
                        {(currentPage - 1) * pageSize + idx + 1}
                      </span>
                    ),
                  },
                  {
                    header: 'เลขที่ใบจอง',
                    key: 'booking_no',
                    render: (row) => (
                      <span className="text-orange-600 font-bold tracking-tight">{row.booking_no}</span>
                    ),
                  },
                  {
                    header: 'วันที่จอง',
                    key: 'booking_date',
                    render: (row) => (
                      <span className="text-gray-700 font-bold tabular-nums">{row.booking_date}</span>
                    ),
                  },
                  {
                    header: 'สาขา',
                    key: 'branch_name',
                    render: (row) => <span className="text-gray-950 font-bold">{row.branch_name}</span>,
                  },
                  {
                    header: 'พนักงานขาย',
                    key: 'sales_name',
                    render: (row) => <span className="text-gray-950 font-bold">{row.sales_name}</span>,
                  },
                  {
                    header: 'ลูกค้า',
                    key: 'customer_name',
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
                    header: 'แหล่งจอง',
                    align: 'center',
                    render: (row) => (
                      <span className={`px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-widest ${
                        row.booking_source === 'ipad'
                          ? 'bg-blue-50 text-blue-600 border border-blue-200'
                          : 'bg-gray-50 text-gray-500 border border-gray-200'
                      }`}>
                        {row.booking_source === 'ipad' ? 'IPAD' : 'ทั่วไป'}
                      </span>
                    ),
                  },
                  {
                    header: 'เงินจอง',
                    align: 'right',
                    render: (row) => (
                      <span className="text-gray-950 font-bold tabular-nums">
                        {(row.deposit_amount || 0).toLocaleString('th-TH', { minimumFractionDigits: 2 })}
                      </span>
                    ),
                  },
                ]}
                pagination={{
                  currentPage,
                  totalItems: totalResults,
                  pageSize,
                  onPageChange: setCurrentPage,
                  onPageSizeChange: (size) => { setPageSize(size); setCurrentPage(1); },
                }}
                footer={
                  <div className="bg-gray-50/80 px-10 py-8 border-t-2 border-gray-100">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                      <div className="flex items-center gap-4">
                        <span className="text-sm font-bold text-gray-400 uppercase tracking-widest">
                          สรุปรายการจองทั้งสิ้น:
                        </span>
                        <div className="px-4 py-2 bg-white rounded-xl border border-gray-100 shadow-inner">
                          <span className="text-2xl font-black text-gray-950 tracking-tighter">
                            {processedData.length} รายการ
                          </span>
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
        
        <div className="space-y-3">
            <label className="text-base font-semibold text-gray-700 ml-1">ประเภทการขาย</label>
            <SidebarToggle
                value={statusSales}
                options={statusSalesOptions}
                onChange={setStatusSales}              
            />
          </div>
         
           <div className="space-y-3">
            <label className="text-base font-semibold text-gray-700 ml-1">เรียงลำดับ</label>
            <SidebarToggle
                value={sort}
                options={sortOptionsdata}
                onChange={setSort}
            />
          </div>


              <div className="space-y-3">
            <label className="text-base font-semibold text-gray-700 ml-1">เครื่องพิมพ์</label>
            <SidebarToggle
                value={printerType}
                options={printerOptions}
                onChange={setPrinterType}
            />
            </div>
          
         

          {/* Live summary (before running) */}
          {summaryRows.length > 0 && (
            <div className="space-y-2">
              <label className="text-[11px] font-bold text-gray-400 uppercase tracking-widest">สรุปผล</label>
              <div className="bg-gray-50 rounded-2xl border border-gray-100 p-4 space-y-3 shadow-inner">
                <div className="flex justify-between items-center">
                  <span className="text-[12px] font-bold text-gray-400">รายการจอง</span>
                  <span className="text-[14px] font-bold text-gray-900">{summaryRows.length} รายการ</span>
                </div>
                <div className="w-full h-px bg-gray-100" />
                <div className="flex justify-between items-center">
                  <span className="text-[12px] font-bold text-gray-400">เงินจองรวม</span>
                  <span className="text-[13px] font-bold text-indigo-700 tabular-nums">
                    {summaryRows
                      .reduce((s, r) => s + r.deposit_amount, 0)
                      .toLocaleString('th-TH', { minimumFractionDigits: 2 })}
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
      {/* ── Lookup Modals ──────────────────────────────────────────────────── */}
      <LookupModal
        open={modals.branch}
        title="เลือกสาขา"
        columns={[{ key: 'branch_code', label: 'รหัส' }, { key: 'branch_name', label: 'ชื่อสาขา' }]}
        data={branches}
        onClose={() => setModal('branch', false)}
        onSelect={(s: any) => {
          setFilters((p) => ({ ...p, branch_id: String(s.branch_id), branch_name: String(s.branch_name) }));
          setModal('branch', false);
        }}
      />
      <LookupModal
        open={modals.sales}
        title="เลือกพนักงานขาย"
        columns={[{ key: 'sales_code', label: 'รหัส' }, { key: 'sales_name', label: 'ชื่อพนักงาน' }]}
        data={[]} // TODO: inject from useSalesStaff hook
        onClose={() => setModal('sales', false)}
        onSelect={(s: any) => {
          setFilters((p) => ({ ...p, sales_code: String(s.sales_code) }));
          setModal('sales', false);
        }}
      />
      <LookupModal
        open={modals.product_type}
        title="เลือกประเภทสินค้า"
        columns={[{ key: 'code', label: 'รหัส' }, { key: 'name', label: 'ประเภท' }]}
        data={[]} // TODO: inject from useProductTypes hook
        onClose={() => setModal('product_type', false)}
        onSelect={(t: any) => {
          setFilters((p) => ({ ...p, product_type: String(t.code), product_type_name: String(t.name) }));
          setModal('product_type', false);
        }}
      />
      <LookupModal
        open={modals.brand}
        title="เลือกยี่ห้อ"
        columns={[{ key: 'brand_code', label: 'รหัส' }, { key: 'brand_name', label: 'ยี่ห้อ' }]}
        data={brands}
        onClose={() => setModal('brand', false)}
        onSelect={(b: any) => {
          setFilters((p) => ({ ...p, brand: String(b.brand_id), brand_name: String(b.brand_name) }));
          setModal('brand', false);
        }}
      />
      <LookupModal
        open={modals.model}
        title="เลือกรุ่น"
        columns={[{ key: 'model_code', label: 'รหัส' }, { key: 'model_name', label: 'ชื่อรุ่น' }]}
        data={models.filter((m) => !filters.brand || m.brand_id === Number(filters.brand))}
        onClose={() => setModal('model', false)}
        onSelect={(m: any) => {
          setFilters((p) => ({ ...p, model: String(m.model_id), model_name: String(m.model_name) }));
          setModal('model', false);
        }}
      />
      <LookupModal
        open={modals.type_code}
        title="เลือกแบบ"
        columns={[{ key: 'code', label: 'รหัส' }, { key: 'name', label: 'ชื่อแบบ' }]}
        data={[]} // TODO: inject from useTypeCode hook
        onClose={() => setModal('type_code', false)}
        onSelect={(t: any) => {
          setFilters((p) => ({ ...p, type_code: String(t.code), type_code_name: String(t.name) }));
          setModal('type_code', false);
        }}
      />
      <LookupModal
        open={modals.color}
        title="เลือกสี"
        columns={[{ key: 'color_code', label: 'รหัส' }, { key: 'color_name', label: 'ชื่อสี' }]}
        data={colors}
        onClose={() => setModal('color', false)}
        onSelect={(c: any) => {
          setFilters((p) => ({
            ...p,
            color: String(c.color_id || c.coler_id),
            color_name: String(c.color_name || c.coler_name),
          }));
          setModal('color', false);
        }}
      />
      <ScrollToTop containerRef={scrollRef} />
    </div>
  );
};
export default OtherLogoutReport;