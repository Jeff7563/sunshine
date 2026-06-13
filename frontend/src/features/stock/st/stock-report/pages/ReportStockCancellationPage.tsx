import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { FaArrowLeft } from 'react-icons/fa6';
import { TbFilter, TbPrinter, TbDownload, TbUser, TbPlayerPlay, TbHistory, TbChartBar } from 'react-icons/tb';
import { PageHeader, ScrollToTop  } from '@/components';
import { DashboardMainTable } from '@/components/data-display';

import { exportRawToExcel } from '@/features/stock/utils/excelUtils';
import { useAuth } from '@/features/auth/hooks/useAuth';
import type { Account } from '@/features/auth/types';
import { BodyText, SectionTitle } from '@/components/data-display/Typography';

interface CancelLogItem {
  id: number;
  cancel_date: string;    // ????????????
  cancelled_by: string;   // ???????????????
  ref_doc_no: string;     // ????????????
  doc_date: string;       // ????????????
  chassis_no: string;     // ??????
  amount: number;         // ?????????
  contract_no: string;    // ???????????
  cancel_reason: string;  // ????????????
  doc_type: string;       // ???????????? (Receive, Transfer, etc)
}
const UI_CANCEL_LOGS: CancelLogItem[] = [
  { id: 1, cancel_date: '2024-05-15', cancelled_by: 'ADMIN', ref_doc_no: 'TRF-001', doc_date: '2024-05-10', chassis_no: 'MLH-12345', amount: 50000, contract_no: 'CON-001', cancel_reason: 'ผิดสาขา', doc_type: 'STOCK_TRANSFER' },
  { id: 2, cancel_date: '2024-05-16', cancelled_by: 'STAFF', ref_doc_no: 'RCV-002', doc_date: '2024-05-12', chassis_no: 'MLH-67890', amount: 45000, contract_no: 'CON-002', cancel_reason: 'สีผิด', doc_type: 'STOCK_RECEIVE' }
];

const ReportStockCancellationPage = () => {
  const navigate = useNavigate();
  const scrollRef = useRef<HTMLDivElement>(null);
  const tableRef = useRef<HTMLDivElement>(null);
  const auth = useAuth();
  const account = auth?.account as Account | null;
  const userName = account ? `${account.acc_fname} ${account.acc_lname}` : '??????????';

  const [filters, setFilters] = useState({ 
    date_from: new Date().toISOString().split('T')[0], 
    date_to: new Date().toISOString().split('T')[0], 
    doc_type: 'all' 
  });

  const [processedData, setProcessedData] = useState<CancelLogItem[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [shouldScroll, setShouldScroll] = useState(false);

  useEffect(() => {
    if (shouldScroll && processedData.length > 0) {
      const timer = setTimeout(() => {
        tableRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        setShouldScroll(false);
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [processedData, shouldScroll]);

  const filteredLogs = UI_CANCEL_LOGS.filter((log) => {
    if (filters.date_from && log.cancel_date && (log.cancel_date.split(' ')[0] || '') < filters.date_from) return false;
    if (filters.date_to && log.cancel_date && (log.cancel_date.split(' ')[0] || '') > filters.date_to) return false;
    if (filters.doc_type !== 'all' && log.doc_type !== filters.doc_type) return false;
    return true;
  });

  const paginatedLogs = processedData.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  const inputCls = 'w-full px-4 py-3 rounded-xl border border-gray-200 text-[14px] font-bold text-gray-950 focus:border-primary-500 focus:ring-4 focus:ring-primary-500/10 outline-none bg-white transition-all shadow-sm group-hover/field:border-primary-300';
  const labelCls = 'text-base font-semibold text-gray-700 ml-1 mb-1';

  const getDocTypeLabel = (type: string) => {
    switch (type) {
      case 'STOCK_RECEIVE': return '????????????';
      case 'STOCK_TRANSFER': return '??????????';
      default: return type;
    }
  };

  return (
    <div className="flex flex-col h-full bg-white overflow-hidden">
      {/* Top Bar */}
      <div className="sticky top-0 z-50 backdrop-blur-md bg-white/95 px-8 py-4 border-b border-gray-100 flex items-center justify-between gap-4 shrink-0 relative shadow-sm">
        <div className="flex-1 flex items-center gap-3">
          <button onClick={() => navigate('/stock/report')} className="p-2.5 bg-gray-50 hover:bg-gray-200 text-gray-500 rounded-xl transition-all border border-gray-100 shadow-inner"><FaArrowLeft size={16} /></button>
          <div className="flex items-baseline gap-4">
            <PageHeader icon={TbChartBar} title="???????????????????????????????" />
            <div className="flex items-center gap-2 text-gray-400 border-l border-gray-200 pl-4 h-6 self-center">
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button onClick={() => exportRawToExcel(filteredLogs, 'StockCancellationReport.xlsx')} className="flex items-center gap-2 px-6 py-2.5 bg-white border-2 border-gray-200 rounded-xl text-[13px] font-bold text-gray-600 hover:bg-gray-50 transition-all shadow-sm">
            <TbDownload size={18} className="text-gray-400" /> Export Excel
          </button>
          <button onClick={() => globalThis.print()} className="flex items-center gap-2 px-6 py-2.5 bg-white border-2 border-gray-200 rounded-xl text-[13px] font-bold text-gray-600 hover:bg-gray-50 transition-all shadow-sm">
            <TbPrinter size={18} className="text-gray-400" /> Print
          </button>
          <button 
            onClick={() => {
              setProcessedData(filteredLogs);
              setShouldScroll(true);
            }} 
            className="flex items-center gap-3 px-8 py-2.5 bg-primary-500 hover:bg-primary-600 text-white rounded-xl text-[13px] font-bold border border-primary-600 shadow-lg shadow-primary-200/50 transition-all"
          >
            <TbPlayerPlay size={18} /> ??????????????
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex gap-0 overflow-hidden">
        {/* Left: Form */}
        <div ref={scrollRef} className="flex-1 overflow-y-auto p-8 space-y-5 border-r border-gray-100">
          <div className="grid grid-cols-2 gap-5">
            <div className="space-y-2">
              <BodyText as="label" className={labelCls}>???????????????????</BodyText>
              <input type="date" value={filters.date_from} onChange={(e) => setFilters(p => ({ ...p, date_from: e.target.value }))} className={inputCls} />
            </div>
            <div className="space-y-2">
              <BodyText as="label" className={labelCls}>???????????????</BodyText>
              <input type="date" value={filters.date_to} onChange={(e) => setFilters(p => ({ ...p, date_to: e.target.value }))} className={inputCls} />
            </div>
          </div>

          {/* Result Table Section */}
          {processedData.length > 0 && (
            <div ref={tableRef} className="mt-8 print-section">
              <DashboardMainTable
                title="???????????????????????"
                subtitle={`???????????: ${processedData.length} ??????`}
                icon={TbHistory}
                data={paginatedLogs}
                columns={[
                  {
                    header: '????????????',
                    render: (row: CancelLogItem) => <BodyText as="span" className="text-base font-semibold text-gray-950">{row.cancel_date}</BodyText>
                  },
                  {
                    header: '?????????',
                    render: (row: CancelLogItem) => <BodyText as="span" className="text-base font-semibold text-gray-500">{row.cancelled_by}</BodyText>
                  },
                  {
                    header: '????????????',
                    render: (row: CancelLogItem) => <BodyText as="span" className="text-base font-semibold text-primary-600">{row.ref_doc_no}</BodyText>
                  },
                  {
                    header: '????????????',
                    render: (row: CancelLogItem) => <BodyText as="span" className="text-base font-semibold text-gray-700">{row.doc_date}</BodyText>
                  },
                  {
                    header: '??????',
                    render: (row: CancelLogItem) => <BodyText as="span" className="text-sm font-semibold bg-gray-100 px-2.5 py-1 rounded text-gray-500">{getDocTypeLabel(row.doc_type)}</BodyText>
                  },
                  {
                    header: '?????????',
                    render: (row: CancelLogItem) => <BodyText as="span" className="text-base font-semibold text-gray-800 tracking-tight">{row.chassis_no}</BodyText>
                  },
                  {
                    header: '?????????',
                    align: 'right',
                    render: (row: CancelLogItem) => <BodyText as="span" className="text-base font-semibold text-gray-950 tabular-nums">{row.amount > 0 ? row.amount.toLocaleString(undefined, { minimumFractionDigits: 2 }) : '-'}</BodyText>
                  },
                  {
                    header: '???????????????',
                    render: (row: CancelLogItem) => <BodyText as="p" className="text-sm font-semibold text-gray-700 leading-tight max-w-[200px] truncate" title={row.cancel_reason}>{row.cancel_reason}</BodyText>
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
          )}
        </div>

        {/* Right: Filter Panel */}
        <div className="w-[280px] shrink-0 overflow-y-auto p-6 space-y-6 bg-white border-l border-gray-100">
          <div className="flex items-center gap-2"><TbFilter size={18} className="text-gray-400" /><SectionTitle as="h3" className="!text-[14px] font-bold text-gray-700">?????????????</SectionTitle></div>

          <div className="space-y-3">
            <BodyText as="label" className="text-base font-semibold text-gray-700 ml-1">?????????????????????</BodyText>
            <div className="grid grid-cols-1 gap-2">
              {[
                { val: 'all', label: '???????' },
                { val: 'STOCK_RECEIVE', label: '????????????' },
                { val: 'STOCK_TRANSFER', label: '??????????' }
              ].map(({ val, label }) => (
                <button 
                  key={val} 
                  onClick={() => setFilters(p => ({ ...p, doc_type: val }))} 
                  className={`w-full text-left px-5 py-3 rounded-xl text-[13px] font-bold transition-all border-2 flex items-center gap-3 ${
                    filters.doc_type === val 
                      ? 'bg-gray-950 text-white border-gray-800 shadow-xl' 
                      : 'bg-white text-gray-500 border-gray-100 hover:border-primary-200 hover:text-primary-600'
                  }`}
                >
                  {filters.doc_type === val && <div className="w-1 h-5 bg-primary-500 rounded-full" />}
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div className="bg-gray-50/60 rounded-2xl border border-gray-100 p-4 space-y-1">
            <div className="flex items-center gap-2 text-gray-600"><TbUser size={16} /><BodyText as="span" className="text-[11px] font-bold uppercase tracking-widest">???????????????????????</BodyText></div>
            <BodyText as="p" className="text-[13px] font-bold text-gray-800">{userName}</BodyText>
          </div>
        </div>
      </div>

      <ScrollToTop containerRef={scrollRef} />
    </div>
  );
};

export default ReportStockCancellationPage;
