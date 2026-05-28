// หน้านี้แสดงรายงานสรุปข้อมูลธนาคาร
// นำเข้า LookupModal, PageHeader, ScrollToTop, DashboardMainTable จาก @/components

import { useState, useRef, useEffect, useMemo } from 'react';
import { LookupInput, SidebarToggle } from '../../../components';
import { useNavigate } from 'react-router-dom';
import { exportRawToExcel } from "@/features/stock/utils/excelUtils";
import { FaArrowLeft } from 'react-icons/fa6';
import {
  TbFilter, TbPrinter, TbPlayerPlay,
  TbDownload, TbFolder, TbBookmarkPlus,
} from 'react-icons/tb';
import { useSetupBranch } from '@/features/parameters/setup-organization/branch/hooks/useSetupBranch';
import { useMotorcycleCategories } from '@/features/motorcycles/hooks/useMotorcycles';
import { LookupModal  } from '@/components';
import { PageHeader, ScrollToTop  } from '@/components';
import { DashboardMainTable } from '@/components/data-display';
import { usePagination } from '@/features/stock/hooks/usePagination';


// ─── Types ────────────────────────────────────────────────────────────────────

const UI_CAR_RESERVATIONS: any[] = [];

type PrinterType = 'laser' | 'dot_matrix';
type BookingSource = 'all' | 'ipad' | 'general';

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
}

function getTableColumns(currentPage: number, pageSize: number): any[] {
  return [
    {
      header: '#',
      width: '60px',
      align: 'center',
      render: (_: any, idx: number) => (
        <span className="text-gray-400 font-bold">
          {(currentPage - 1) * pageSize + idx + 1}
        </span>
      ),
    },
    {
      header: 'เลขที่ใบจอง',
      key: 'booking_no',
      render: (row: any) => (
        <span className="text-orange-600 font-bold tracking-tight">{row.booking_no}</span>
      ),
    },
    {
      header: 'วันที่จอง',
      key: 'booking_date',
      render: (row: any) => (
        <span className="text-gray-700 font-bold tabular-nums">{row.booking_date}</span>
      ),
    },
    {
      header: 'สาขา',
      key: 'branch_name',
      render: (row: any) => <span className="text-gray-950 font-bold">{row.branch_name}</span>,
    },
    {
      header: 'พนักงานขาย',
      key: 'sales_name',
      render: (row: any) => <span className="text-gray-950 font-bold">{row.sales_name}</span>,
    },
    {
      header: 'ลูกค้า',
      key: 'customer_name',
      render: (row: any) => <span className="text-gray-950 font-bold">{row.customer_name}</span>,
    },
    {
      header: 'ยี่ห้อ / รุ่น / สี',
      render: (row: any) => (
        <div className="flex flex-col">
          <span className="text-gray-950 font-bold">{row.brand_name} {row.model_name}</span>
          <span className="text-gray-400 text-[12px] font-semibold">{row.type_name} · {row.color_name}</span>
        </div>
      ),
    },
    {
      header: 'แหล่งจอง',
      align: 'center',
      render: (row: any) => (
        <span className={`px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-widest ${row.booking_source === 'ipad'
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
      render: (row: any) => (
        <span className="text-gray-950 font-bold tabular-nums">
          {(row.deposit_amount || 0).toLocaleString('th-TH', { minimumFractionDigits: 2 })}
        </span>
      ),
    },
  ];
}

function filterReservations(rows: CarReservationRow[], filters: any) {
  return rows.filter((row) => {
    if (filters.branch_id && row.branch_name !== filters.branch_name) return false;
    if (filters.sales_code && !row.sales_code.toLowerCase().includes(filters.sales_code.toLowerCase())) return false;
    if (filters.date_from && row.booking_date < filters.date_from) return false;
    if (filters.date_to && row.booking_date > filters.date_to) return false;
    if (filters.brand && row.brand_name !== filters.brand_name) return false;
    if (filters.model && row.model_name !== filters.model_name) return false;
    if (filters.type_code && row.type_name !== filters.type_code_name) return false;
    if (filters.color && row.color_name !== filters.color_name) return false;
    if (filters.product_type && row.product_type !== filters.product_type_name) return false;
    if (filters.payment_type && row.payment_type !== filters.payment_type_name) return false;
    return true;
  });
}

// ─── Component ────────────────────────────────────────────────────────────────

const CheckOrderReportRow = () => {
  const navigate = useNavigate();
  const scrollRef = useRef<HTMLDivElement>(null);
  const resultRef = useRef<HTMLDivElement>(null);
  const [processedData, setProcessedData] = useState<CarReservationRow[]>([]);

  const {
    currentPage, pageSize, paginatedItems: paginatedResults, totalItems: totalResults,
    setCurrentPage, setPageSize,
  } = usePagination(processedData);

  const { items: branches } = useSetupBranch();
  const { brands, models, colors } = useMotorcycleCategories();
  // const auth = useAuth();
  // const account = auth?.account as Account | null;
  // const userName = account ? `${account.acc_fname} ${account.acc_lname}` : 'แอดมินระบบ';

  // ─── Filter state ──────────────────────────────────────────────────────────
  const [filters, setFilters] = useState({
    branch_id: '', branch_name: '',
    sales_code: '',
    date_from: '', date_to: '',
    product_type: '', product_type_name: '',
    brand: '', brand_name: '',
    model: '', model_name: '',
    type_code: '', type_code_name: '',
    color: '', color_name: '',
    payment_type: '', payment_type_name: '',

  });

  const [printerType, setPrinterType] = useState<PrinterType>('laser');
  // const [sortType, setSortType] = useState<SortType>('booking_no');
  // const [bookingSource, setBookingSource] = useState<BookingSource>('all');
  const [shouldScroll, setShouldScroll] = useState(false);

  // ─── Modals ────────────────────────────────────────────────────────────────
  const [modals, setModals] = useState({
    branch: false, sales: false, product_type: false, payment_type: false,
    brand: false, model: false, type_code: false, color: false,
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
  // NOTE: Replace this ui logic with real hook (e.g. useCarReservation) when available.
  const summaryRows = useMemo<CarReservationRow[]>(() => {
    return (UI_CAR_RESERVATIONS as CarReservationRow[]).filter((row) => {
      // 1. Branch filter
      if (filters.branch_id && row.branch_name !== filters.branch_name) return false;

      // 2. Salesperson filter
      if (filters.sales_code && !row.sales_code.toLowerCase().includes(filters.sales_code.toLowerCase())) return false;

      // 3. Date range filter
      if (filters.date_from && row.booking_date < filters.date_from) return false;
      if (filters.date_to && row.booking_date > filters.date_to) return false;

      // 4. Product Category filters
      if (filters.brand && row.brand_name !== filters.brand_name) return false;
      if (filters.model && row.model_name !== filters.model_name) return false;
      if (filters.type_code && row.type_name !== filters.type_code_name) return false;
      if (filters.color && row.color_name !== filters.color_name) return false;

      // 5. Payment & Product Type filters
      if (filters.product_type && row.product_type !== filters.product_type_name) return false;
      if (filters.payment_type && row.payment_type !== filters.payment_type_name) return false;

      return true;
    });
  }, [filters]);

  const grandDeposit = processedData.reduce((s, r) => s + r.deposit_amount, 0);

  // ─── Styles ────────────────────────────────────────────────────────────────
  const inputCls =
    'w-full px-4 py-3 rounded-xl border border-gray-200 text-[14px] font-bold text-gray-950 focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10 outline-none bg-white transition-all shadow-sm group-hover/field:border-orange-300';
  const labelCls = 'text-base font-semibold text-gray-700 ml-1 mb-1';

  // ─── Sidebar option groups ─────────────────────────────────────────────────
  const printerOptions: { val: PrinterType; label: string }[] = [
    { val: 'laser', label: 'Laser Print' },
    { val: 'dot_matrix', label: 'Dot Matrix' },
  ];

  /* 
  const sortOptions: { val: SortType; label: string }[] = [
    { val: 'booking_no', label: 'เรียงตามใบจอง' },
    { val: 'model_color', label: 'เรียงตามรุ่น แบบ สี' },
  ];
  */

  /* 
  const bookingSourceOptions: { val: BookingSource; label: string; icon: any }[] = [
    { val: 'all', label: 'ทั้งหมด', icon: TbChartBar },
    { val: 'ipad', label: 'IPAD', icon: TbDeviceIpad },
    { val: 'general', label: 'ทั่วไป', icon: TbDeviceDesktop },
  ];
  */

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
            title="รายงานตรวจสอบการบันทึกการขายสด"
            breadcrumbs={[
              { label: 'ระบบการขาย', onClick: () => navigate('/sales') },
              { label: 'รายงาน', onClick: () => navigate('/sales/report') },
              { label: 'รายงานตรวจสอบการบันทึกการขายสด', active: true },
            ]}
          />
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => exportRawToExcel(processedData, 'CheckOrderReport.xlsx')}
            className="flex items-center gap-2 px-6 py-2.5 bg-white border-2 border-gray-200 rounded-xl text-[13px] font-bold text-gray-600 hover:bg-gray-50 transition-all shadow-sm"
          >
            <TbDownload size={18} className="text-gray-400" /> Export Excel
          </button>

          {/* Print — screen version triggers globalThis.print(); for paper use printType */}
          <button
            onClick={() => globalThis.print()}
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

            {/* Row 1 — Branch & Sales code */}
            <LookupInput
              label="รหัสสาขา"
              value={filters.branch_id}
              onClick={() => setModal('branch', true)}
            />
            <div className="space-y-2 flex flex-col group/field">
              <label className={labelCls} htmlFor="sales_code">รหัสพนักงานขาย</label>
              <div className="relative flex overflow-hidden rounded-xl border border-gray-200 bg-white transition-all group-hover/field:border-orange-300 focus-within:ring-4 focus-within:ring-orange-500/10 focus-within:border-orange-500">
                <input
                  id="sales_code"
                  type="text"
                  value={filters.sales_code}
                  placeholder="-- ทั้งหมด --"
                  onChange={(e) => setFilters((p) => ({ ...p, sales_code: e.target.value }))}
                  className="w-full px-4 py-3 text-[14px] font-bold text-gray-950 outline-none bg-transparent"
                />
                <button
                  onClick={() => setModal('sales', true)}
                  className="px-4 bg-orange-500 text-white flex items-center justify-center hover:bg-orange-600 transition-colors"
                >
                  <TbFolder size={20} />
                </button>
              </div>
            </div>

            {/* Row 2 — Date range */}
            <div className="space-y-2">
              <label className={labelCls} htmlFor="date_from">วันที่จอง (จาก)</label>
              <input
                id="date_from"
                type="date"
                value={filters.date_from}
                onChange={(e) => setFilters((p) => ({ ...p, date_from: e.target.value }))}
                className={inputCls}
              />
            </div>
            <div className="space-y-2">
              <label className={labelCls} htmlFor="date_to">ถึงวันที่จอง</label>
              <input
                id="date_to"
                type="date"
                value={filters.date_to}
                onChange={(e) => setFilters((p) => ({ ...p, date_to: e.target.value }))}
                className={inputCls}
              />
            </div>

            <LookupInput

              label="ประเภทการชำระ"
              value={filters.payment_type_name}
              onClick={() => setModal('payment_type', true)}
            />

            <LookupInput
              label="กิจกรรมการขาย"
              value={filters.payment_type_name} //คิดตัวแปร/
              onClick={() => setModal('payment_type', true)}
            />

            <LookupInput
              label="กิจกรรมการขาย"
              value={filters.payment_type_name} //คิดตัวแปร/
              onClick={() => setModal('payment_type', true)}
            />

            <LookupInput
              label="กลุ่มลูกค้า"
              value={filters.payment_type_name} //คิดตัวแปร/
              onClick={() => setModal('payment_type', true)}
            />

            <LookupInput
              label="อำเภอ"
              value={filters.payment_type_name} //คิดตัวแปร/
              onClick={() => setModal('payment_type', true)}
            />

            {/* Row 3 — Product type & Brand */}
            <LookupInput
              label="ประเภทสินค้า"
              value={filters.product_type_name}
              onClick={() => setModal('product_type', true)}
            />
            <LookupInput
              label="ยี่ห้อ"
              value={filters.brand_name}
              onClick={() => setModal('brand', true)}
            />

            {/* Row 4 — Model & Type */}
            <LookupInput
              label="รุ่น"
              value={filters.model_name}
              onClick={() => setModal('model', true)}
            />
            <LookupInput
              label="แบบ"
              value={filters.type_code_name}
              onClick={() => setModal('type_code', true)}
            />

            {/* Row 5 — Color (half row) */}
            <LookupInput
              label="สี"
              value={filters.color_name}
              onClick={() => setModal('color', true)}
            />

            <LookupInput
              label="ผู้แนะนำการซื้อ"
              value={filters.color_name} //คิดตัวแปร
              onClick={() => setModal('color', true)}
            />

            <LookupInput
              label="ตำบล"
              value={filters.color_name} //คิดตัวแปร
              onClick={() => setModal('color', true)}
            />

            <LookupInput
              label="จังหวัด"
              value={filters.color_name} //คิดตัวแปร
              onClick={() => setModal('color', true)}
            />



            <div /> {/* spacer */}
          </div>

          {/* ── Result Table ──────────────────────────────────────────────── */}
          {processedData.length > 0 && (
            <div ref={resultRef} className="mt-8 print-section">
              <DashboardMainTable
                title="รายงานการรับจองรถ"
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
                      <span className={`px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-widest ${row.booking_source === 'ipad'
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



          {/* คิดตัวแปร*/}
          <div className="สถานะรถ">
            <label className="text-base font-semibold text-gray-700 ml-1">สถานะรถ</label>
            <SidebarToggle
              value={printerType}
              options={printerOptions}
              onChange={setPrinterType}
            />
          </div>
          {/* คิดตัวแปร*/}
          <div className="เรียงลำดับข้อมูล">
            <label className="text-base font-semibold text-gray-700 ml-1">เรียงลำดับข้อมูล</label>
            <SidebarToggle
              value={printerType}
              options={printerOptions}
              onChange={setPrinterType}
            />
          </div>
          {/* คิดตัวแปร*/}
          <div className="รูปแบบรายงาน">
            <label className="text-base font-semibold text-gray-700 ml-1">รูปแบบรายงาน</label>
            <SidebarToggle
              value={printerType}
              options={printerOptions}
              onChange={setPrinterType}
            />
          </div>
          {/* Printer type */}
          <div className="space-y-3">
            <div className="text-base font-semibold text-gray-700 ml-1">ประเภทเครื่องพิมพ์</div>
            <SidebarToggle
              value={printerType}
              options={printerOptions}
              onChange={setPrinterType}
            />
          </div>


          {/* Live summary (before running) */}
          {summaryRows.length > 0 && (
            <div className="space-y-2">
              <div className="text-[11px] font-bold text-gray-400 uppercase tracking-widest">สรุปผล</div>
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
            color: String(c.color_id),
            color_name: String(c.color_name),
          }));
          setModal('color', false);
        }}
      />

      <ScrollToTop containerRef={scrollRef} />
    </div>
  );
};

export default CheckOrderReportRow;
