// หน้านี้แสดงรายงานผลการผ่านลูกค้าหรือสถานะลูกค้า
// นำเข้า LookupModal, PageHeader, ScrollToTop, DashboardMainTable จาก @/components

import { useState, useRef, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { exportRawToExcel } from "@/features/stock/utils/excelUtils";
import { FaArrowLeft } from 'react-icons/fa6';
import {
  TbChartBar, TbFilter, TbPrinter, TbPlayerPlay,
  TbUser, TbDownload, TbFolder, TbBookmarkPlus,
  TbSortAscending, TbDeviceIpad, TbDeviceDesktop,
} from 'react-icons/tb';
import { useSetupBranch } from '@/features/parameters/setup-organization/branch/hooks/useSetupBranch';
import { useMotorcycleCategories } from '@/features/motorcycles/hooks/useMotorcycles';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { LookupModal  } from '@/components';
import { PageHeader, ScrollToTop  } from '@/components';
import { DashboardMainTable } from '@/components/data-display';
import { usePagination } from '@/features/stock/hooks/usePagination';
import type { Account } from '@/features/auth/types';

// â”€â”€â”€ Types â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

type PrinterType = 'laser' | 'dot_matrix';
type SortType = 'booking_no' | 'model_color';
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
}

// â”€â”€â”€ Component â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

const BookingUnsoldReport = () => {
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
  const auth = useAuth();
  const account = auth?.account as Account | null;
  const userName = account ? `${account.acc_fname} ${account.acc_lname}` : 'à¹à¸­à¸”à¸¡à¸´à¸™à¸£à¸°à¸šà¸š';

  // â”€â”€â”€ Filter state â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  const [filters, setFilters] = useState({
    branch_id: '', branch_name: '',
    sales_code: '',
    date_from: '', date_to: '',
    product_type: '', product_type_name: '',
    brand: '', brand_name: '',
    model: '', model_name: '',
    type_code: '', type_code_name: '',
    color: '', color_name: '',
  });

  const [printerType, setPrinterType] = useState<PrinterType>('laser');
  const [sortType, setSortType] = useState<SortType>('booking_no');
  const [bookingSource, setBookingSource] = useState<BookingSource>('all');
  const [shouldScroll, setShouldScroll] = useState(false);

  // â”€â”€â”€ Modals â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  const [modals, setModals] = useState({
    branch: false, sales: false, product_type: false,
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

  // â”€â”€â”€ Derived / computed data â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  // NOTE: Replace this ui logic with real hook (e.g. useCarReservation) when available.
  const summaryRows = useMemo<CarReservationRow[]>(() => {
    // TODO: replace with real data source
    return [];
  }, [filters, bookingSource]);

  const grandDeposit = processedData.reduce((s, r) => s + r.deposit_amount, 0);

  // â”€â”€â”€ Styles â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  const inputCls =
    'w-full px-4 py-3 rounded-xl border border-gray-200 text-[14px] font-bold text-gray-950 focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10 outline-none bg-white transition-all shadow-sm group-hover/field:border-orange-300';
  const labelCls = 'text-base font-semibold text-gray-700 ml-1 mb-1';

  // â”€â”€â”€ Sub-components â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  const LookupInput = ({
    label, value, onClick,
  }: { label: string; value: string; onClick: () => void }) => (
    <div className="flex flex-col group/field">
      <label className={labelCls}>{label}</label>
      <div className="relative flex overflow-hidden rounded-xl border border-gray-200 bg-white transition-all group-hover/field:border-orange-300 focus-within:ring-4 focus-within:ring-orange-500/10 focus-within:border-orange-500">
        <input
          readOnly
          value={value}
          placeholder="-- à¸—à¸±à¹‰à¸‡à¸«à¸¡à¸” --"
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

  // â”€â”€â”€ Sidebar option groups â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  const printerOptions: { val: PrinterType; label: string }[] = [
    { val: 'laser', label: 'Laser Print' },
    { val: 'dot_matrix', label: 'Dot Matrix' },
  ];

  const sortOptions: { val: SortType; label: string }[] = [
    { val: 'booking_no', label: 'à¹€à¸£à¸µà¸¢à¸‡à¸•à¸²à¸¡à¹ƒà¸šà¸ˆà¸­à¸‡' },
    { val: 'model_color', label: 'à¹€à¸£à¸µà¸¢à¸‡à¸•à¸²à¸¡à¸£à¸¸à¹ˆà¸™ à¹à¸šà¸š à¸ªà¸µ' },
  ];

  const bookingSourceOptions: { val: BookingSource; label: string; icon: any }[] = [
    { val: 'all', label: 'à¸—à¸±à¹‰à¸‡à¸«à¸¡à¸”', icon: TbChartBar },
    { val: 'ipad', label: 'IPAD', icon: TbDeviceIpad },
    { val: 'general', label: 'à¸—à¸±à¹ˆà¸§à¹„à¸›', icon: TbDeviceDesktop },
  ];

  // â”€â”€â”€ Sidebar toggle button renderer â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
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
          className={`w-full text-left px-5 py-3 rounded-xl text-[13px] font-bold transition-all border-2 flex items-center gap-3 ${value === val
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

  // â”€â”€â”€ Render â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  return (
    <div className="flex flex-col h-full bg-white overflow-hidden">

      {/* â”€â”€ Top Bar â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */}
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
            title="à¸£à¸²à¸¢à¸‡à¸²à¸™à¸à¸²à¸£à¸‚à¸²à¸¢à¸£à¸–à¸ˆà¸­à¸‡"
            breadcrumbs={[
              { label: 'à¸£à¸°à¸šà¸šà¸à¸²à¸£à¸‚à¸²à¸¢', onClick: () => navigate('/sales') },
              { label: 'à¸£à¸²à¸¢à¸‡à¸²à¸™', onClick: () => navigate('/sales/report') },
              { label: 'à¸£à¸²à¸¢à¸‡à¸²à¸™à¸à¸²à¸£à¸‚à¸²à¸¢à¸£à¸–à¸ˆà¸­à¸‡', active: true },
            ]}
          />
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => exportRawToExcel(processedData, 'BookingUnsoldReport.xlsx')}
            className="flex items-center gap-2 px-6 py-2.5 bg-white border-2 border-gray-200 rounded-xl text-[13px] font-bold text-gray-600 hover:bg-gray-50 transition-all shadow-sm"
          >
            <TbDownload size={18} className="text-gray-400" /> Export Excel
          </button>

          {/* Print â€” screen version triggers window.print(); for paper use printType */}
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
            <TbPlayerPlay size={18} /> à¸›à¸£à¸°à¸¡à¸§à¸¥à¸œà¸¥à¸«à¸™à¹‰à¸²à¸ˆà¸­
          </button>
        </div>
      </div>

      {/* â”€â”€ Main Content â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */}
      <div className="flex-1 flex gap-0 overflow-hidden">

        {/* Left: Filter Form */}
        <div ref={scrollRef} className="flex-1 overflow-y-auto p-8 space-y-5 border-r border-gray-100">

          <div className="grid grid-cols-2 gap-5">

            {/* Row 1 â€” Branch & Sales code */}
            <LookupInput
              label="à¸ˆà¸­à¸‡à¸—à¸µà¹ˆà¸ªà¸²à¸‚à¸²"
              value={filters.branch_name}
              onClick={() => setModal('branch', true)}
            />
            <div className="space-y-2 flex flex-col group/field">
              <label className={labelCls}>à¸£à¸«à¸±à¸ªà¸žà¸™à¸±à¸à¸‡à¸²à¸™à¸‚à¸²à¸¢</label>
              <div className="relative flex overflow-hidden rounded-xl border border-gray-200 bg-white transition-all group-hover/field:border-orange-300 focus-within:ring-4 focus-within:ring-orange-500/10 focus-within:border-orange-500">
                <input
                  type="text"
                  value={filters.sales_code}
                  placeholder="-- à¸—à¸±à¹‰à¸‡à¸«à¸¡à¸” --"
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

            {/* Row 2 â€” Date range */}
            <div className="space-y-2">
              <label className={labelCls}>à¸§à¸±à¸™à¸—à¸µà¹ˆà¸ˆà¸­à¸‡ (à¸ˆà¸²à¸)</label>
              <input
                type="date"
                value={filters.date_from}
                onChange={(e) => setFilters((p) => ({ ...p, date_from: e.target.value }))}
                className={inputCls}
              />
            </div>
            <div className="space-y-2">
              <label className={labelCls}>à¸–à¸¶à¸‡à¸§à¸±à¸™à¸—à¸µà¹ˆà¸ˆà¸­à¸‡</label>
              <input
                type="date"
                value={filters.date_to}
                onChange={(e) => setFilters((p) => ({ ...p, date_to: e.target.value }))}
                className={inputCls}
              />
            </div>

            {/* Row 3 â€” Product type & Brand */}
            <LookupInput
              label="à¸›à¸£à¸°à¹€à¸ à¸—à¸ªà¸´à¸™à¸„à¹‰à¸²"
              value={filters.product_type_name}
              onClick={() => setModal('product_type', true)}
            />
            <LookupInput
              label="à¸¢à¸µà¹ˆà¸«à¹‰à¸­"
              value={filters.brand_name}
              onClick={() => setModal('brand', true)}
            />

            {/* Row 4 â€” Model & Type */}
            <LookupInput
              label="à¸£à¸¸à¹ˆà¸™"
              value={filters.model_name}
              onClick={() => setModal('model', true)}
            />
            <LookupInput
              label="à¹à¸šà¸š"
              value={filters.type_code_name}
              onClick={() => setModal('type_code', true)}
            />

            {/* Row 5 â€” Color (half row) */}
            <LookupInput
              label="à¸ªà¸µ"
              value={filters.color_name}
              onClick={() => setModal('color', true)}
            />
            <div /> {/* spacer */}
          </div>

          {/* â”€â”€ Result Table â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */}
          {processedData.length > 0 && (
            <div ref={resultRef} className="mt-8 print-section">
              <DashboardMainTable
                title="à¸£à¸²à¸¢à¸‡à¸²à¸™à¸à¸²à¸£à¸£à¸±à¸šà¸ˆà¸­à¸‡à¸£à¸–"
                subtitle={`à¸£à¸§à¸¡à¸—à¸±à¹‰à¸‡à¸ªà¸´à¹‰à¸™: ${processedData.length} à¸£à¸²à¸¢à¸à¸²à¸£`}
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
                    header: 'à¹€à¸¥à¸‚à¸—à¸µà¹ˆà¹ƒà¸šà¸ˆà¸­à¸‡',
                    key: 'booking_no',
                    render: (row) => (
                      <span className="text-orange-600 font-bold tracking-tight">{row.booking_no}</span>
                    ),
                  },
                  {
                    header: 'à¸§à¸±à¸™à¸—à¸µà¹ˆà¸ˆà¸­à¸‡',
                    key: 'booking_date',
                    render: (row) => (
                      <span className="text-gray-700 font-bold tabular-nums">{row.booking_date}</span>
                    ),
                  },
                  {
                    header: 'à¸ªà¸²à¸‚à¸²',
                    key: 'branch_name',
                    render: (row) => <span className="text-gray-950 font-bold">{row.branch_name}</span>,
                  },
                  {
                    header: 'à¸žà¸™à¸±à¸à¸‡à¸²à¸™à¸‚à¸²à¸¢',
                    key: 'sales_name',
                    render: (row) => <span className="text-gray-950 font-bold">{row.sales_name}</span>,
                  },
                  {
                    header: 'à¸¥à¸¹à¸à¸„à¹‰à¸²',
                    key: 'customer_name',
                    render: (row) => <span className="text-gray-950 font-bold">{row.customer_name}</span>,
                  },
                  {
                    header: 'à¸¢à¸µà¹ˆà¸«à¹‰à¸­ / à¸£à¸¸à¹ˆà¸™ / à¸ªà¸µ',
                    render: (row) => (
                      <div className="flex flex-col">
                        <span className="text-gray-950 font-bold">{row.brand_name} {row.model_name}</span>
                        <span className="text-gray-400 text-[12px] font-semibold">{row.type_name} Â· {row.color_name}</span>
                      </div>
                    ),
                  },
                  {
                    header: 'à¹à¸«à¸¥à¹ˆà¸‡à¸ˆà¸­à¸‡',
                    align: 'center',
                    render: (row) => (
                      <span className={`px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-widest ${row.booking_source === 'ipad'
                          ? 'bg-blue-50 text-blue-600 border border-blue-200'
                          : 'bg-gray-50 text-gray-500 border border-gray-200'
                        }`}>
                        {row.booking_source === 'ipad' ? 'IPAD' : 'à¸—à¸±à¹ˆà¸§à¹„à¸›'}
                      </span>
                    ),
                  },
                  {
                    header: 'à¹€à¸‡à¸´à¸™à¸ˆà¸­à¸‡',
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
                          à¸ªà¸£à¸¸à¸›à¸£à¸²à¸¢à¸à¸²à¸£à¸ˆà¸­à¸‡à¸—à¸±à¹‰à¸‡à¸ªà¸´à¹‰à¸™:
                        </span>
                        <div className="px-4 py-2 bg-white rounded-xl border border-gray-100 shadow-inner">
                          <span className="text-2xl font-black text-gray-950 tracking-tighter">
                            {processedData.length} à¸£à¸²à¸¢à¸à¸²à¸£
                          </span>
                        </div>
                      </div>
                      <div className="flex flex-col items-end">
                        <span className="text-base font-semibold text-orange-500 mb-2">à¸¢à¸­à¸”à¹€à¸‡à¸´à¸™à¸ˆà¸­à¸‡à¸£à¸§à¸¡à¸ªà¸¸à¸—à¸˜à¸´</span>
                        <div className="flex items-baseline gap-2">
                          <span className="text-4xl font-black text-gray-950 tracking-tighter tabular-nums leading-none">
                            {grandDeposit.toLocaleString('th-TH', { minimumFractionDigits: 2 })}
                          </span>
                          <span className="text-sm font-bold text-gray-400 uppercase">à¸šà¸²à¸—</span>
                        </div>
                      </div>
                    </div>
                  </div>
                }
              />
            </div>
          )}
        </div>

        {/* â”€â”€ Right: Filter Panel â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */}
        <div className="w-[280px] shrink-0 overflow-y-auto p-6 space-y-6 bg-white border-l border-gray-100">
          <div className="flex items-center gap-2">
            <TbFilter size={18} className="text-gray-400" />
            <h3 className="text-[14px] font-bold text-gray-700">à¸•à¸±à¸§à¸à¸£à¸­à¸‡à¸‚à¹‰à¸­à¸¡à¸¹à¸¥</h3>
          </div>

          {/* Printer type */}
          <div className="space-y-3">
            <label className="text-base font-semibold text-gray-700 ml-1">à¸›à¸£à¸°à¹€à¸ à¸—à¹€à¸„à¸£à¸·à¹ˆà¸­à¸‡à¸žà¸´à¸¡à¸žà¹Œ</label>
            <SidebarToggle
              value={printerType}
              options={printerOptions}
              onChange={setPrinterType}
            />
          </div>

          {/* Sort type */}
          <div className="space-y-3">
            <label className="text-base font-semibold text-gray-700 ml-1 flex items-center gap-2">
              <TbSortAscending size={16} className="text-gray-400" /> à¸à¸²à¸£à¹€à¸£à¸µà¸¢à¸‡à¹ƒà¸™à¸£à¸²à¸¢à¸‡à¸²à¸™
            </label>
            <SidebarToggle
              value={sortType}
              options={sortOptions}
              onChange={setSortType}
            />
          </div>

          {/* Booking source */}
          <div className="space-y-3">
            <label className="text-base font-semibold text-gray-700 ml-1">à¸£à¸¹à¸›à¹à¸šà¸šà¸à¸²à¸£à¸ˆà¸­à¸‡</label>
            <SidebarToggle
              value={bookingSource}
              options={bookingSourceOptions}
              onChange={setBookingSource}
            />
          </div>

          {/* Reporter info */}
          <div className="bg-gray-50/60 rounded-2xl border border-gray-100 p-4 space-y-1">
            <div className="flex items-center gap-2 text-gray-600">
              <TbUser size={16} />
              <span className="text-[11px] font-bold uppercase tracking-widest">à¹€à¸ˆà¹‰à¸²à¸«à¸™à¹‰à¸²à¸—à¸µà¹ˆà¸œà¸¹à¹‰à¸­à¸­à¸à¸£à¸²à¸¢à¸‡à¸²à¸™</span>
            </div>
            <p className="text-[13px] font-bold text-gray-800">{userName}</p>
          </div>

          {/* Live summary (before running) */}
          {summaryRows.length > 0 && (
            <div className="space-y-2">
              <label className="text-[11px] font-bold text-gray-400 uppercase tracking-widest">à¸ªà¸£à¸¸à¸›à¸œà¸¥</label>
              <div className="bg-gray-50 rounded-2xl border border-gray-100 p-4 space-y-3 shadow-inner">
                <div className="flex justify-between items-center">
                  <span className="text-[12px] font-bold text-gray-400">à¸£à¸²à¸¢à¸à¸²à¸£à¸ˆà¸­à¸‡</span>
                  <span className="text-[14px] font-bold text-gray-900">{summaryRows.length} à¸£à¸²à¸¢à¸à¸²à¸£</span>
                </div>
                <div className="w-full h-px bg-gray-100" />
                <div className="flex justify-between items-center">
                  <span className="text-[12px] font-bold text-gray-400">à¹€à¸‡à¸´à¸™à¸ˆà¸­à¸‡à¸£à¸§à¸¡</span>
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

      {/* â”€â”€ Lookup Modals â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */}
      <LookupModal
        open={modals.branch}
        title="à¹€à¸¥à¸·à¸­à¸à¸ªà¸²à¸‚à¸²"
        columns={[{ key: 'branch_code', label: 'à¸£à¸«à¸±à¸ª' }, { key: 'branch_name', label: 'à¸Šà¸·à¹ˆà¸­à¸ªà¸²à¸‚à¸²' }]}
        data={branches}
        onClose={() => setModal('branch', false)}
        onSelect={(s: any) => {
          setFilters((p) => ({ ...p, branch_id: String(s.branch_id), branch_name: String(s.branch_name) }));
          setModal('branch', false);
        }}
      />
      <LookupModal
        open={modals.sales}
        title="à¹€à¸¥à¸·à¸­à¸à¸žà¸™à¸±à¸à¸‡à¸²à¸™à¸‚à¸²à¸¢"
        columns={[{ key: 'sales_code', label: 'à¸£à¸«à¸±à¸ª' }, { key: 'sales_name', label: 'à¸Šà¸·à¹ˆà¸­à¸žà¸™à¸±à¸à¸‡à¸²à¸™' }]}
        data={[]} // TODO: inject from useSalesStaff hook
        onClose={() => setModal('sales', false)}
        onSelect={(s: any) => {
          setFilters((p) => ({ ...p, sales_code: String(s.sales_code) }));
          setModal('sales', false);
        }}
      />
      <LookupModal
        open={modals.product_type}
        title="à¹€à¸¥à¸·à¸­à¸à¸›à¸£à¸°à¹€à¸ à¸—à¸ªà¸´à¸™à¸„à¹‰à¸²"
        columns={[{ key: 'code', label: 'à¸£à¸«à¸±à¸ª' }, { key: 'name', label: 'à¸›à¸£à¸°à¹€à¸ à¸—' }]}
        data={[]} // TODO: inject from useProductTypes hook
        onClose={() => setModal('product_type', false)}
        onSelect={(t: any) => {
          setFilters((p) => ({ ...p, product_type: String(t.code), product_type_name: String(t.name) }));
          setModal('product_type', false);
        }}
      />
      <LookupModal
        open={modals.brand}
        title="à¹€à¸¥à¸·à¸­à¸à¸¢à¸µà¹ˆà¸«à¹‰à¸­"
        columns={[{ key: 'brand_code', label: 'à¸£à¸«à¸±à¸ª' }, { key: 'brand_name', label: 'à¸¢à¸µà¹ˆà¸«à¹‰à¸­' }]}
        data={brands}
        onClose={() => setModal('brand', false)}
        onSelect={(b: any) => {
          setFilters((p) => ({ ...p, brand: String(b.brand_id), brand_name: String(b.brand_name) }));
          setModal('brand', false);
        }}
      />
      <LookupModal
        open={modals.model}
        title="à¹€à¸¥à¸·à¸­à¸à¸£à¸¸à¹ˆà¸™"
        columns={[{ key: 'model_code', label: 'à¸£à¸«à¸±à¸ª' }, { key: 'model_name', label: 'à¸Šà¸·à¹ˆà¸­à¸£à¸¸à¹ˆà¸™' }]}
        data={models.filter((m) => !filters.brand || m.brand_id === Number(filters.brand))}
        onClose={() => setModal('model', false)}
        onSelect={(m: any) => {
          setFilters((p) => ({ ...p, model: String(m.model_id), model_name: String(m.model_name) }));
          setModal('model', false);
        }}
      />
      <LookupModal
        open={modals.type_code}
        title="à¹€à¸¥à¸·à¸­à¸à¹à¸šà¸š"
        columns={[{ key: 'code', label: 'à¸£à¸«à¸±à¸ª' }, { key: 'name', label: 'à¸Šà¸·à¹ˆà¸­à¹à¸šà¸š' }]}
        data={[]} // TODO: inject from useTypeCode hook
        onClose={() => setModal('type_code', false)}
        onSelect={(t: any) => {
          setFilters((p) => ({ ...p, type_code: String(t.code), type_code_name: String(t.name) }));
          setModal('type_code', false);
        }}
      />
      <LookupModal
        open={modals.color}
        title="à¹€à¸¥à¸·à¸­à¸à¸ªà¸µ"
        columns={[{ key: 'color_code', label: 'à¸£à¸«à¸±à¸ª' }, { key: 'color_name', label: 'à¸Šà¸·à¹ˆà¸­à¸ªà¸µ' }]}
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

export default BookingUnsoldReport;
