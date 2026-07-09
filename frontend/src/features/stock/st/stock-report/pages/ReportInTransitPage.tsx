import { usePresence } from '@/regionAPI/presence/hook';
import { 
  LookupModal, PageHeader, ScrollToTop,
  Button, DatePicker, LookupField, SegmentedControl,
  BodyText, SectionTitle,
  FormSection,
} from '@/components';
import { useState, useRef, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { exportRawToExcel } from '@/regionAPI/st/st_excel_utils/utils/excelUtils';
import { FaArrowLeft } from 'react-icons/fa6';
import { 
  TbChartBar, TbFilter, TbPrinter, TbPlayerPlay, 
  TbDownload, TbRefresh, 
  TbChevronDown, TbChevronUp, TbChecklist, TbBuildingWarehouse
} from 'react-icons/tb';
import { useStStockTransfer } from '@/regionAPI/st/st_stock_transfer/hook';
import { useSetupBranch } from '@/regionAPI/og/og_branch/useSetupBranch';
import { useAuth } from '@/regionAPI/auth/useAuth';
import { useLocalStorageState } from '@/regionAPI/shared/useLocalStorageState';
import {
  StockHistoryTable,
  StockColumnPicker,
  useStockTableColumns,
} from '@/features/stock/components/dashboard';

import type { Account } from '@/regionAPI/auth/types';
import { StockTransferItem, TransferVehicle } from '@/regionAPI/st/st_stock_transfer/types';
import { stStockReportAPI } from '@/regionAPI/st/st_stock_report';
import { createAuditEntry } from '@/utils/audit/auditLogger';

type PrintType = 'horizontal' | 'vertical';

const IN_TRANSIT_ALL_COLUMN_KEYS = ['index', 'transfer_no', 'transfer_date', 'from_branch_name', 'to_branch_name', 'model', 'chassis_no', 'status'];
const IN_TRANSIT_DEFAULT_VISIBLE_KEYS = [...IN_TRANSIT_ALL_COLUMN_KEYS];

interface InTransitVehicle extends TransferVehicle {
  transfer_no: string;
  transfer_date: string;
  from_branch_name: string;
  to_branch_name: string;
  status: string;
}

const ReportInTransitPage = () => {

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
  const scrollRef = useRef<HTMLDivElement>(null);
  const resultRef = useRef<HTMLDivElement>(null);
  const [processedData, setProcessedData] = useState<InTransitVehicle[]>([]);
  const [loading, setLoading] = useState(false);
  const [isFilterExpanded, setIsFilterExpanded] = useState(true);

  const { items } = useStStockTransfer();
  const { items: branches } = useSetupBranch();
  const auth = useAuth();
  const account = auth?.account as Account | null;
  const userName = account ? (account.acc_fname ? `${account.acc_fname} ${account.acc_lname}` : (account.display_name || account.acc_user || 'User')) : 'แอดมินระบบ';

  const [filters, setFilters, resetFilters] = useLocalStorageState('stock.report.inTransit.filters', {
    from_branch_id: '', from_branch_name: '',
    to_branch_id: '', to_branch_name: '',
    date_from: '',
    date_to: '',
  });

  const [printType, setPrintType] = useState<PrintType>('horizontal');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [shouldScroll, setShouldScroll] = useState(false);
  const [showResults, setShowResults] = useState(false);

  useEffect(() => {
    if (shouldScroll) {
      const timer = setTimeout(() => {
        resultRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        setShouldScroll(false);
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [shouldScroll]);

  const [modals, setModals] = useState({
    from_branch: false, to_branch: false,
  });
  const setModal = (key: keyof typeof modals, val: boolean) => setModals((p) => ({ ...p, [key]: val }));

  const inTransitVehicles: InTransitVehicle[] = useMemo(() => {
    return items
      .flatMap((item: StockTransferItem) => item.vehicles.map((v) => ({
        ...v,
        transfer_no: item.transfer_no,
        transfer_date: item.transfer_date,
        from_branch_name: item.from_branch_name || '-',
        to_branch_name: item.to_branch_name || '-',
        status: item.status,
      })))
      .filter((v: InTransitVehicle) => {
        if (v.status !== 'pending' && v.status !== 'approved') return false;
        if (filters.date_from && v.transfer_date < filters.date_from) return false;
        if (filters.date_to && v.transfer_date > filters.date_to) return false;
        if (filters.from_branch_name && !v.from_branch_name.includes(filters.from_branch_name)) return false;
        if (filters.to_branch_name && !v.to_branch_name.includes(filters.to_branch_name)) return false;
        return true;
      });
  }, [items, filters]);

  const handleProcess = async () => {
    setLoading(true);
    try {
      const apiData = await stStockReportAPI.getInTransit(filters);
      if (apiData && apiData.length > 0) {
        setProcessedData(apiData);
      } else {
        setProcessedData(inTransitVehicles);
      }
      setShowResults(true);
      setShouldScroll(true);
    } catch (error) {
      console.error('Report processing failed:', error);
      setProcessedData(inTransitVehicles);
      setShowResults(true);
      setShouldScroll(true);
    } finally {
      setLoading(false);
    }
  };

  const handleExportExcel = () => {
    exportRawToExcel(processedData, 'InTransitReport.xlsx');

    const auditLog = createAuditEntry({
      action_type: 'EXPORT',
      module_name: 'report-in-transit',
      ref_no: `FROM-${filters.from_branch_name || 'ALL'}-TO-${filters.to_branch_name || 'ALL'}`,
      performed_by: userName,
      reason: 'ส่งออกรายงานรถค้างส่ง (Excel)',
      changes: [{ field_name: 'record_count', field_label: 'จำนวนรายการที่ส่งออก', old_value: '-', new_value: String(processedData.length) }]
    });
    console.log('[SECURITY AUDIT]: In-Transit Report Exported', auditLog);
  };

  const handleResetFilters = () => {
    resetFilters();
    setPrintType('horizontal');
    setProcessedData([]);
    setShowResults(false);
  };

  const paginatedInTransit = processedData.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  const columnDefs = useMemo(
    () => [
      {
        key: 'index',
        header: '#',
        align: 'center' as const,
        width: '60px',
        sortable: false,
        render: (_row: InTransitVehicle, index?: number) => (
          <BodyText as="span" className="text-slate-400 font-medium font-mono text-xs">{(currentPage - 1) * pageSize + (index ?? 0) + 1}</BodyText>
        ),
      },
      {
        key: 'transfer_no',
        header: 'เลขที่ใบโอน',
        render: (row: InTransitVehicle) => <BodyText as="span" className="text-primary-600 font-bold tracking-wider font-mono text-sm">{row.transfer_no || '-'}</BodyText>,
      },
      {
        key: 'transfer_date',
        header: 'วันที่โอน',
        render: (row: InTransitVehicle) => <BodyText as="span" className="text-slate-600 font-medium font-mono text-xs">{row.transfer_date}</BodyText>,
      },
      {
        key: 'from_branch_name',
        header: 'ต้นทาง (From)',
        render: (row: InTransitVehicle) => <BodyText as="span" className="text-slate-800 font-semibold text-sm">{row.from_branch_name}</BodyText>,
      },
      {
        key: 'to_branch_name',
        header: 'ปลายทาง (To)',
        render: (row: InTransitVehicle) => <BodyText as="span" className="text-slate-800 font-semibold text-sm">{row.to_branch_name}</BodyText>,
      },
      {
        key: 'model',
        header: 'รถ (ยี่ห้อ/รุ่น)',
        render: (row: InTransitVehicle) => <BodyText as="span" className="text-slate-800 font-bold text-sm">{row.brand} {row.model}</BodyText>,
      },
      {
        key: 'chassis_no',
        header: 'เลขตัวถัง (VIN)',
        render: (row: InTransitVehicle) => <BodyText as="span" className="text-slate-900 font-bold font-mono tracking-widest text-xs">{row.chassis_no}</BodyText>,
      },
      {
        key: 'status',
        header: 'สถานะ',
        align: 'center' as const,
        render: (row: InTransitVehicle) => (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-50 text-blue-700 border border-blue-100 uppercase tracking-wider">
            {row.status === 'approved' ? 'อนุมัติแล้ว - รอส่ง' : 'รอดำเนินการ'}
          </span>
        ),
      },
    ],
    [currentPage, pageSize],
  );

  const { visibleColumns, handleColumnOrderChange, columnPickerProps } = useStockTableColumns(
    columnDefs,
    {
      allKeys: IN_TRANSIT_ALL_COLUMN_KEYS,
      defaultVisibleKeys: IN_TRANSIT_DEFAULT_VISIBLE_KEYS,
      pinnedKeys: ['index'],
      storageKey: 'stock.report.inTransit.columns',
    },
  );

  return (
    <div className="flex flex-col h-full bg-white overflow-hidden relative">
      {/* Loading Overlay */}
      {loading && (
        <div className="absolute inset-0 z-[100] bg-white/60 backdrop-blur-sm flex flex-col items-center justify-center gap-4 animate-in fade-in duration-300">
          <div className="w-12 h-12 border-4 border-primary-500 border-t-transparent rounded-full animate-spin" />
          <SectionTitle as="p" className="!text-base text-primary-600 font-bold animate-pulse">กำลังดึงข้อมูลรายการรถค้างส่ง...</SectionTitle>
        </div>
      )}

      {/* Top Bar */}
      <div className="sticky top-0 z-50 backdrop-blur-md bg-white/95 px-8 py-4 border-b border-zinc-200 flex items-center justify-between gap-4 shrink-0 shadow-sm">
        <div className="flex-1 flex items-center gap-3">
          <button onClick={() => navigate('/stock/report')} className="p-2.5 bg-zinc-50 hover:bg-slate-100 text-slate-500 rounded-xl transition-all border border-zinc-200 active:scale-95"><FaArrowLeft size={16} /></button>
          <div className="flex items-baseline gap-4">
            <PageHeader
              icon={TbChartBar}
              title="รายงาน Stock Intransit"
              breadcrumbs={[
                { label: 'สต็อกสินค้า', onClick: () => navigate('/stock') },
                { label: 'รายงาน', onClick: () => navigate('/stock/report') },
                { label: 'รายงาน Stock Intransit', active: true }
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
                onClick={handleExportExcel}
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
            onClick={handleProcess}
          >
            ประมวลผลหน้าจอ
          </Button>
        </div>
      </div>

      {/* Main Content */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto custom-scrollbar p-8 space-y-6">
        
        {/* Unified Filter Card */}
        <div className="bg-white rounded-xl border border-zinc-200 shadow-sm overflow-hidden transition-all duration-300">
          <div 
            onClick={() => setIsFilterExpanded(!isFilterExpanded)}
            className="px-6 py-4 border-b border-zinc-100 flex items-center justify-between cursor-pointer hover:bg-zinc-50/50 transition-colors"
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
              <FormSection title="เงื่อนไขการออกรายงาน" cols={4} showDivider={false}>
                <LookupField label="จากสาขา" value={filters.from_branch_name} onClick={() => setModal('from_branch', true)} />
                <LookupField label="ให้สาขา" value={filters.to_branch_name} onClick={() => setModal('to_branch', true)} />
                <DatePicker label="จากวันที่" value={filters.date_from} onChange={(val) => setFilters(p => ({ ...p, date_from: val }))} />
                <DatePicker label="ถึงวันที่" value={filters.date_to} onChange={(val) => setFilters(p => ({ ...p, date_to: val }))} />
              </FormSection>

              <div className="text-[11px] font-medium text-slate-400 italic">**การเลือก ค่าเริ่มต้นไม่ต้องมีวันที่</div>

              {/* Segmented Options */}
              <div className="pt-4 border-t border-zinc-100 flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div className="flex flex-wrap items-center gap-6">
                  {/* Print Layout Orientation */}
                  <SegmentedControl
                    label="การวางแนวเอกสาร"
                    value={printType}
                    onChange={(val) => setPrintType(val as PrintType)}
                    options={[
                      { label: 'แนวนอน', value: 'horizontal' },
                      { label: 'แนวตั้ง', value: 'vertical' },
                    ]}
                  />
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
                    onClick={handleProcess}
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
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-white p-5 rounded-xl border border-zinc-200 shadow-sm flex items-center gap-4 hover:shadow-md transition-shadow">
                  <div className="w-12 h-12 rounded-xl bg-primary-50 text-primary-500 flex items-center justify-center shrink-0 border border-primary-100">
                    <TbChecklist size={24} />
                  </div>
                  <div>
                    <div className="text-[11px] font-bold text-slate-400 tracking-wider uppercase">รายการสินค้าระหว่างทางคงเหลือ</div>
                    <div className="text-2xl font-black text-slate-800 tracking-tight mt-1">{processedData.length} <span className="text-sm font-medium text-slate-400">คัน</span></div>
                  </div>
                </div>

                <div className="bg-white p-5 rounded-xl border border-zinc-200 shadow-sm flex items-center gap-4 hover:shadow-md transition-shadow">
                  <div className="w-12 h-12 rounded-xl bg-indigo-50 text-indigo-500 flex items-center justify-center shrink-0 border border-indigo-100">
                    <TbBuildingWarehouse size={24} />
                  </div>
                  <div>
                    <div className="text-[11px] font-bold text-slate-400 tracking-wider uppercase">ผู้ออกรายงาน</div>
                    <div className="text-xl font-black text-slate-800 tracking-tight mt-1">{userName}</div>
                  </div>
                </div>
              </div>

              {/* Dashboard Table wrapper */}
              <div className="bg-white rounded-xl border border-zinc-200 shadow-sm overflow-hidden">
                <StockHistoryTable
                  title="รายการสินค้าระหว่างทาง (Stock In Transit)"
                  subtitle={`ข้อมูล ณ วันที่ออกรายงาน | สินค้าระหว่างทางคงค้างทั้งหมด ${processedData.length} คัน`}
                  icon={TbChartBar}
                  headerActions={<StockColumnPicker {...columnPickerProps} />}
                  data={paginatedInTransit}
                  visibleColumns={visibleColumns}
                  onColumnOrderChange={handleColumnOrderChange}
                  pagination={{
                    currentPage,
                    totalItems: processedData.length,
                    pageSize,
                    onPageChange: setCurrentPage,
                    onPageSizeChange: (size) => { setPageSize(size); setCurrentPage(1); }
                  }}
                  footer={
                    <div className="bg-zinc-50/70 px-8 py-5 border-t border-zinc-200 flex items-center justify-end font-sans font-bold">
                      <div className="flex items-center gap-3">
                        <span className="text-slate-400 text-xs tracking-wider uppercase font-semibold">ยอดรวมสินค้าระหว่างทาง:</span>
                        <span className="text-[17px] font-black text-primary-600 font-mono bg-white px-4 py-1.5 rounded-xl border border-zinc-200 shadow-inner">{processedData.length.toLocaleString()} คัน</span>
                      </div>
                    </div>
                  }
                />
              </div>
            </div>
          ) : (
            <div className="bg-white rounded-xl border border-zinc-200 py-28 text-center shadow-sm">
              <div className="w-20 h-20 bg-zinc-50 rounded-full flex items-center justify-center mx-auto mb-4 border border-zinc-200/50 shadow-inner">
                <TbChartBar className="w-10 h-10 text-slate-300" />
              </div>
              <SectionTitle as="h4" className="text-lg font-bold text-slate-700">ไม่พบรายการสินค้าระหว่างทาง</SectionTitle>
              <BodyText as="p" className="text-xs text-slate-400 mt-2 max-w-sm mx-auto leading-relaxed">
                กรุณาตรวจสอบการเลือกสาขาหรือเงื่อนไขเวลาในการทำรายการโอนย้ายอีกครั้ง
              </BodyText>
            </div>
          )
        )}
      </div>

      {/* Lookup Modals */}
      <LookupModal open={modals.from_branch} title="เลือกสาขาต้นทาง" columns={[{ key: 'branch_code', label: 'รหัส' }, { key: 'branch_name', label: 'ชื่อสาขา' }]} data={branches} onClose={() => setModal('from_branch', false)} onSelect={(b: any) => { setFilters(p => ({ ...p, from_branch_id: String(b.branch_id), from_branch_name: String(b.branch_name) })); setModal('from_branch', false); }} />
      <LookupModal open={modals.to_branch} title="เลือกสาขาปลายทาง" columns={[{ key: 'branch_code', label: 'รหัส' }, { key: 'branch_name', label: 'ชื่อสาขา' }]} data={branches} onClose={() => setModal('to_branch', false)} onSelect={(b: any) => { setFilters(p => ({ ...p, to_branch_id: String(b.branch_id), to_branch_name: String(b.branch_name) })); setModal('to_branch', false); }} />
      <ScrollToTop containerRef={scrollRef} />
    </div>
  );
};

export default ReportInTransitPage;

