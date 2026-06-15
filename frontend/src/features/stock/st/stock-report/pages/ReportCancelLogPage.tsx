import { 
  PageHeader, ScrollToTop,
  Button, DatePicker, SelectField,
  BodyText, SectionTitle 
} from '@/components';
import { useState, useRef, useEffect, useMemo } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { exportRawToExcel } from '@/features/stock/utils/excelUtils';
import { 
  TbFilter, TbPlayerPlay, TbUser, 
  TbDownload, TbRefresh, 
  TbCoins, TbChevronDown, TbChevronUp, TbHistory,
  TbArrowLeft
} from 'react-icons/tb';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { DashboardMainTable } from '@/components/data-display';
import { usePagination } from '../../../hooks/usePagination';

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

const uiLogs: CancelLogItem[] = [
  { 
    id: 1, 
    cancel_no: 'CAN-2604001', 
    cancel_date: '2026-04-28 10:45', 
    created_by: 'EMP001', 
    cancel_type: 'STOCK_RECEIVE', 
    ref_doc_no: 'DIRC-260400001', 
    ref_doc_date: '25/04/2026',
    chassis_no: 'MLHJC6112P5000123',
    amount: 540000,
    contract_no: '-',
    remark: 'ระบุเลขตัวถังผิดพลาด ข้อมูลไม่ตรงตามใบส่งของ' 
  },
  { 
    id: 2, 
    cancel_no: 'CAN-2604002', 
    cancel_date: '2026-04-27 15:20', 
    created_by: 'EMP042', 
    cancel_type: 'STOCK_TRANSFER', 
    ref_doc_no: '01TS-260400002', 
    ref_doc_date: '26/04/2026',
    chassis_no: 'MLHJC7505R9000888',
    amount: 0,
    contract_no: '-',
    remark: 'ยกเลิกเนื่องจากคลังปลายทางเต็มกะทันหัน' 
  },
];

const cancelTypeOptions = [
  { value: '', label: 'ทั้งหมด' },
  { value: 'STOCK_RECEIVE', label: 'การรับสินค้าเข้า (Stock Receive)' },
  { value: 'STOCK_TRANSFER', label: 'การโอนย้ายสินค้า (Stock Transfer)' },
  { value: 'STOCK_COST', label: 'การปรับต้นทุนรถ (Stock Cost)' },
];

const ReportCancelLogPage = () => {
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

  const filteredLogs = useMemo(() => {
    return uiLogs.filter((log: CancelLogItem) => {
      if (filters.date_from && log.cancel_date.substring(0, 10) < filters.date_from) return false;
      if (filters.date_to && log.cancel_date.substring(0, 10) > filters.date_to) return false;
      if (filters.cancel_type && log.cancel_type !== filters.cancel_type) return false;
      return true;
    });
  }, [filters]);

  const handleResetFilters = () => {
    setFilters({ date_from: '', date_to: '', cancel_type: '' });
    setProcessedData([]);
    setShowResults(false);
  };

  const handleProcess = () => {
    setProcessedData(filteredLogs);
    setShowResults(true);
    setShouldScroll(true);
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
      default: return 'bg-slate-50 text-slate-700 border-slate-100';
    }
  };

  return (
    <div className="flex flex-col h-full bg-white overflow-hidden">
      {/* Top Bar — Dynamic breadcrumb based on origin route */}
      <div className="sticky top-0 z-50 backdrop-blur-md bg-white/95 px-6 py-3 border-b border-slate-200 flex items-center justify-between gap-4 shrink-0 shadow-sm">
        <div className="flex items-center gap-3 flex-1 min-w-0">
          <button
            onClick={() => navigate(backPath)}
            className="p-2 bg-slate-50 hover:bg-slate-100 text-slate-500 rounded-xl transition-all border border-slate-200 active:scale-95 shrink-0"
          >
            <TbArrowLeft size={18} />
          </button>
          <PageHeader
            icon={TbHistory}
            title="รายงานการยกเลิกเอกสารสต็อก"
            breadcrumbs={[
              { label: 'สต็อกสินค้า', onClick: () => navigate('/stock') },
              { label: backLabel, onClick: () => navigate(parentPath) },
              { label: 'รายงานการยกเลิก', active: true }
            ]}
            className="border-b-0 pb-0"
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
          >
            ประมวลผล
          </Button>
        </div>
      </div>

      {/* Main Content */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto p-6 space-y-5">

        {/* Unified Filter Card */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div
            onClick={() => setIsFilterExpanded(!isFilterExpanded)}
            className="px-5 py-4 border-b border-slate-100 flex items-center justify-between cursor-pointer hover:bg-slate-50/50 transition-colors"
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
              <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-4">
                <div className="bg-amber-50 px-4 py-2.5 rounded-xl border border-amber-100 text-xs font-medium text-amber-800 flex items-center gap-2 flex-1">
                  <TbHistory size={15} />
                  รายงานแสดงประวัติการยกเลิกเอกสารสต็อกย้อนหลัง เพื่อการติดตามตรวจสอบ
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <Button variant="outline" size="sm" icon={TbRefresh} onClick={handleResetFilters}>
                    ล้างตัวกรอง
                  </Button>
                  <Button variant="primary" size="sm" icon={TbPlayerPlay} onClick={handleProcess}>
                    ประมวลผล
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
                <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4 hover:shadow-md transition-shadow">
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

                <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4 hover:shadow-md transition-shadow">
                  <div className="w-10 h-10 rounded-xl bg-orange-50 text-primary-500 flex items-center justify-center shrink-0 border border-orange-100">
                    <TbUser size={20} />
                  </div>
                  <div>
                    <div className="text-[10px] font-bold text-slate-400 tracking-wider uppercase">ผู้ออกรายงาน</div>
                    <div className="text-sm font-bold text-slate-800 tracking-tight mt-0.5 truncate max-w-[140px]">{userName}</div>
                  </div>
                </div>

                <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4 hover:shadow-md transition-shadow">
                  <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-500 flex items-center justify-center shrink-0 border border-emerald-100">
                    <TbCoins size={20} />
                  </div>
                  <div>
                    <div className="text-[10px] font-bold text-slate-400 tracking-wider uppercase">มูลค่ายกเลิกรวม</div>
                    <div className="text-xl font-black text-slate-800 tracking-tight mt-0.5">
                      {processedData.reduce((s, r) => s + r.amount, 0).toLocaleString('th-TH')} <span className="text-xs font-medium text-slate-400">บาท</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Data Table */}
              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                <DashboardMainTable
                  title="ประวัติการยกเลิกเอกสารในระบบสต็อก"
                  subtitle={`ข้อมูล ณ วันที่ออกรายงาน | รวม ${processedData.length} รายการ`}
                  icon={TbHistory}
                  isWhiteHeader={true}
                  data={paginatedLogs}
                  columns={[
                    {
                      header: '#',
                      width: '52px',
                      align: 'center',
                      render: (_, idx) => (
                        <BodyText as="span" className="text-slate-400 font-medium font-mono text-xs">
                          {(currentPage - 1) * pageSize + idx + 1}
                        </BodyText>
                      )
                    },
                    {
                      header: 'วันที่ยกเลิก / ผู้ทำรายการ',
                      render: (row) => (
                        <div className="flex flex-col gap-0.5">
                          <BodyText as="span" className="text-slate-800 font-semibold text-sm">{row.cancel_date}</BodyText>
                          <BodyText as="span" className="text-[10px] font-bold text-slate-400 tracking-widest">BY: {row.created_by}</BodyText>
                        </div>
                      )
                    },
                    {
                      header: 'เลขที่เอกสารยกเลิก',
                      render: (row) => (
                        <BodyText as="span" className="text-primary-600 font-bold tracking-wider font-mono text-sm">
                          {row.cancel_no}
                        </BodyText>
                      )
                    },
                    {
                      header: 'เอกสารอ้างอิง / วันที่',
                      render: (row) => (
                        <div className="flex flex-col gap-0.5">
                          <BodyText as="span" className="text-indigo-600 font-semibold text-sm">{row.ref_doc_no}</BodyText>
                          <BodyText as="span" className="text-[10px] font-bold text-slate-400 tracking-widest">{row.ref_doc_date}</BodyText>
                        </div>
                      )
                    },
                    {
                      header: 'ประเภทเอกสาร',
                      render: (row) => (
                        <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold border ${getDocTypeBadgeClass(row.cancel_type)} whitespace-nowrap`}>
                          {getDocTypeLabel(row.cancel_type)}
                        </span>
                      )
                    },
                    {
                      header: 'เลขตัวถัง (VIN)',
                      render: (row) => (
                        <div className="flex flex-col gap-0.5">
                          <BodyText as="span" className="text-slate-900 font-bold font-mono tracking-wider text-xs">{row.chassis_no}</BodyText>
                          {row.contract_no !== '-' && (
                            <BodyText as="span" className="text-[10px] font-semibold text-primary-500 uppercase tracking-widest">
                              CONTRACT: {row.contract_no}
                            </BodyText>
                          )}
                        </div>
                      )
                    },
                    {
                      header: 'ยอดเงิน (บาท)',
                      align: 'right',
                      render: (row) => (
                        <BodyText as="span" className="text-slate-900 font-black font-mono text-sm">
                          {(row.amount || 0).toLocaleString('th-TH')}
                        </BodyText>
                      )
                    },
                    {
                      header: 'สาเหตุการยกเลิก',
                      render: (row) => (
                        <BodyText as="span" className="text-slate-500 font-medium text-xs leading-relaxed block max-w-[200px]">
                          {row.remark}
                        </BodyText>
                      )
                    }
                  ]}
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
            <div className="bg-white rounded-2xl border border-slate-200 py-24 text-center shadow-sm">
              <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4 border border-slate-200/50">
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
