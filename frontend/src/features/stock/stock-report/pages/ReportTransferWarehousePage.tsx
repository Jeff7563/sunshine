import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { exportRawToExcel } from '../../utils/excelUtils';
import { FaArrowLeft } from 'react-icons/fa6';
import { TbReportAnalytics, TbFilter, TbPrinter, TbPlayerPlay, TbUser, TbCopy, TbDownload } from 'react-icons/tb';
import { useStockTransfer } from '../../stock-transfer/hooks/useStockTransfer';
import { useStockBranch } from '../../stock-branch/hooks/useStockBranch';
import { useStockWarehouse } from '../../stock-warehouse/hooks/useStockWarehouse';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { LookupModal, PageHeader, ScrollToTop } from '../../components';
import { Alert } from '@/utils/sweetalert';

type SortOrder = 'by_branch' | 'by_date' | 'by_brand_product' | 'by_type';
type PrintType = 'horizontal' | 'vertical';
type TransferStatus = 'all' | 'transferred' | 'pending';

const ReportTransferWarehousePage = () => {
  const navigate = useNavigate();
  const scrollRef = useRef<HTMLDivElement>(null);
  const [processedData, setProcessedData] = useState<any[]>([]);
  const { items } = useStockTransfer();
  const { items: branches } = useStockBranch();
  const { items: warehouses } = useStockWarehouse();
  const auth = useAuth();
  const userName = (auth?.account as any)?.display_name || 'แอดมินระบบ (Administrator)';

  const [filters, setFilters] = useState({
    from_branch_id: '', from_branch_name: '',
    from_warehouse_id: '', from_warehouse_name: '',
    to_warehouse_id: '', to_warehouse_name: '',
    date_from: '',
    date_to: '',
  });

  const [sortOrder, setSortOrder] = useState<SortOrder>('by_branch');
  const [printType, setPrintType] = useState<PrintType>('horizontal');
  const [transferStatus, setTransferStatus] = useState<TransferStatus>('all');

  const [modals, setModals] = useState({
    from_branch: false,
    from_warehouse: false, to_warehouse: false,
  });
  const setModal = (key: keyof typeof modals, val: boolean) => setModals((p) => ({ ...p, [key]: val }));

  const allVehicles = items
    .flatMap((item) => item.vehicles.map((v) => ({
      ...v,
      transfer_no: item.transfer_code,
      transfer_date: item.transfer_date,
      from_branch_name: item.from_branch_name,
      from_warehouse_name: item.from_warehouse_name,
      to_warehouse_name: item.to_warehouse_name,
      status: item.status,
    })))
    .filter((v) => {
      if (filters.date_from && v.transfer_date < filters.date_from) return false;
      if (filters.date_to && v.transfer_date > filters.date_to) return false;
      if (transferStatus !== 'all' && (transferStatus === 'transferred' ? v.status !== 'completed' : v.status === 'completed')) return false;
      if (filters.from_warehouse_name && !v.from_warehouse_name.includes(filters.from_warehouse_name)) return false;
      if (filters.to_warehouse_name && !v.to_warehouse_name.includes(filters.to_warehouse_name)) return false;
      return true;
    })
    .sort((a, b) => {
      if (sortOrder === 'by_date') return a.transfer_date.localeCompare(b.transfer_date);
      if (sortOrder === 'by_branch') return a.from_branch_name.localeCompare(b.from_branch_name);
      return 0;
    });

  const inputCls = 'w-full px-4 py-3 rounded-xl border border-gray-200 text-[14px] font-semibold text-gray-900 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 outline-none bg-white transition-all';
  const labelCls = 'text-[13px] font-semibold text-gray-700 leading-tight';

  const LookupInput = ({ label, value, onClick, fullWidth }: { label: string; value: string; onClick: () => void; fullWidth?: boolean }) => (
    <div className={`space-y-2 ${fullWidth ? 'col-span-2' : ''}`}>
      <label className={labelCls}>{label}</label>
      <div className="relative">
        <input readOnly value={value} placeholder="-- ทั้งหมด --" onClick={onClick} className={`${inputCls} cursor-pointer pr-10`} />
        <TbCopy size={18} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-300" />
      </div>
    </div>
  );

  return (
    <div className="animate-in fade-in duration-500 flex flex-col h-full bg-white overflow-hidden">
      {/* Top Bar */}
      <div className="shrink-0 px-8 py-4 border-b border-gray-100 flex items-center justify-between gap-4 bg-white">
        <div className="flex items-center gap-3">
          <button onClick={() => navigate('/stock/report')} className="p-2.5 bg-gray-50 hover:bg-gray-200 text-gray-500 rounded-xl transition-all active:scale-90"><FaArrowLeft size={16} /></button>
          <div className="flex items-center gap-3">
            <PageHeader icon={TbReportAnalytics} title="รายงานการโอนย้ายระหว่างคลัง" breadcrumbs={[{ label: 'Stock' }, { label: 'Report' }, { label: 'Transfer Warehouse', active: true }]} />
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => exportRawToExcel(allVehicles, 'TransferWarehouseReport.xlsx')} className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 rounded-xl text-[13px] font-bold text-gray-600 hover:bg-gray-50 transition-all active:scale-95">
            <div className="w-5 h-5 rounded-md bg-gray-100 flex items-center justify-center font-semibold text-[10px] text-gray-500 shadow-sm"><TbDownload size={14} /></div> Export
          </button>
          <button onClick={() => window.print()} className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 rounded-xl text-[13px] font-bold text-gray-600 hover:bg-gray-50 transition-all active:scale-95">
            <div className="w-5 h-5 rounded-md bg-gray-100 flex items-center justify-center font-semibold text-[10px] text-gray-500 shadow-sm"><TbPrinter size={14} /></div> Print
          </button>
          <button onClick={() => setProcessedData(allVehicles)} className="flex items-center gap-2 px-5 py-2 bg-orange-500 hover:bg-orange-600 text-white rounded-xl text-[13px] font-bold border border-orange-600 transition-all active:scale-95">
            <div className="w-5 h-5 rounded-md bg-orange-400/50 flex items-center justify-center font-semibold text-[10px] text-white shadow-sm"><TbPlayerPlay size={14} /></div> ประมวลผลหน้าจอ
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex gap-0 overflow-hidden">
        {/* Left: Form */}
        <div ref={scrollRef} className="flex-1 overflow-y-auto p-8 space-y-5 border-r border-gray-100">

          <div className="grid grid-cols-2 gap-5">
            {/* Row 1 */}
            <LookupInput label="สาขาที่โอนออก" value={filters.from_branch_name} onClick={() => setModal('from_branch', true)} fullWidth />

            {/* Row 2 */}
            <LookupInput label="คลังที่โอนออก" value={filters.from_warehouse_name} onClick={() => setModal('from_warehouse', true)} />
            <LookupInput label="คลังที่รับโอน" value={filters.to_warehouse_name} onClick={() => setModal('to_warehouse', true)} />

            {/* Row 3 */}
            <div className="space-y-2"><label className={labelCls}>จากวันที่</label><input type="date" value={filters.date_from} onChange={(e) => setFilters(p => ({ ...p, date_from: e.target.value }))} className={inputCls} /></div>
            <div className="space-y-2"><label className={labelCls}>ถึงวันที่</label><input type="date" value={filters.date_to} onChange={(e) => setFilters(p => ({ ...p, date_to: e.target.value }))} className={inputCls} /></div>
          </div>



          {/* Result Table */}
          {processedData.length > 0 && (
            <section className="bg-white rounded-[24px] border border-gray-100 overflow-hidden mt-4 print-section shadow-sm">
              <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between bg-gray-50/30">
                <span className="text-[13px] font-bold text-gray-700">ผลลัพธ์รายงานการโอนย้ายระหว่างคลัง</span>
                <span className="px-3 py-1 bg-indigo-50 text-indigo-700 border border-indigo-100 rounded-lg text-[12px] font-bold">{processedData.length} รายการ</span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead className="bg-gray-50/50 text-gray-400 text-[11px] font-bold uppercase tracking-widest border-b border-gray-100">
                    <tr>
                      <th className="px-5 py-4">#</th>
                      <th className="px-5 py-4">เลขที่โอน</th>
                      <th className="px-5 py-4">วันที่โอน</th>
                      <th className="px-5 py-4">จากคลัง</th>
                      <th className="px-5 py-4">ไปคลัง</th>
                      <th className="px-5 py-4">ยี่ห้อ / รุ่น</th>
                      <th className="px-5 py-4">เลขตัวถัง</th>
                      <th className="px-5 py-4 text-center">สถานะ</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {processedData.map((v, i) => (
                      <tr key={`${v.transfer_no}-${v.chassis_no}-${i}`} className="hover:bg-gray-50/50 transition-colors">
                        <td className="px-5 py-3.5 text-[11px] font-bold text-gray-300">{i + 1}</td>
                        <td className="px-5 py-3.5 font-mono text-[12px] font-bold text-indigo-700">{v.transfer_no}</td>
                        <td className="px-5 py-3.5 text-[13px] font-bold text-gray-600">{v.transfer_date}</td>
                        <td className="px-5 py-3.5 text-[13px] font-bold text-gray-700">{v.from_warehouse_name}</td>
                        <td className="px-5 py-3.5 text-[13px] font-bold text-gray-700">{v.to_warehouse_name}</td>
                        <td className="px-5 py-3.5 text-[13px] font-bold text-gray-800">{v.brand} {v.model}</td>
                        <td className="px-5 py-3.5 font-mono text-[12px] font-bold text-gray-800">{v.chassis_no}</td>
                        <td className="px-5 py-3.5 text-center">
                          {v.status === 'completed' ? <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-600 border border-emerald-100 uppercase tracking-widest">โอนแล้ว</span> : <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-600 border border-amber-100 uppercase tracking-widest">รอโอน</span>}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot className="bg-gray-50 border-t border-gray-100">
                    <tr>
                      <td colSpan={8} className="px-5 py-3.5 text-right text-[13px] font-bold text-gray-500">รวมทั้งหมด {processedData.length} รายการ</td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            </section>
          )}
        </div>

        {/* Right: Filter Panel */}
        <div className="w-[280px] shrink-0 overflow-y-auto p-6 space-y-6 bg-white border-l border-gray-100">
          <div className="flex items-center gap-2"><TbFilter size={18} className="text-gray-400" /><h3 className="text-[14px] font-bold text-gray-700">ตัวกรองข้อมูล</h3></div>

          {/* เรียงข้อมูลตาม */}
          <div className="space-y-2">
            <label className="text-[11px] font-bold text-gray-400 uppercase tracking-widest">เรียงข้อมูลตาม</label>
            <div className="space-y-1.5">
              {[
                { val: 'by_branch', label: 'สาขาที่โอนออก' },
                { val: 'by_date', label: 'วันที่โอนออก' },
                { val: 'by_brand_product', label: 'กลุ่มยี่ห้อ,สินค้า' },
                { val: 'by_type', label: 'แบบสินค้า' }
              ].map(({ val, label }) => (
                <button key={val} onClick={() => setSortOrder(val as SortOrder)} className={`w-full text-left px-4 py-3 rounded-xl text-[14px] font-bold transition-all ${sortOrder === val ? 'bg-indigo-600 text-white shadow-md shadow-indigo-200' : 'text-gray-600 hover:bg-gray-50'}`}>{label}</button>
              ))}
            </div>
          </div>

          {/* การวางแนว */}
          <div className="space-y-2">
            <label className="text-[11px] font-bold text-gray-400 uppercase tracking-widest">การวางแนวพิมพ์</label>
            <div className="space-y-1.5">
              {[
                { val: 'horizontal', label: 'แนวนอน (Horizontal)' },
                { val: 'vertical', label: 'แนวตั้ง (Vertical)' }
              ].map(({ val, label }) => (
                <button key={val} onClick={() => setPrintType(val as PrintType)} className={`w-full text-left px-4 py-3 rounded-xl text-[14px] font-bold transition-all ${printType === val ? 'bg-indigo-600 text-white shadow-md shadow-indigo-200' : 'text-gray-600 hover:bg-gray-50'}`}>{label}</button>
              ))}
            </div>
          </div>

          {/* สถานะการโอน */}
          <div className="space-y-2">
            <label className="text-[11px] font-bold text-gray-400 uppercase tracking-widest">สถานะการโอน</label>
            <div className="space-y-1.5">
              {[
                { val: 'all', label: 'ทั้งหมด' },
                { val: 'transferred', label: 'โอนแล้ว' },
                { val: 'pending', label: 'รอโอน' }
              ].map(({ val, label }) => (
                <button key={val} onClick={() => setTransferStatus(val as TransferStatus)} className={`w-full text-left px-4 py-3 rounded-xl text-[14px] font-bold transition-all ${transferStatus === val ? 'bg-indigo-600 text-white shadow-md shadow-indigo-200' : 'text-gray-600 hover:bg-gray-50'}`}>{label}</button>
              ))}
            </div>
          </div>

          <div className="bg-emerald-50/60 rounded-2xl border border-emerald-100 p-4 space-y-1">
            <div className="flex items-center gap-2 text-emerald-600"><TbUser size={16} /><span className="text-[11px] font-bold uppercase tracking-widest">เจ้าหน้าที่ผู้ออกรายงาน</span></div>
            <p className="text-[13px] font-bold text-emerald-800">{userName}</p>
          </div>

          {processedData.length > 0 && (
            <div className="space-y-2">
              <label className="text-[11px] font-bold text-gray-400 uppercase tracking-widest">สรุปผล</label>
              <div className="bg-gray-50 rounded-2xl border border-gray-100 p-4 space-y-3 shadow-inner">
                <div className="flex justify-between items-center">
                  <span className="text-[12px] font-bold text-gray-400">โอนย้ายแล้ว</span>
                  <span className="text-[14px] font-bold text-emerald-600">{processedData.filter(v => v.status === 'completed').length} รายการ</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-[12px] font-bold text-gray-400">รอโอนย้าย</span>
                  <span className="text-[14px] font-bold text-amber-600">{processedData.filter(v => v.status !== 'completed').length} รายการ</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Lookup Modals */}
      <LookupModal open={modals.from_branch} title="เลือกสาขาต้นทาง" columns={[{ key: 'branch_code', label: 'รหัส' }, { key: 'branch_name', label: 'ชื่อสาขา' }]} data={branches} onClose={() => setModal('from_branch', false)} onSelect={(b) => { setFilters(p => ({ ...p, from_branch_id: String(b.branch_id), from_branch_name: String(b.branch_name) })); setModal('from_branch', false); }} />
      <LookupModal open={modals.from_warehouse} title="เลือกคลังต้นทาง" columns={[{ key: 'warehouse_code', label: 'รหัส' }, { key: 'warehouse_name', label: 'ชื่อคลัง' }]} data={warehouses.filter(w => !filters.from_branch_id || w.branch_id === Number(filters.from_branch_id))} onClose={() => setModal('from_warehouse', false)} onSelect={(w) => { setFilters(p => ({ ...p, from_warehouse_id: String(w.warehouse_id), from_warehouse_name: String(w.warehouse_name) })); setModal('from_warehouse', false); }} />
      <LookupModal open={modals.to_warehouse} title="เลือกคลังปลายทาง" columns={[{ key: 'warehouse_code', label: 'รหัส' }, { key: 'warehouse_name', label: 'ชื่อคลัง' }]} data={warehouses} onClose={() => setModal('to_warehouse', false)} onSelect={(w) => { setFilters(p => ({ ...p, to_warehouse_id: String(w.warehouse_id), to_warehouse_name: String(w.warehouse_name) })); setModal('to_warehouse', false); }} />
      <ScrollToTop containerRef={scrollRef} />
    </div>
  );
};

export default ReportTransferWarehousePage;
