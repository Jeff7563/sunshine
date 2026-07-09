import { usePresence } from '@/regionAPI/presence/hook';
import { 
  PageHeader, ScrollToTop,
  Button, DatePicker, SelectField,
  BodyText, SectionTitle,
} from '@/components';
import { useState, useRef, useEffect, useMemo } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { exportRawToExcel } from '@/regionAPI/st/st_excel_utils/utils/excelUtils';
import {
  TbFilter, TbPlayerPlay, TbUser,
  TbDownload, TbRefresh,
  TbCoins, TbChevronDown, TbChevronUp, TbHistory,
  TbArrowLeft
} from 'react-icons/tb';
import { useAuth } from '@/regionAPI/auth/useAuth';
import {
  StockHistoryTable,
  StockColumnPicker,
  useStockTableColumns,
} from '@/features/stock/components/dashboard';
import { usePagination } from '@/regionAPI/hooks/usePagination';
import { stStockReportAPI } from '@/regionAPI/st/st_stock_report';

const CANCEL_LOG_ALL_COLUMN_KEYS = ['index', 'cancel_date', 'cancel_no', 'ref_doc', 'cancel_type', 'chassis_no', 'amount', 'remark'];
const CANCEL_LOG_DEFAULT_VISIBLE_KEYS = [...CANCEL_LOG_ALL_COLUMN_KEYS];

interface CancelLogItem {
  id: number;
  cancel_no: string;      // เลขที่ใบยกเลิก
  cancel_date: string;    // วันที่ยกเลิก
  cancel_type: string;    // ประเภทการยกเลิก
  ref_doc_no: string;     // เลขที่เอกสารอ้างอิง
  ref_doc_date: string;   // วันที่เอกสารอ้างอิง
  chassis_no: string;     // เลขตัวถัง
  amount: number;         // จำนวนเงิน
  contract_no: string;    // เลขที่สัญญา
  remark: string;         // เหตุผลการยกเลิก
  created_by: string;     // ผู้ทำรายการ
}

const cancelTypeOptions = [
  { value: '', label: 'ทั้งหมด' },
  { value: 'STOCK_RECEIVE', label: 'การรับสินค้าเข้า (Stock Receive)' },
  { value: 'STOCK_TRANSFER', label: 'การโอนย้ายสินค้า (Stock Transfer)' },
  { value: 'STOCK_COST', label: 'การปรับต้นทุนรถ (Stock Cost)' },
];

const ReportCancelLogPage = () => {

  const _presenceAuth = useAuth();
  const _presenceAccount = _presenceAuth?.account;
  const _presenceUserName = _presenceAccount ? `${_presenceAccount.acc_fname || ''} ${_presenceAccount.acc_lname || ''}`.trim() || _presenceAccount.acc_user || 'User' : 'User';
  usePresence(
    _presenceUserName,
    'report-page',
    _presenceAccount?.branch_name || 'Sunshine',
    _presenceAccount?.department || 'ไม่ระบุแผนก'
  );
  const navigate = useNavigate();
  const location = useLocation();
  const auth = useAuth();
  const userName = (auth?.account as any)?.display_name || 'แอดมินระบบ';

  // Dynamic routing: detect if we came from /stock/extras or /stock/report
  const isFromExtras = location.pathname.includes('/extras/');
  const backPath = isFromExtras ? '/stock/extras' : '/stock/report';
  const backLabel = isFromExtras ? 'เพิ่มเติม' : 'รายงาน';
  const parentPath = isFromExtras ? '/stock/extras' : '/stock/report';

  const [filters, setFilters] = useState({ date_from: '', date_to: '', cancel_type: '' });
  const [processedData, setProcessedData] = useState<CancelLogItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [isFilterExpanded, setIsFilterExpanded] = useState(true);
  const [shouldScroll, setShouldScroll] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const resultRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  const {
    currentPage, pageSize, paginatedItems: paginatedLogs,
    setCurrentPage, setPageSize,
  } = usePagination(processedData);

  useEffect(() => {
    if (shouldScroll) {
      const timer = setTimeout(() => {
        resultRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        setShouldScroll(false);
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [shouldScroll]);

  const handleResetFilters = () => {
    setFilters({ date_from: '', date_to: '', cancel_type: '' });
    setProcessedData([]);
    setShowResults(false);
  };

  const handleProcess = async () => {
    setLoading(true);
    try {
      const result = await stStockReportAPI.getCancelLogs(filters);
      setProcessedData(result);
      setShowResults(true);
      setShouldScroll(true);
    } catch (error) {
      console.error('Failed to fetch cancel logs:', error);
    } finally {
      setLoading(false);
    }
  };

  const getDocTypeLabel = (type: string) => {
    switch (type) {
      case 'STOCK_RECEIVE': return 'ยกเลิกรับสินค้า';
      case 'STOCK_TRANSFER': return 'ยกเลิกโอนย้าย';
      case 'STOCK_COST': return 'ยกเลิกปรับต้นทุน';
      default: return type;
    }
  };

  const getDocTypeBadgeClass = (type: string) => {
    switch (type) {
      case 'STOCK_RECEIVE': return 'bg-blue-50 text-blue-700 border-blue-100';
      case 'STOCK_TRANSFER': return 'bg-purple-50 text-purple-700 border-purple-100';
      case 'STOCK_COST': return 'bg-amber-50 text-amber-700 border-amber-100';
      default: return 'bg-zinc-50 text-slate-700 border-zinc-100';
    }
  };

  const columnDefs = useMemo(
    () => [
      {
        key: 'index',
        header: '#',
        align: 'center' as const,
        width: '52px',
        sortable: false,
        render: (_row: CancelLogItem, index?: number) => (
          <BodyText as="span" className="text-slate-400 font-medium font-mono text-xs">
            {(currentPage - 1) * pageSize + (index ?? 0) + 1}
          </BodyText>
        ),
      },
      {
        key: 'cancel_date',
        header: 'วันที่ยกเลิก / ผู้ทำรายการ',
        render: (row: CancelLogItem) => (
          <div className="flex flex-col gap-0.5">
            <BodyText as="span" className="text-slate-800 font-semibold text-sm">{row.cancel_date}</BodyText>
            <BodyText as="span" className="text-[10px] font-bold text-slate-400 tracking-widest">BY: {row.created_by}</BodyText>
          </div>
        ),
      },
      {
        key: 'cancel_no',
        header: 'เลขที่เอกสารยกเลิก',
        render: (row: CancelLogItem) => (
          <BodyText as="span" className="text-primary-600 font-bold tracking-wider font-mono text-sm">
            {row.cancel_no}
          </BodyText>
        ),
      },
      {
        key: 'ref_doc',
        header: 'เอกสารอ้างอิง / วันที่',
        render: (row: CancelLogItem) => (
          <div className="flex flex-col gap-0.5">
            <BodyText as="span" className="text-indigo-600 font-semibold text-sm">{row.ref_doc_no}</BodyText>
            <BodyText as="span" className="text-[10px] font-bold text-slate-400 tracking-widest">{row.ref_doc_date}</BodyText>
          </div>
        ),
      },
      {
        key: 'cancel_type',
        header: 'ประเภทเอกสาร',
        render: (row: CancelLogItem) => (
          <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold border ${getDocTypeBadgeClass(row.cancel_type)} whitespace-nowrap`}>
            {getDocTypeLabel(row.cancel_type)}
          </span>
        ),
      },
      {
        key: 'chassis_no',
        header: 'เลขตัวถัง (VIN)',
        render: (row: CancelLogItem) => (
          <div className="flex flex-col gap-0.5">
            <BodyText as="span" className="text-slate-900 font-bold font-mono tracking-wider text-xs">{row.chassis_no}</BodyText>
            {row.contract_no !== '-' && (
              <BodyText as="span" className="text-[10px] font-semibold text-primary-500 uppercase tracking-widest">
                CONTRACT: {row.contract_no}
              </BodyText>
            )}
          </div>
        ),
      },
      {
        key: 'amount',
        header: 'ยอดเงิน (บาท)',
        align: 'right' as const,
        render: (row: CancelLogItem) => (
          <BodyText as="span" className="text-slate-900 font-black font-mono text-sm">
            {(row.amount || 0).toLocaleString('th-TH')}
          </BodyText>
        ),
      },
      {
        key: 'remark',
        header: 'สาเหตุการยกเลิก',
        render: (row: CancelLogItem) => (
          <BodyText as="span" className="text-slate-500 font-medium text-xs leading-relaxed block max-w-[200px]">
            {row.remark}
          </BodyText>
        ),
      },
    ],
    [currentPage, pageSize],
  );

  const { visibleColumns, handleColumnOrderChange, columnPickerProps } = useStockTableColumns(
    columnDefs,
    {
      allKeys: CANCEL_LOG_ALL_COLUMN_KEYS,
      defaultVisibleKeys: CANCEL_LOG_DEFAULT_VISIBLE_KEYS,
      pinnedKeys: ['index'],
      storageKey: 'stock.report.cancelLog.columns',
    },
  );

  return (
    <div className="flex flex-col h-full bg-slate-50/50 overflow-hidden">
      {/* Top Bar — Dynamic breadcrumb based on origin route */}
      <div className="sticky top-0 z-50 backdrop-blur-md bg-white/95 px-6 py-3 border-b border-zinc-200 flex items-center justify-between gap-4 shrink-0 shadow-sm">
        <div className="flex items-center gap-3 flex-1 min-w-0">
          <button
            onClick={() => navigate(backPath)}
            className="p-2 bg-zinc-50 hover:bg-slate-100 text-slate-500 rounded-xl transition-all border border-zinc-200 active:scale-95 shrink-0"
          >
            <TbArrowLeft size={18} />
          </button>
          <PageHeader
            icon={TbHistory}
            title="ตารางเก็บการยกเลิก"
            breadcrumbs={[
              { label: 'สต็อกสินค้า', onClick: () => navigate('/stock') },
              { label: backLabel, onClick: () => navigate(parentPath) },
              { label: 'รายงานการยกเลิก', active: true }
            ]}
          />
        </div>
        <div className="flex items-center gap-2 shrink-0">
          {processedData.length > 0 && (
            <Button
              variant="outline"
              size="sm"
              icon={TbDownload}
              onClick={() => exportRawToExcel(processedData, 'CancelLogReport.xlsx')}
            >
              Excel
            </Button>
          )}
          <Button
            variant="primary"
            size="sm"
            icon={TbPlayerPlay}
            onClick={handleProcess}
            disabled={loading}
          >
            {loading ? 'กำลังประมวลผล...' : 'ประมวลผล'}
          </Button>
        </div>
      </div>

      {/* Main Content */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto p-6 space-y-5">

        {/* Unified Filter Card */}
        <div className="bg-white rounded-xl border border-zinc-200 shadow-sm overflow-hidden">
          <div
            onClick={() => setIsFilterExpanded(!isFilterExpanded)}
            className="px-5 py-4 border-b border-zinc-100 flex items-center justify-between cursor-pointer hover:bg-zinc-50/50 transition-colors"
          >
            <div className="flex items-center gap-2">
              <TbFilter className="text-primary-500" size={18} />
              <SectionTitle as="h3" className="text-sm font-bold text-slate-700 m-0">เงื่อนไขการออกรายงาน</SectionTitle>
            </div>
            <button className="text-slate-400 hover:text-slate-600 transition-colors" onClick={(e) => { e.stopPropagation(); setIsFilterExpanded(!isFilterExpanded); }}>
              {isFilterExpanded ? <TbChevronUp size={18} /> : <TbChevronDown size={18} />}
            </button>
          </div>

          {isFilterExpanded && (
            <div className="p-5 space-y-5">
              {/* Filter Grid */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <DatePicker
                  label="ตั้งแต่วันที่ยกเลิก"
                  value={filters.date_from}
                  onChange={(val) => setFilters(p => ({ ...p, date_from: val }))}
                />
                <DatePicker
                  label="ถึงวันที่ยกเลิก"
                  value={filters.date_to}
                  onChange={(val) => setFilters(p => ({ ...p, date_to: val }))}
                />
                <SelectField
                  label="ประเภทเอกสารที่มีการยกเลิก"
                  value={filters.cancel_type}
                  onChange={(e) => setFilters(p => ({ ...p, cancel_type: e.target.value }))}
                  options={cancelTypeOptions}
                />
              </div>

              {/* Actions Row */}
              <div className="pt-4 border-t border-zinc-100 flex items-center justify-between gap-4">
                <div className="bg-amber-50 px-4 py-2.5 rounded-xl border border-amber-100 text-xs font-medium text-amber-800 flex items-center gap-2 flex-1">
                  <TbHistory size={15} />
                  รายงานแสดงประวัติการยกเลิกเอกสารสต็อกย้อนหลัง เพื่อการติดตามตรวจสอบ
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <Button variant="outline" size="sm" icon={TbRefresh} onClick={handleResetFilters}>
                    ล้างตัวกรอง
                  </Button>
                  <Button variant="primary" size="sm" icon={TbPlayerPlay} onClick={handleProcess} disabled={loading}>
                    {loading ? 'ประมวลผล...' : 'ประมวลผล'}
                  </Button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Results Section */}
        {showResults && (
          processedData.length > 0 ? (
            <div ref={resultRef} className="space-y-5 animate-in fade-in duration-300">
              {/* Summary Cards */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-white p-4 rounded-xl border border-zinc-200 shadow-sm flex items-center gap-4 hover:shadow-md transition-shadow">
                  <div className="w-10 h-10 rounded-xl bg-rose-50 text-rose-500 flex items-center justify-center shrink-0 border border-rose-100">
                    <TbHistory size={20} />
                  </div>
                  <div>
                    <div className="text-[10px] font-bold text-slate-400 tracking-wider uppercase">รายการยกเลิกทั้งหมด</div>
                    <div className="text-xl font-black text-slate-800 tracking-tight mt-0.5">
                      {processedData.length} <span className="text-xs font-medium text-slate-400">รายการ</span>
                    </div>
                  </div>
                </div>

                <div className="bg-white p-4 rounded-xl border border-zinc-200 shadow-sm flex items-center gap-4 hover:shadow-md transition-shadow">
                  <div className="w-10 h-10 rounded-xl bg-primary-50 text-primary-500 flex items-center justify-center shrink-0 border border-primary-100">
                    <TbUser size={20} />
                  </div>
                  <div>
                    <div className="text-[10px] font-bold text-slate-400 tracking-wider uppercase">ผู้ออกรายงาน</div>
                    <div className="text-sm font-bold text-slate-800 tracking-tight mt-0.5 truncate max-w-[140px]">{userName}</div>
                  </div>
                </div>

                <div className="bg-white p-4 rounded-xl border border-zinc-200 shadow-sm flex items-center gap-4 hover:shadow-md transition-shadow">
                  <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-500 flex items-center justify-center shrink-0 border border-emerald-100">
                    <TbCoins size={20} />
                  </div>
                  <div>
                    <div className="text-[10px] font-bold text-slate-400 tracking-wider uppercase">มูลค่ายกเลิกรวม</div>
                    <div className="text-xl font-black text-slate-800 tracking-tight mt-0.5">
                      {processedData.reduce((s, r) => s + (r.amount || 0), 0).toLocaleString('th-TH')} <span className="text-xs font-medium text-slate-400">บาท</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Data Table */}
              <div className="bg-white rounded-xl border border-zinc-200 shadow-sm overflow-hidden">
                <StockHistoryTable
                  title="ประวัติการยกเลิกเอกสารในระบบสต็อก"
                  subtitle={`ข้อมูล ณ วันที่ออกรายงาน | รวม ${processedData.length} รายการ`}
                  icon={TbHistory}
                  headerActions={<StockColumnPicker {...columnPickerProps} />}
                  data={paginatedLogs}
                  visibleColumns={visibleColumns}
                  onColumnOrderChange={handleColumnOrderChange}
                  pagination={{
                    currentPage,
                    totalItems: processedData.length,
                    pageSize,
                    onPageChange: setCurrentPage,
                    onPageSizeChange: (size) => { setPageSize(size); setCurrentPage(1); }
                  }}
                />
              </div>
            </div>
          ) : (
            <div className="bg-white rounded-xl border border-zinc-200 py-24 text-center shadow-sm">
              <div className="w-16 h-16 bg-zinc-50 rounded-full flex items-center justify-center mx-auto mb-4 border border-zinc-200/50">
                <TbHistory className="w-8 h-8 text-slate-300" />
              </div>
              <SectionTitle as="h4" className="text-base font-bold text-slate-600">ไม่พบข้อมูลการยกเลิกเอกสาร</SectionTitle>
              <BodyText as="p" className="text-xs text-slate-400 mt-2 max-w-xs mx-auto leading-relaxed">
                กรุณาระบุช่วงวันที่อื่นๆ หรือเลือกประเภทเอกสารยกเลิกแล้วประมวลผลใหม่อีกครั้ง
              </BodyText>
            </div>
          )
        )}
      </div>
      <ScrollToTop containerRef={scrollRef} />
    </div>
  );
};

export default ReportCancelLogPage;
