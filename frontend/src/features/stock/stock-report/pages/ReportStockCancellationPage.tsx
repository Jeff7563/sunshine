import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { FaArrowLeft } from 'react-icons/fa6';
import { TbReportAnalytics, TbFilter, TbPrinter, TbDownload, TbUser, TbPlayerPlay, TbHistory, TbX } from 'react-icons/tb';
import { PageHeader, Pagination, ScrollToTop, EmptyState } from '../../components';
import { exportRawToExcel } from '../../utils/excelUtils';
import { useAuth } from '@/features/auth/hooks/useAuth';

interface CancelLogItem {
  id: number;
  cancel_date: string;    // วันที่ยกเลิก
  cancelled_by: string;   // ใครเป็นคนยกเลิก
  ref_doc_no: string;     // เลขที่เอกสาร
  doc_date: string;       // วันที่เอกสาร
  chassis_no: string;     // เลขถัง
  amount: number;         // จำนวนเงิน
  contract_no: string;    // เลขที่สัญญา
  cancel_reason: string;  // สาเหตุยกเลิก
  doc_type: string;       // ประเภทเอกสาร (Receive, Transfer, etc)
}

const mockLogs: CancelLogItem[] = [
  { 
    id: 1, 
    cancel_date: '2026-04-28 10:45', 
    cancelled_by: 'สมชาย สายตรวจ', 
    ref_doc_no: 'RCV-2604001', 
    doc_date: '2026-04-25',
    chassis_no: 'JF4SD54A234500001',
    amount: 85000,
    contract_no: '-',
    cancel_reason: 'ระบุเลขตัวถังผิดพลาด ข้อมูลไม่ตรงตามใบส่งของ',
    doc_type: 'STOCK_RECEIVE'
  },
  { 
    id: 2, 
    cancel_date: '2026-04-27 15:20', 
    cancelled_by: 'วิภาวี ขยันเรียน', 
    ref_doc_no: 'TRN-2604002', 
    doc_date: '2026-04-26',
    chassis_no: 'JF4SD54A234500042',
    amount: 0,
    contract_no: 'CNT-2026-001',
    cancel_reason: 'ยกเลิกเนื่องจากคลังปลายทางเต็มกะทันหัน',
    doc_type: 'STOCK_TRANSFER'
  },
  { 
    id: 3, 
    cancel_date: '2026-04-25 09:12', 
    cancelled_by: 'สมชาย สายตรวจ', 
    ref_doc_no: 'RCV-2604003', 
    doc_date: '2026-04-24',
    chassis_no: 'JF4SD54A234500088',
    amount: 72000,
    contract_no: '-',
    cancel_reason: 'ลูกค้าเปลี่ยนใจ ยกเลิกรถคัน PCX 160',
    doc_type: 'STOCK_RECEIVE'
  },
];

const ReportStockCancellationPage = () => {
  const navigate = useNavigate();
  const scrollRef = useRef<HTMLDivElement>(null);
  const tableRef = useRef<HTMLDivElement>(null);
  const auth = useAuth();
  const userName = (auth?.account as any)?.display_name || 'แอดมินระบบ (Administrator)';

  const [filters, setFilters] = useState({ 
    date_from: new Date().toISOString().split('T')[0], 
    date_to: new Date().toISOString().split('T')[0], 
    doc_type: 'all' 
  });
  
  const [processedData, setProcessedData] = useState<CancelLogItem[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const filteredLogs = mockLogs.filter((log) => {
    if (filters.date_from && log.cancel_date.split(' ')[0] < filters.date_from) return false;
    if (filters.date_to && log.cancel_date.split(' ')[0] > filters.date_to) return false;
    if (filters.doc_type !== 'all' && log.doc_type !== filters.doc_type) return false;
    return true;
  });

  const paginatedLogs = processedData.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  const inputCls = 'w-full px-4 py-3 rounded-xl border border-gray-200 text-[14px] font-bold text-gray-950 focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10 outline-none bg-white transition-all shadow-sm group-hover/field:border-orange-300';
  const labelCls = 'text-[12px] font-bold text-gray-400 uppercase tracking-wider leading-tight mb-1 ml-1';

  const getDocTypeLabel = (type: string) => {
    switch (type) {
      case 'STOCK_RECEIVE': return 'การรับสินค้า';
      case 'STOCK_TRANSFER': return 'การโอนย้าย';
      default: return type;
    }
  };

  return (
    <div className="flex flex-col h-full bg-white overflow-hidden">
      {/* Top Bar */}
      <div className="sticky top-0 z-50 backdrop-blur-md bg-white/95 px-8 py-4 border-b border-gray-100 flex items-center justify-between gap-4 shrink-0 relative shadow-sm">
        <div className="flex-1 flex items-center gap-3">
          <button onClick={() => navigate('/stock/report')} className="p-2.5 bg-gray-50 hover:bg-gray-200 text-gray-500 rounded-xl transition-all border border-gray-100 shadow-inner"><FaArrowLeft size={16} /></button>
          <PageHeader icon={TbX} title="รายงานการยกเลิกเกี่ยวกับสต๊อกรถ" breadcrumbs={[{ label: 'Stock' }, { label: 'Report' }, { label: 'Cancellation', active: true }]} />
          
          <div className="hidden xl:flex items-center gap-3 px-5 py-2 bg-gray-50/50 rounded-2xl border border-gray-100 transition-all hover:bg-gray-100">
            <div className="p-1.5 bg-white rounded-lg border border-gray-100 text-gray-400">
              <TbUser size={16} />
            </div>
            <div className="flex flex-col">
              <span className="text-[9px] font-bold text-gray-400 uppercase tracking-widest leading-none mb-0.5">ผู้ออกรายงาน</span>
              <span className="text-[12px] font-bold text-gray-800 tracking-tight">{userName}</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button onClick={() => exportRawToExcel(filteredLogs, 'StockCancellationReport.xlsx')} className="flex items-center gap-2 px-6 py-2.5 bg-white border-2 border-gray-200 rounded-xl text-[13px] font-bold text-gray-600 hover:bg-gray-50 transition-all shadow-sm">
            <TbDownload size={18} className="text-gray-400" /> Export Excel
          </button>
          <button onClick={() => window.print()} className="flex items-center gap-2 px-6 py-2.5 bg-white border-2 border-gray-200 rounded-xl text-[13px] font-bold text-gray-600 hover:bg-gray-50 transition-all shadow-sm">
            <TbPrinter size={18} className="text-gray-400" /> Print
          </button>
          <button 
            onClick={() => {
              setProcessedData(filteredLogs);
              setTimeout(() => tableRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 100);
            }} 
            className="flex items-center gap-3 px-8 py-2.5 bg-orange-500 hover:bg-orange-600 text-white rounded-xl text-[13px] font-bold border border-orange-600 shadow-lg shadow-orange-200/50 transition-all"
          >
            <TbPlayerPlay size={18} /> ประมวลผลหน้าจอ
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex gap-0 overflow-hidden">
        {/* Left: Form */}
        <div ref={scrollRef} className="flex-1 overflow-y-auto p-8 space-y-5 border-r border-gray-100">
          <div className="grid grid-cols-2 gap-5">
            <div className="space-y-2">
              <label className={labelCls}>ตั้งแต่วันที่ยกเลิก</label>
              <input type="date" value={filters.date_from} onChange={(e) => setFilters(p => ({ ...p, date_from: e.target.value }))} className={inputCls} />
            </div>
            <div className="space-y-2">
              <label className={labelCls}>ถึงวันที่ยกเลิก</label>
              <input type="date" value={filters.date_to} onChange={(e) => setFilters(p => ({ ...p, date_to: e.target.value }))} className={inputCls} />
            </div>
          </div>

          {/* Result Table Section */}
          {processedData.length > 0 ? (
            <div ref={tableRef} className="bg-white rounded-[2.5rem] border border-gray-100 overflow-hidden mt-8 print-section shadow-sm transition-all hover:shadow-xl hover:shadow-gray-200/30">
              <div className="bg-gray-950 px-10 py-6 flex items-center justify-between border-b-2 border-gray-800 relative">
                <div className="flex items-center gap-5 text-white">
                  <div className="p-2.5 bg-gray-900 border border-gray-800 rounded-xl text-orange-500 shadow-inner"><TbHistory size={24} /></div>
                  <div>
                    <h3 className="text-[16px] font-bold tracking-tight uppercase">รายการยกเลิกเอกสารสต๊อก <span className="text-gray-500 font-medium ml-2 opacity-60">Cancellation Logs</span></h3>
                    <p className="text-[10px] font-bold text-orange-400 mt-0.5 uppercase tracking-[0.2em] leading-none">Total: {processedData.length} รายการ</p>
                  </div>
                </div>
                <div className="px-5 py-2 bg-orange-500/10 rounded-full border border-orange-500/20 backdrop-blur-md">
                  <span className="text-[10px] text-orange-400 font-bold uppercase tracking-[0.2em] whitespace-nowrap">V4 Premium Audit View</span>
                </div>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse min-w-[1200px]">
                  <thead>
                    <tr className="bg-gray-50/80 text-[10px] font-bold text-gray-400 uppercase tracking-[0.2em] border-b border-gray-100">
                      <th className="px-10 py-4">วันที่ยกเลิก</th>
                      <th className="px-6 py-4">ผู้ยกเลิก</th>
                      <th className="px-6 py-4">เลขที่เอกสาร</th>
                      <th className="px-6 py-4">วันที่เอกสาร</th>
                      <th className="px-6 py-4">ประเภท</th>
                      <th className="px-6 py-4">เลขตัวถัง</th>
                      <th className="px-6 py-4 text-right">จำนวนเงิน</th>
                      <th className="px-6 py-4">เลขที่สัญญา</th>
                      <th className="px-10 py-4">สาเหตุที่ยกเลิก</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50 uppercase tracking-tight">
                    {paginatedLogs.map((log, i) => (
                      <tr key={log.id} className="hover:bg-orange-50/20 transition-all border-b border-gray-50 last:border-0 group">
                        <td className="px-10 py-6">
                          <span className="text-base font-semibold text-gray-950">{log.cancel_date}</span>
                        </td>
                        <td className="px-6 py-6">
                          <span className="text-base font-semibold text-gray-500">{log.cancelled_by}</span>
                        </td>
                        <td className="px-6 py-6">
                          <span className="text-base font-semibold text-orange-600">{log.ref_doc_no}</span>
                        </td>
                        <td className="px-6 py-6">
                          <span className="text-base font-semibold text-gray-700">{log.doc_date}</span>
                        </td>
                        <td className="px-6 py-6">
                          <span className="text-sm font-semibold bg-gray-100 px-2.5 py-1 rounded text-gray-500">{getDocTypeLabel(log.doc_type)}</span>
                        </td>
                        <td className="px-6 py-6 text-base font-semibold text-gray-800 tracking-tight">{log.chassis_no}</td>
                        <td className="px-6 py-6 text-base font-semibold text-gray-950 text-right tabular-nums">
                          {log.amount > 0 ? log.amount.toLocaleString(undefined, { minimumFractionDigits: 2 }) : '-'}
                        </td>
                        <td className="px-6 py-6 text-base font-semibold text-gray-600">{log.contract_no}</td>
                        <td className="px-10 py-6">
                           <p className="text-sm font-semibold text-gray-700 leading-tight bg-gray-50 p-4 rounded-2xl border border-gray-100 group-hover:bg-white transition-all">{log.cancel_reason}</p>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <Pagination
                currentPage={currentPage}
                totalItems={processedData.length}
                pageSize={pageSize}
                onPageChange={setCurrentPage}
                onPageSizeChange={setPageSize}
              />
            </div>
          ) : (
            <div className="mt-8">
              <EmptyState description="ไม่พบข้อมูลรายงานตามเงื่อนไขที่ระบุ" />
            </div>
          )}
        </div>

        {/* Right: Filter Panel */}
        <div className="w-[280px] shrink-0 overflow-y-auto p-6 space-y-6 bg-white border-l border-gray-100">
          <div className="flex items-center gap-2"><TbFilter size={18} className="text-gray-400" /><h3 className="text-[14px] font-bold text-gray-700">ตัวกรองข้อมูล</h3></div>

          <div className="space-y-3">
            <label className="text-[10px] font-bold text-gray-400 uppercase tracking-[0.2em] ml-1">ประเภทเอกสารที่ยกเลิก</label>
            <div className="grid grid-cols-1 gap-2">
              {[
                { val: 'all', label: 'ทั้งหมด' },
                { val: 'STOCK_RECEIVE', label: 'การรับสินค้า' },
                { val: 'STOCK_TRANSFER', label: 'การโอนย้าย' }
              ].map(({ val, label }) => (
                <button 
                  key={val} 
                  onClick={() => setFilters(p => ({ ...p, doc_type: val }))} 
                  className={`w-full text-left px-5 py-3 rounded-xl text-[13px] font-bold transition-all border-2 flex items-center gap-3 ${filters.doc_type === val ? 'bg-gray-950 text-white border-gray-800 shadow-xl shadow-gray-200' : 'bg-white text-gray-500 border-gray-100 hover:border-orange-200 hover:text-orange-600'}`}
                >
                  {filters.doc_type === val && <div className="w-1 h-4 bg-orange-500 rounded-full" />}
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div className="bg-gray-50/60 rounded-2xl border border-gray-100 p-4 space-y-1">
            <div className="flex items-center gap-2 text-gray-600"><TbUser size={16} /><span className="text-[11px] font-bold uppercase tracking-widest">เจ้าหน้าที่ผู้ออกรายงาน</span></div>
            <p className="text-[13px] font-bold text-gray-800">{userName}</p>
          </div>
        </div>
      </div>

      <ScrollToTop containerRef={scrollRef} />
    </div>
  );
};

export default ReportStockCancellationPage;
