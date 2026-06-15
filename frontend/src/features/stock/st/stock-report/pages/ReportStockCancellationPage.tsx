import { 
  LookupModal, PageHeader, ScrollToTop,
  Button, DatePicker, InputField, LookupField, SegmentedControl,
  BodyText, SectionTitle, PageTitle 
} from '@/components';
import { useState, useRef, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { exportRawToExcel } from '@/features/stock/utils/excelUtils';
import { FaArrowLeft } from 'react-icons/fa6';
import { 
  TbChartBar, TbFilter, TbPrinter, TbPlayerPlay, TbUser, 
  TbDownload, TbFolder, TbX, TbRefresh, 
  TbCoins, TbChevronDown, TbChevronUp, TbChecklist, TbBuildingWarehouse, TbCalendarStats, TbHistory
} from 'react-icons/tb';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { DashboardMainTable } from '@/components/data-display';
import { usePagination } from '../../../hooks/usePagination';
import type { Account } from '@/features/auth/types';

interface CancelLogItem {
  id: number;
  cancel_date: string;    // วันที่ยกเลิก
  cancelled_by: string;   // ผู้ทำการยกเลิก
  ref_doc_no: string;     // เลขที่เอกสารอ้างอิง
  doc_date: string;       // วันที่เอกสาร
  chassis_no: string;     // เลขตัวถัง
  amount: number;         // จำนวนเงิน
  contract_no: string;    // เลขที่สัญญา
  cancel_reason: string;  // สาเหตุการยกเลิก
  doc_type: string;       // ประเภทเอกสาร
}

const UI_CANCEL_LOGS: CancelLogItem[] = [
  { id: 1, cancel_date: '2026-05-15', cancelled_by: 'ADMIN', ref_doc_no: 'TRF-001', doc_date: '2026-05-10', chassis_no: 'MLH-12345', amount: 50000, contract_no: 'CON-001', cancel_reason: 'ผิดสาขา', doc_type: 'STOCK_TRANSFER' },
  { id: 2, cancel_date: '2026-05-16', cancelled_by: 'STAFF', ref_doc_no: 'RCV-002', doc_date: '2026-05-12', chassis_no: 'MLH-67890', amount: 45000, contract_no: 'CON-002', cancel_reason: 'สีผิด', doc_type: 'STOCK_RECEIVE' }
];

const ReportStockCancellationPage = () => {
  const navigate = useNavigate();
  const scrollRef = useRef<HTMLDivElement>(null);
  const resultRef = useRef<HTMLDivElement>(null);
  const auth = useAuth();
  const account = auth?.account as Account | null;
  const userName = account ? `${account.acc_fname} ${account.acc_lname}` : 'แอดมินระบบ';

  const [filters, setFilters] = useState({ 
    date_from: new Date().toISOString().split('T')[0], 
    date_to: new Date().toISOString().split('T')[0], 
    doc_type: 'all' 
  });

  const [processedData, setProcessedData] = useState<CancelLogItem[]>([]);
  const [isFilterExpanded, setIsFilterExpanded] = useState(true);
  const [shouldScroll, setShouldScroll] = useState(false);
  const [showResults, setShowResults] = useState(false);

  const {
    currentPage, pageSize, paginatedItems: paginatedLogs, totalItems: totalResults,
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
    return UI_CANCEL_LOGS.filter((log) => {
      if (filters.date_from && log.cancel_date && log.cancel_date < filters.date_from) return false;
      if (filters.date_to && log.cancel_date && log.cancel_date > filters.date_to) return false;
      if (filters.doc_type !== 'all' && log.doc_type !== filters.doc_type) return false;
      return true;
    });
  }, [filters]);

  const handleResetFilters = () => {
    setFilters({
      date_from: new Date().toISOString().split('T')[0],
      date_to: new Date().toISOString().split('T')[0],
      doc_type: 'all'
    });
    setProcessedData([]);
    setShowResults(false);
  };

  const getDocTypeLabel = (type: string) => {
    switch (type) {
      case 'STOCK_RECEIVE': return 'การรับเข้าคลัง';
      case 'STOCK_TRANSFER': return 'การโอนย้ายคลัง';
      default: return type;
    }
  };

  return (
    <div className="flex flex-col h-full bg-white overflow-hidden">
      {/* Top Bar */}
      <div className="sticky top-0 z-50 backdrop-blur-md bg-white/95 px-8 py-4 border-b border-slate-200 flex items-center justify-between gap-4 shrink-0 shadow-sm">
        <div className="flex-1 flex items-center gap-3">
          <button onClick={() => navigate('/stock/report')} className="p-2.5 bg-slate-50 hover:bg-slate-100 text-slate-500 rounded-xl transition-all border border-slate-200 active:scale-95"><FaArrowLeft size={16} /></button>
          <div className="flex items-baseline gap-4">
            <PageHeader 
              icon={TbChartBar} 
              title="รายงานประวัติการยกเลิกเอกสารสต็อก" 
              breadcrumbs={[
                { label: 'สต็อกสินค้า', onClick: () => navigate('/stock') },
                { label: 'รายงาน', onClick: () => navigate('/stock/report') },
                { label: 'รายงานการยกเลิกเอกสาร', active: true }
              ]}
            />
          </div>
        </div>

        <div className="flex items-center gap-3">
          {processedData.length > 0 && (
            <>
              <Button 
                variant="outline" 
                size="md" 
                icon={TbDownload} 
                onClick={() => exportRawToExcel(processedData, 'StockCancellationReport.xlsx')}
              >
                Export Excel
              </Button>
              <Button 
                variant="outline" 
                size="md" 
                icon={TbPrinter} 
                onClick={() => globalThis.print()}
              >
                Print
              </Button>
            </>
          )}
          <Button
            variant="primary"
            size="md"
            icon={TbPlayerPlay}
            onClick={() => {
              setProcessedData(filteredLogs);
              setShowResults(true);
              setShouldScroll(true);
            }}
          >
            ประมวลผลหน้าจอ
          </Button>
        </div>
      </div>

      {/* Main Content */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto custom-scrollbar p-8 space-y-6">
        
        {/* Unified Filter Card */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden transition-all duration-300">
          <div 
            onClick={() => setIsFilterExpanded(!isFilterExpanded)}
            className="px-6 py-4 border-b border-slate-100 flex items-center justify-between cursor-pointer hover:bg-slate-50/50 transition-colors"
          >
            <div className="flex items-center gap-2 text-slate-700">
              <TbFilter className="text-primary-500" size={20} />
              <SectionTitle as="h3" className="text-sm font-bold m-0 uppercase tracking-wider">เงื่อนไขการออกรายงาน</SectionTitle>
            </div>
            <button className="text-slate-400 hover:text-slate-600 transition-colors">
              {isFilterExpanded ? <TbChevronUp size={20} /> : <TbChevronDown size={20} />}
            </button>
          </div>

          {isFilterExpanded && (
            <div className="p-6 space-y-6">
              {/* Lookup Parameters Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                <DatePicker label="ตั้งแต่วันที่ยกเลิก" value={filters.date_from} onChange={(val) => setFilters(p => ({ ...p, date_from: val }))} />
                <DatePicker label="ถึงวันที่ยกเลิก" value={filters.date_to} onChange={(val) => setFilters(p => ({ ...p, date_to: val }))} />
                <div className="flex flex-col group/field">
                  <BodyText as="label" htmlFor="filter-doc-type" className="text-base font-semibold text-slate-700 ml-1 mb-1">ประเภทเอกสาร</BodyText>
                  <select 
                    id="filter-doc-type" 
                    value={filters.doc_type} 
                    onChange={(e) => setFilters(p => ({ ...p, doc_type: e.target.value }))} 
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 text-[14px] font-bold text-slate-950 focus:border-primary-500 focus:ring-4 focus:ring-primary-500/10 outline-none bg-white transition-all shadow-sm cursor-pointer"
                  >
                    <option value="all">ทั้งหมด</option>
                    <option value="STOCK_RECEIVE">การรับสินค้าเข้าสต็อก</option>
                    <option value="STOCK_TRANSFER">การโอนย้ายคลังสินค้า</option>
                  </select>
                </div>
              </div>

              {/* Segmented Options */}
              <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-6">
                <div className="bg-amber-50 p-4 rounded-xl border border-amber-100 text-xs font-semibold text-amber-800 flex items-center gap-2">
                  <TbHistory size={16} /> รายงานนี้จะบันทึกและแสดงข้อมูลเอกสารสต็อกรถยนต์ที่ถูกยกเลิกการดำเนินงาน
                </div>

                <div className="flex items-center gap-3 self-end">
                  <Button
                    variant="outline"
                    size="sm"
                    icon={TbRefresh}
                    onClick={handleResetFilters}
                  >
                    ล้างเงื่อนไขทั้งหมด
                  </Button>
                  <Button
                    variant="primary"
                    size="sm"
                    icon={TbPlayerPlay}
                    onClick={() => {
                      setProcessedData(filteredLogs);
                      setShowResults(true);
                      setShouldScroll(true);
                    }}
                  >
                    เริ่มประมวลผล
                  </Button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Results Section */}
        {showResults && (
          processedData.length > 0 ? (
            <div ref={resultRef} className="space-y-6 transition-all duration-500">
              {/* Dashboard Metrics Cards */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4 hover:shadow-md transition-shadow">
                  <div className="w-12 h-12 rounded-xl bg-rose-50 text-rose-500 flex items-center justify-center shrink-0 border border-rose-100">
                    <TbHistory size={24} />
                  </div>
                  <div>
                    <div className="text-[11px] font-bold text-slate-400 tracking-wider uppercase">จำนวนการยกเลิกสะสม</div>
                    <div className="text-2xl font-black text-slate-800 tracking-tight mt-1">{processedData.length} <span className="text-sm font-medium text-slate-400">รายการ</span></div>
                  </div>
                </div>

                <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4 hover:shadow-md transition-shadow">
                  <div className="w-12 h-12 rounded-xl bg-orange-50 text-primary-500 flex items-center justify-center shrink-0 border border-orange-100">
                    <TbUser size={24} />
                  </div>
                  <div>
                    <div className="text-[11px] font-bold text-slate-400 tracking-wider uppercase">ผู้ออกรายงาน</div>
                    <div className="text-xl font-black text-slate-800 tracking-tight mt-1">{userName}</div>
                  </div>
                </div>

                <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4 hover:shadow-md transition-shadow">
                  <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-500 flex items-center justify-center shrink-0 border border-emerald-100">
                    <TbCoins size={24} />
                  </div>
                  <div>
                    <div className="text-[11px] font-bold text-slate-400 tracking-wider uppercase">ยอดมูลค่ายกเลิกรวม</div>
                    <div className="text-2xl font-black text-slate-800 tracking-tight mt-1">
                      {processedData.reduce((s, r) => s + r.amount, 0).toLocaleString('th-TH', { minimumFractionDigits: 2 })} <span className="text-sm font-medium text-slate-400">บาท</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Dashboard Table wrapper */}
              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                <DashboardMainTable
                  title="รายละเอียดการยกเลิกเอกสารสต็อก"
                  subtitle={`ข้อมูล ณ วันที่ออกรายงาน | รายการยกเลิกรวมทั้งสิ้น ${processedData.length} รายการ`}
                  icon={TbHistory}
                  isWhiteHeader={true}
                  data={paginatedLogs}
                  columns={[
                    {
                      header: '#',
                      width: '60px',
                      align: 'center',
                      render: (_, idx) => <BodyText as="span" className="text-slate-400 font-medium font-mono text-xs">{(currentPage - 1) * pageSize + idx + 1}</BodyText>
                    },
                    {
                      header: 'วันที่ยกเลิก',
                      render: (row) => <BodyText as="span" className="text-slate-800 font-bold text-sm">{row.cancel_date}</BodyText>
                    },
                    {
                      header: 'ผู้ทำรายการ',
                      render: (row) => <BodyText as="span" className="text-slate-600 font-semibold text-sm">{row.cancelled_by}</BodyText>
                    },
                    {
                      header: 'เลขที่อ้างอิง',
                      key: 'ref_doc_no',
                      render: (row) => <BodyText as="span" className="text-primary-600 font-bold tracking-wider font-mono text-sm">{row.ref_doc_no}</BodyText>
                    },
                    {
                      header: 'วันที่เอกสาร',
                      render: (row) => <BodyText as="span" className="text-slate-600 font-medium font-mono text-xs">{row.doc_date}</BodyText>
                    },
                    {
                      header: 'ประเภท',
                      render: (row) => (
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${row.doc_type === 'STOCK_RECEIVE' ? 'bg-blue-50 text-blue-700 border border-blue-100' : 'bg-purple-50 text-purple-700 border border-purple-100'} uppercase tracking-wider`}>
                          {getDocTypeLabel(row.doc_type)}
                        </span>
                      )
                    },
                    {
                      header: 'เลขตัวถัง (VIN)',
                      key: 'chassis_no',
                      render: (row) => <BodyText as="span" className="text-slate-900 font-bold font-mono tracking-widest text-xs">{row.chassis_no}</BodyText>
                    },
                    {
                      header: 'ยอดเงิน (บาท)',
                      align: 'right',
                      render: (row) => <BodyText as="span" className="text-slate-900 font-black font-mono text-[14px]">{(row.amount || 0).toLocaleString('th-TH', { minimumFractionDigits: 2 })}</BodyText>
                    },
                    {
                      header: 'เหตุผลการยกเลิก',
                      render: (row) => <BodyText as="p" className="text-sm font-medium text-slate-700 leading-tight max-w-[200px]" title={row.cancel_reason}>{row.cancel_reason}</BodyText>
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
            <div className="bg-white rounded-2xl border border-slate-200 py-28 text-center shadow-sm">
              <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4 border border-slate-200/50 shadow-inner">
                <TbHistory className="w-10 h-10 text-slate-300" />
              </div>
              <SectionTitle as="h4" className="text-lg font-bold text-slate-700">ไม่พบประวัติการยกเลิกเอกสาร</SectionTitle>
              <BodyText as="p" className="text-xs text-slate-400 mt-2 max-w-sm mx-auto leading-relaxed">
                กรุณาระบุเงื่อนไขวันที่อื่นๆ หรือเปลี่ยนตัวกรองประเภทเอกสาร
              </BodyText>
            </div>
          )
        )}
      </div>
      <ScrollToTop containerRef={scrollRef} />
    </div>
  );
};

export default ReportStockCancellationPage;
