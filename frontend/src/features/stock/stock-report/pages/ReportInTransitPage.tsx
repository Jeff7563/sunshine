import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { exportRawToExcel } from '../../utils/excelUtils';
import { FaArrowLeft } from 'react-icons/fa6';
import { TbChartBar, TbFilter, TbPrinter, TbPlayerPlay, TbUser, TbCopy, TbDownload } from 'react-icons/tb';
import { useStockTransfer } from '../../stock-transfer/hooks/useStockTransfer';
import { useStockBranch } from '../../stock-branch/hooks/useStockBranch';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { LookupModal, PageHeader, ScrollToTop, Pagination } from '../../components';
import { Alert } from '@/utils/sweetalert';

type PrintType = 'horizontal' | 'vertical';

const ReportInTransitPage = () => {
  const navigate = useNavigate();
  const scrollRef = useRef<HTMLDivElement>(null);
  const [processedData, setProcessedData] = useState<any[]>([]);
  const { items } = useStockTransfer();
  const { items: branches } = useStockBranch();
  const auth = useAuth();
  const userName = (auth?.account as any)?.display_name || 'แอดมินระบบ (Administrator)';

  const [filters, setFilters] = useState({
    from_branch_id: '', from_branch_name: '',
    to_branch_id: '', to_branch_name: '',
    date_from: '',
    date_to: '',
  });

  const [printType, setPrintType] = useState<PrintType>('horizontal');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const [modals, setModals] = useState({
    from_branch: false, to_branch: false,
  });
  const setModal = (key: keyof typeof modals, val: boolean) => setModals((p) => ({ ...p, [key]: val }));

  const inTransitVehicles = items
    .flatMap((item) => item.vehicles.map((v) => ({
      ...v,
      transfer_no: item.transfer_code,
      transfer_date: item.transfer_date,
      from_branch_name: item.from_branch_name,
      to_branch_name: item.to_branch_name,
      status: item.status,
    })))
    .filter((v) => {
      if (filters.date_from && v.transfer_date < filters.date_from) return false;
      if (filters.date_to && v.transfer_date > filters.date_to) return false;
      if (filters.from_branch_name && !v.from_branch_name.includes(filters.from_branch_name)) return false;
      if (filters.to_branch_name && !v.to_branch_name.includes(filters.to_branch_name)) return false;
      return true;
    });

  const paginatedInTransit = inTransitVehicles.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  const inputCls = 'w-full px-4 py-3 rounded-xl border border-gray-200 text-[14px] font-bold text-gray-950 focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10 outline-none bg-white transition-all shadow-sm group-hover/field:border-orange-300';
  const labelCls = 'text-[12px] font-bold text-gray-400 uppercase tracking-wider leading-tight mb-1 ml-1';

  const LookupInput = ({ label, value, onClick }: { label: string; value: string; onClick: () => void }) => (
    <div className="flex flex-col group/field">
      <label className={labelCls}>{label}</label>
      <div className="relative">
        <input readOnly value={value} placeholder="-- ทั้งหมด --" onClick={onClick} className={`${inputCls} cursor-pointer pr-12`} />
        <div className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 bg-gray-50 text-gray-400 group-hover/field:text-orange-500 group-hover/field:bg-orange-50 rounded-lg transition-all border border-transparent group-hover/field:border-orange-100">
            <TbCopy size={16} />
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex flex-col h-full bg-white overflow-hidden">
      {/* Top Bar */}
      <div className="sticky top-0 z-50 backdrop-blur-md bg-white/95 px-8 py-4 border-b border-gray-100 flex items-center justify-between gap-4 shrink-0 relative shadow-sm">
        <div className="flex-1 flex items-center gap-3">
          <button onClick={() => navigate('/stock/report')} className="p-2.5 bg-gray-50 hover:bg-gray-200 text-gray-500 rounded-xl transition-all  border border-gray-100 shadow-inner"><FaArrowLeft size={16} /></button>
          <PageHeader icon={TbChartBar} title="รายงาน Stock Intransit" breadcrumbs={[{ label: 'Stock' }, { label: 'Report' }, { label: 'In-Transit', active: true }]} />
        </div>

        <div className="hidden xl:flex items-center gap-6 shrink-0 mx-4 px-8 py-2 bg-gray-900 rounded-2xl border border-gray-800 shadow-lg">
          <div className="flex items-center gap-3 group/meta">
            <div className="p-1.5 bg-gray-800 rounded-lg border border-gray-700 text-orange-500 group-hover/meta:bg-orange-500 group-hover/meta:text-white transition-all">
              <TbUser size={18} />
            </div>
            <div className="flex flex-col">
              <span className="text-[10px] font-bold text-gray-500 uppercase tracking-widest leading-none mb-0.5">ผู้ออกรายงาน</span>
              <span className="text-[12px] font-bold text-white uppercase tracking-tight">{userName}</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button onClick={() => exportRawToExcel(inTransitVehicles, 'InTransitReport.xlsx')} className="flex items-center gap-2 px-6 py-2.5 bg-white border-2 border-gray-200 rounded-xl text-[13px] font-bold text-gray-600 hover:bg-gray-50 transition-all  shadow-sm">
            <TbDownload size={18} className="text-gray-400" /> Export Excel
          </button>
          <button onClick={() => window.print()} className="flex items-center gap-2 px-6 py-2.5 bg-white border-2 border-gray-200 rounded-xl text-[13px] font-bold text-gray-600 hover:bg-gray-50 transition-all  shadow-sm">
            <TbPrinter size={18} className="text-gray-400" /> Print
          </button>
          <button onClick={() => setProcessedData(inTransitVehicles)} className="flex items-center gap-3 px-8 py-2.5 bg-orange-500 hover:bg-orange-600 text-white rounded-xl text-[13px] font-bold border border-orange-400 transition-all  shadow-xl shadow-orange-200/50">
            <TbPlayerPlay size={18} /> ประมวลผลหน้าจอ
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex gap-0 overflow-hidden">
        {/* Left: Form */}
        <div ref={scrollRef} className="flex-1 overflow-y-auto p-8 space-y-5 border-r border-gray-100">
          
          <div className="grid grid-cols-2 gap-5">
            {/* Row 1 */}
            <LookupInput label="จากสาขา" value={filters.from_branch_name} onClick={() => setModal('from_branch', true)} />
            <LookupInput label="ให้สาขา" value={filters.to_branch_name} onClick={() => setModal('to_branch', true)} />

            {/* Row 2 */}
            <div className="space-y-2"><label className={labelCls}>จากวันที่</label><input type="date" value={filters.date_from} onChange={(e) => setFilters(p => ({ ...p, date_from: e.target.value }))} className={inputCls} /></div>
            <div className="space-y-2"><label className={labelCls}>ถึงวันที่</label><input type="date" value={filters.date_to} onChange={(e) => setFilters(p => ({ ...p, date_to: e.target.value }))} className={inputCls} /></div>
          </div>

          <p className="text-[11px] font-bold text-gray-400 italic">**การเลือก ค่าเริ่มต้นไม่ต้องมีวันที่</p>



          {/* Result Table Section */}
          {processedData.length > 0 && (
            <div className="bg-white rounded-[2.5rem] border border-gray-100 overflow-hidden mt-8 print-section shadow-sm transition-all hover:shadow-xl hover:shadow-gray-200/30">
              <div className="bg-gray-950 px-10 py-6 flex items-center justify-between border-b-2 border-orange-500 relative">
                  <div className="flex items-center gap-5 text-white">
                    <div className="p-2.5 bg-gray-900 border border-gray-800 rounded-xl text-orange-500 shadow-inner"><TbChartBar size={24} /></div>
                    <div>
                        <h3 className="text-[16px] font-bold tracking-tight uppercase">ผลลัพธ์สินค้าระหว่างทาง <span className="text-gray-500 font-medium ml-2 opacity-60">In-Transit Status</span></h3>
                        <p className="text-[10px] font-bold text-orange-500 mt-0.5 uppercase tracking-[0.2em] leading-none">Current Transit: {processedData.length} Units</p>
                    </div>
                  </div>
                  <div className="px-5 py-2 bg-orange-500/10 rounded-full border border-orange-500/20 backdrop-blur-md">
                    <span className="text-[10px] text-orange-500 font-bold uppercase tracking-[0.2em] whitespace-nowrap">V4 Premium Monitoring</span>
                  </div>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse min-w-[1200px]">
                  <thead>
                    <tr className="bg-gray-50/80 text-[10px] font-bold text-gray-400 uppercase tracking-[0.2em] border-b border-gray-100">
                      <th className="px-10 py-4 w-16">#</th>
                      <th className="px-6 py-4">เลขที่ใบโอน</th>
                      <th className="px-6 py-4">วันที่โอน</th>
                      <th className="px-6 py-4">ต้นทาง (From)</th>
                      <th className="px-6 py-4">ปลายทาง (To)</th>
                      <th className="px-6 py-4">ยี่ห้อ / รุ่น / สี</th>
                      <th className="px-6 py-4">เลขตัวถัง (VIN)</th>
                      <th className="px-10 py-4 text-center">สถานะ (Status)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50 uppercase tracking-tight">
                    {paginatedInTransit.map((v, i) => (
                      <tr key={`${v.transfer_no}-${v.chassis_no}-${i}`} className="hover:bg-orange-50/20 transition-all border-b border-gray-50 last:border-0 group cursor-pointer">
                        <td className="px-10 py-6 text-[11px] font-bold text-gray-300 group-hover:text-orange-500 transition-colors">{(currentPage - 1) * pageSize + i + 1}</td>
                        <td className="px-6 py-6 font-mono text-[14px] font-bold text-orange-600 tracking-tight">{v.transfer_no}</td>
                        <td className="px-6 py-6 text-[13px] font-bold text-gray-600 font-mono">{v.transfer_date}</td>
                        <td className="px-6 py-6 text-[13px] font-bold text-gray-700">{v.from_branch_name}</td>
                        <td className="px-6 py-6 text-[13px] font-bold text-gray-700">{v.to_branch_name}</td>
                        <td className="px-6 py-6">
                            <div className="flex flex-col">
                                <span className="text-[14px] font-bold text-gray-950 uppercase tracking-tight leading-none mb-1">{v.brand} {v.model}</span>
                                <span className="text-[11px] font-bold text-gray-400 uppercase tracking-widest">{v.color}</span>
                            </div>
                        </td>
                        <td className="px-6 py-6 font-mono text-[14px] font-bold text-gray-950 tracking-tight">{v.chassis_no}</td>
                        <td className="px-10 py-6 text-center">
                          <span className="px-3 py-1 rounded-lg text-[10px] font-bold bg-gray-950 text-orange-500 border border-gray-800 uppercase tracking-widest shadow-md">In-Transit</span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot className="bg-gray-50/80 border-t-2 border-gray-100">
                    <tr>
                      <td colSpan={8} className="px-10 py-6 text-right">
                         <span className="text-[12px] font-bold text-gray-400 uppercase tracking-widest mr-4">In-Transit Summary:</span>
                         <span className="text-[20px] font-bold text-orange-600 tracking-tighter uppercase">{inTransitVehicles.length} Units</span>
                      </td>
                    </tr>
                  </tfoot>
                </table>
              </div>
              <Pagination
                currentPage={currentPage}
                totalItems={inTransitVehicles.length}
                pageSize={pageSize}
                onPageChange={setCurrentPage}
                onPageSizeChange={(size) => { setPageSize(size); setCurrentPage(1); }}
              />
            </div>
          )}
        </div>

        {/* Right: Filter Panel */}
        <div className="w-[280px] shrink-0 overflow-y-auto p-6 space-y-6 bg-white border-l border-gray-100">
          <div className="flex items-center gap-2"><TbFilter size={18} className="text-gray-400" /><h3 className="text-[14px] font-bold text-gray-700">ตัวกรองข้อมูล</h3></div>
          
          {/* การวางแนว */}
          <div className="space-y-3">
            <label className="text-[10px] font-bold text-gray-400 uppercase tracking-[0.2em] ml-1">การวางแนวพิมพ์</label>
            <div className="grid grid-cols-1 gap-2">
              {[
                { val: 'horizontal', label: 'แนวนอน (Horizontal)' },
                { val: 'vertical', label: 'แนวตั้ง (Vertical)' }
              ].map(({ val, label }) => (
                <button key={val} onClick={() => setPrintType(val as PrintType)} className={`w-full text-left px-5 py-3 rounded-xl text-[13px] font-bold transition-all border-2 ${printType === val ? 'bg-gray-950 text-orange-500 border-gray-800 shadow-xl shadow-gray-200' : 'bg-white text-gray-500 border-gray-100 hover:border-orange-200 hover:text-orange-600'}`}>{label}</button>
              ))}
            </div>
          </div>
          
          <div className="bg-emerald-50/60 rounded-2xl border border-emerald-100 p-4 space-y-1">
            <div className="flex items-center gap-2 text-emerald-600"><TbUser size={16} /><span className="text-[11px] font-bold uppercase tracking-widest">เจ้าหน้าที่ผู้ออกรายงาน</span></div>
            <p className="text-[13px] font-bold text-emerald-800">{userName}</p>
          </div>
          
          {processedData.length > 0 && (
            <div className="space-y-3">
              <label className="text-[10px] font-bold text-gray-400 uppercase tracking-[0.2em] ml-1">สรุปข้อมูล</label>
              <div className="bg-gray-950 rounded-2xl border border-gray-800 p-5 space-y-4 shadow-xl">
                <div className="flex justify-between items-center">
                  <span className="text-[11px] font-bold text-gray-500 uppercase tracking-widest">In-Transit</span>
                  <div className="flex items-baseline gap-1">
                    <span className="text-[24px] font-bold text-white tracking-tighter">{processedData.length}</span>
                    <span className="text-[10px] font-bold text-orange-500 uppercase">Units</span>
                  </div>
                </div>
                <div className="w-full h-px bg-gray-800" />
                <p className="text-[10px] font-medium text-gray-400 italic text-center">สินค้าทั้งหมดกำลังอยู่ระหว่างการขนส่ง</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Lookup Modals */}
      <LookupModal open={modals.from_branch} title="เลือกสาขาต้นทาง" columns={[{ key: 'branch_code', label: 'รหัส' }, { key: 'branch_name', label: 'ชื่อสาขา' }]} data={branches} onClose={() => setModal('from_branch', false)} onSelect={(b) => { setFilters(p => ({ ...p, from_branch_id: String(b.branch_id), from_branch_name: String(b.branch_name) })); setModal('from_branch', false); }} />
      <LookupModal open={modals.to_branch} title="เลือกสาขาปลายทาง" columns={[{ key: 'branch_code', label: 'รหัส' }, { key: 'branch_name', label: 'ชื่อสาขา' }]} data={branches} onClose={() => setModal('to_branch', false)} onSelect={(b) => { setFilters(p => ({ ...p, to_branch_id: String(b.branch_id), to_branch_name: String(b.branch_name) })); setModal('to_branch', false); }} />
      <ScrollToTop containerRef={scrollRef} />
    </div>
  );
};

export default ReportInTransitPage;
