import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { exportRawToExcel } from '../../utils/excelUtils';
import { FaArrowLeft } from 'react-icons/fa6';
import { TbChartBar, TbFilter, TbPrinter, TbPlayerPlay, TbUser, TbCopy, TbDownload } from 'react-icons/tb';
import { useStockReceive } from '../../stock-receive/hooks/useStockReceive';
import { useStockBranch } from '../../stock-branch/hooks/useStockBranch';
import { useStockWarehouse } from '../../stock-warehouse/hooks/useStockWarehouse';
import { useMotorcycleCategories } from '@/features/motorcycles/hooks/useMotorcycles';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { LookupModal, PageHeader, ScrollToTop } from '../../components';
import { formatDate } from '../../utils/formatDate';

type SortOrder = 'by_receive_chassis' | 'by_date' | 'by_chassis' | 'by_brand_model';
type StockStatusFilter = 'all' | 'new' | 'used';
type SourceFrc = 'all' | 'พร้อมขาย' | 'รับเทิร์น' | 'ประมูล' | 'รับซื้อ' | 'รถคืน';
type PrintType = 'horizontal' | 'vertical';

const ReportReceiveCostPage = () => {
  const navigate = useNavigate();
  const scrollRef = useRef<HTMLDivElement>(null);
  const [processedData, setProcessedData] = useState<any[]>([]);
  const { items } = useStockReceive();
  const { items: branches } = useStockBranch();
  const { items: warehouses } = useStockWarehouse();
  const { models, colors } = useMotorcycleCategories();
  const auth = useAuth();
  const userName = (auth?.account as any)?.display_name || 'แอดมินระบบ (Administrator)';

  const [filters, setFilters] = useState({
    date_from: '', date_to: '',
    receive_status: '', receive_status_name: '',
    creditor_code: '', creditor_name: '',
    model: '', model_name: '',
    product_type: '', product_type_name: '',
    color: '', color_name: '',
    type_code: '', type_code_name: '',
    engine_size_min: '0',
    storage_status: '', storage_status_name: '',
    warehouse_id: '', warehouse_name: '',
  });
  const [sortOrder, setSortOrder] = useState<SortOrder>('by_receive_chassis');
  const [stockStatus, setStockStatus] = useState<StockStatusFilter>('all');
  const [sourceFrc, setSourceFrc] = useState<SourceFrc>('all');
  const [printType, setPrintType] = useState<PrintType>('horizontal');
  const [modals, setModals] = useState({ creditor: false, model: false, product_type: false, color: false, type_code: false, receive_status: false, storage_status: false, warehouse: false });
  const setModal = (key: keyof typeof modals, val: boolean) => setModals((p) => ({ ...p, [key]: val }));

  const filteredItems = items.filter((item) => {
    if (filters.date_from && item.receive_date < filters.date_from) return false;
    if (filters.date_to && item.receive_date > filters.date_to) return false;
    if (filters.creditor_code && !item.supplier_id?.includes(filters.creditor_code)) return false;
    return true;
  });

  const allVehicles = filteredItems
    .flatMap((item) => item.vehicles.map((v) => ({
      ...v, receive_id: item.receive_id, receive_date: item.receive_date,
      creditor_name: item.creditor_name, cost_price: v.sale_price_vat ?? 0,
    })))
    .filter((v) => {
      if (filters.model && !v.model_desc?.toLowerCase().includes(filters.model.toLowerCase())) return false;
      if (filters.color && !v.color?.toLowerCase().includes(filters.color.toLowerCase())) return false;
      if (sourceFrc !== 'all' && v.stock_status !== sourceFrc) return false;
      return true;
    });

  const totalCost = processedData.reduce((s, v) => s + (v.cost_price ?? 0), 0);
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

  const sourceFrcOptions: { val: SourceFrc; label: string }[] = [
    { val: 'all', label: 'ทั้งหมด' }, { val: 'พร้อมขาย', label: 'พร้อมขาย' }, { val: 'รับเทิร์น', label: 'รับเทิร์น' },
    { val: 'ประมูล', label: 'ประมูล' }, { val: 'รับซื้อ', label: 'รับซื้อ' }, { val: 'รถคืน', label: 'รถคืน' },
  ];

  return (
    <div className="flex flex-col h-full bg-white overflow-hidden">
      {/* Top Bar */}
      <div className="sticky top-0 z-50 backdrop-blur-md bg-white/95 px-8 py-4 border-b border-gray-100 flex items-center justify-between gap-4 shrink-0 relative shadow-sm">
        <div className="flex-1 flex items-center gap-3">
          <button onClick={() => navigate('/stock/report')} className="p-2.5 bg-gray-50 hover:bg-gray-200 text-gray-500 rounded-xl transition-all  border border-gray-100 shadow-inner"><FaArrowLeft size={16} /></button>
          <PageHeader icon={TbReportAnalytics} title="รายงานการรับสินค้าเพื่อดูราคาทุน" breadcrumbs={[{ label: 'Stock' }, { label: 'Report' }, { label: 'Receive Cost', active: true }]} />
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
          <button onClick={() => exportRawToExcel(allVehicles, 'ReceiveCostReport.xlsx')} className="flex items-center gap-2 px-6 py-2.5 bg-white border-2 border-gray-200 rounded-xl text-[13px] font-bold text-gray-600 hover:bg-gray-50 transition-all  shadow-sm">
            <TbDownload size={18} className="text-gray-400" /> Export Excel
          </button>
          <button onClick={() => window.print()} className="flex items-center gap-2 px-6 py-2.5 bg-white border-2 border-gray-200 rounded-xl text-[13px] font-bold text-gray-600 hover:bg-gray-50 transition-all  shadow-sm">
            <TbPrinter size={18} className="text-gray-400" /> Print
          </button>
          <button onClick={() => setProcessedData(allVehicles)} className="flex items-center gap-3 px-8 py-2.5 bg-orange-500 hover:bg-orange-600 text-white rounded-xl text-[13px] font-bold border border-orange-400 transition-all  shadow-xl shadow-orange-200/50">
            <TbPlayerPlay size={18} /> ประมวลผลหน้าจอ
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex gap-0 overflow-hidden">
        {/* Left: Form */}
        <div ref={scrollRef} className="flex-1 overflow-y-auto p-8 space-y-5 border-r border-gray-100">
          {/* Row 1: วันที่ */}
          <div className="grid grid-cols-2 gap-5">
            <div className="space-y-2"><label className={labelCls}>จากวันที่</label><input type="date" value={filters.date_from} onChange={(e) => setFilters((p) => ({ ...p, date_from: e.target.value }))} className={inputCls} /></div>
            <div className="space-y-2"><label className={labelCls}>ถึงวันที่</label><input type="date" value={filters.date_to} onChange={(e) => setFilters((p) => ({ ...p, date_to: e.target.value }))} className={inputCls} /></div>
          </div>
          {/* Row 2: สถานที่รับรถ + เจ้าหนี้ */}
          <div className="grid grid-cols-2 gap-5">
            <LookupInput label="สถานที่รับรถ" value={filters.receive_status_name} onClick={() => setModal('receive_status', true)} />
            <LookupInput label="เจ้าหนี้" value={filters.creditor_name} onClick={() => setModal('creditor', true)} />
          </div>
          {/* Row 3: รุ่น + ประเภทสินค้า */}
          <div className="grid grid-cols-2 gap-5">
            <LookupInput label="รุ่น" value={filters.model_name} onClick={() => setModal('model', true)} />
            <LookupInput label="ประเภทสินค้า" value={filters.product_type_name} onClick={() => setModal('product_type', true)} />
          </div>
          {/* Row 4: สี + แบบ */}
          <div className="grid grid-cols-2 gap-5">
            <LookupInput label="สี" value={filters.color_name} onClick={() => setModal('color', true)} />
            <LookupInput label="แบบ" value={filters.type_code_name} onClick={() => setModal('type_code', true)} />
          </div>
          {/* Row 5: ขนาด >= + สถานะที่เก็บ */}
          <div className="grid grid-cols-2 gap-5">
            <div className="space-y-2">
              <label className={labelCls}>ขนาด {'>='}</label>
              <input type="number" value={filters.engine_size_min} onChange={(e) => setFilters((p) => ({ ...p, engine_size_min: e.target.value }))} className={inputCls} min="0" />
            </div>
            <LookupInput label="สถานะที่เก็บ" value={filters.storage_status_name} onClick={() => setModal('storage_status', true)} />
          </div>
          {/* Row 6: คลังที่เก็บ */}
          <div className="grid grid-cols-2 gap-5">
            <div />
            <LookupInput label="คลังที่เก็บ" value={filters.warehouse_name} onClick={() => setModal('warehouse', true)} />
          </div>


          {/* Result Table Section */}
          {processedData.length > 0 && (
            <div className="bg-white rounded-[2.5rem] border border-gray-100 overflow-hidden mt-8 print-section shadow-sm transition-all hover:shadow-xl hover:shadow-gray-200/30">
              <div className="bg-gray-950 px-10 py-6 flex items-center justify-between border-b-2 border-orange-500 relative">
                  <div className="flex items-center gap-5 text-white">
                    <div className="p-2.5 bg-gray-900 border border-gray-800 rounded-xl text-orange-500 shadow-inner"><TbReportAnalytics size={24} /></div>
                    <div>
                        <h3 className="text-[16px] font-bold tracking-tight uppercase">ผลลัพธ์ราคาทุนสินค้า <span className="text-gray-500 font-medium ml-2 opacity-60">Cost Analysis</span></h3>
                        <p className="text-[10px] font-bold text-orange-500 mt-0.5 uppercase tracking-[0.2em] leading-none">Total: {processedData.length} Units | Value: {totalCost.toLocaleString('th-TH', { minimumFractionDigits: 2 })} THB</p>
                    </div>
                  </div>
                  <div className="px-5 py-2 bg-orange-500/10 rounded-full border border-orange-500/20 backdrop-blur-md">
                    <span className="text-[10px] text-orange-500 font-bold uppercase tracking-[0.2em] whitespace-nowrap">V4 Premium Cost View</span>
                  </div>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse min-w-[1200px]">
                  <thead className="sticky top-0 z-20 bg-gray-50/95 backdrop-blur-md border-b border-gray-100">
                    <tr className="text-[10px] font-bold text-gray-400 uppercase tracking-[0.2em]">
                      <th className="px-10 py-5 w-16">#</th>
                      <th className="px-5 py-5">เลขที่รับสินค้า</th>
                      <th className="px-5 py-5">วันที่รับ</th>
                      <th className="px-6 py-5">เจ้าหนี้ (Supplier)</th>
                      <th className="px-6 py-5">เลขตัวถัง (VIN)</th>
                      <th className="px-6 py-5">ยี่ห้อ / รุ่น / สี</th>
                      <th className="px-10 py-5 text-right">ราคาทุน (Cost)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {processedData.map((v, i) => (
                      <tr key={`${v.chassis_no}-${i}`} className="hover:bg-orange-50/20 transition-all border-b border-gray-50 last:border-0 group">
                        <td className="px-10 py-4 text-[11px] font-bold text-gray-300 group-hover:text-orange-500 transition-colors">{i + 1}</td>
                        <td className="px-5 py-4 font-mono text-[14px] font-bold text-orange-600 tracking-tight">{v.receive_id}</td>
                        <td className="px-5 py-4 text-[13px] font-bold text-gray-600 tabular-nums">{formatDate(v.receive_date)}</td>
                        <td className="px-6 py-4 text-[13px] font-bold text-gray-700">{v.creditor_name}</td>
                        <td className="px-6 py-4 font-mono text-[14px] font-bold text-gray-950 tracking-tight">{v.chassis_no}</td>
                        <td className="px-6 py-4">
                            <div className="flex flex-col">
                                <span className="text-[14px] font-bold text-gray-950 uppercase tracking-tight leading-none mb-1">{v.brand} {v.model_desc}</span>
                                <span className="text-[11px] font-bold text-gray-400 uppercase tracking-widest">{v.color}</span>
                            </div>
                        </td>
                        <td className="px-10 py-4 text-right font-bold text-gray-950 tabular-nums text-[15px] group-hover:text-orange-600 transition-colors">{(v.cost_price ?? 0).toLocaleString('th-TH', { minimumFractionDigits: 2 })}</td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot className="bg-gray-50/80 border-t-2 border-gray-100 relative">
                    <tr>
                      <td colSpan={6} className="px-10 py-6 text-right">
                         <span className="text-[12px] font-bold text-gray-400 uppercase tracking-widest mr-4">Total {processedData.length} Units:</span>
                      </td>
                      <td className="px-10 py-6 text-right">
                         <div className="flex flex-col items-end">
                            <span className="text-[10px] font-bold text-orange-500 uppercase tracking-widest leading-none mb-1">Grand Total Cost</span>
                            <span className="text-[24px] font-bold text-gray-950 tracking-tighter tabular-nums leading-none">{totalCost.toLocaleString('th-TH', { minimumFractionDigits: 2 })}</span>
                         </div>
                      </td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            </div>
          )}
        </div>

        {/* Right: Filter Panel */}
        <div className="w-[280px] shrink-0 overflow-y-auto p-6 space-y-6 bg-white border-l border-gray-100">
          <div className="flex items-center gap-2"><TbFilter size={18} className="text-gray-400" /><h3 className="text-[14px] font-bold text-gray-700">ตัวกรองข้อมูล</h3></div>

          {/* การเรียงรายงาน */}
          <div className="space-y-3">
            <label className="text-[10px] font-bold text-gray-400 uppercase tracking-[0.2em] ml-1">การเรียงลำดับ</label>
            <div className="grid grid-cols-1 gap-2">
              {[
                { val: 'by_receive_chassis', label: 'ใบรับ, เลขตัวถัง' },
                { val: 'by_date', label: 'วันที่ใบรับ' }
              ].map(({ val, label }) => (
                <button key={val} onClick={() => setSortOrder(val as SortOrder)} className={`w-full text-left px-5 py-3 rounded-xl text-[13px] font-bold transition-all border-2 ${sortOrder === val ? 'bg-gray-950 text-orange-500 border-gray-800 shadow-xl shadow-gray-200' : 'bg-white text-gray-500 border-gray-100 hover:border-orange-200 hover:text-orange-600'}`}>{label}</button>
              ))}
            </div>
          </div>

          {/* สถานะรถ */}
          <div className="space-y-3">
            <label className="text-[10px] font-bold text-gray-400 uppercase tracking-[0.2em] ml-1">สถานะรถ</label>
            <div className="grid grid-cols-1 gap-2">
              {[
                { val: 'all', label: 'ทั้งหมด' },
                { val: 'new', label: 'รถใหม่' },
                { val: 'used', label: 'รถเก่า' }
              ].map(({ val, label }) => (
                <button key={val} onClick={() => setStockStatus(val as StockStatusFilter)} className={`w-full text-left px-5 py-3 rounded-xl text-[13px] font-bold transition-all border-2 ${stockStatus === val ? 'bg-orange-500 text-white border-orange-400 shadow-xl shadow-orange-100' : 'bg-white text-gray-500 border-gray-100 hover:border-orange-200 hover:text-orange-600'}`}>{label}</button>
              ))}
            </div>
          </div>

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

          {/* สถานะสินค้า source_frc */}
          <div className="space-y-3">
            <label className="text-[10px] font-bold text-gray-400 uppercase tracking-[0.2em] ml-1">Source Filter</label>
            <div className="grid grid-cols-1 gap-2">
              {sourceFrcOptions.map(({ val, label }) => (
                <button key={val} onClick={() => setSourceFrc(val)} className={`w-full text-left px-5 py-3 rounded-xl text-[13px] font-bold transition-all border-2 ${sourceFrc === val ? 'bg-orange-500 text-white border-orange-400 shadow-xl shadow-orange-100' : 'bg-white text-gray-500 border-gray-100 hover:border-orange-200 hover:text-orange-600'}`}>{label}</button>
              ))}
            </div>
          </div>
          <div className="bg-emerald-50/60 rounded-2xl border border-emerald-100 p-4 space-y-1">
            <div className="flex items-center gap-2 text-emerald-600"><TbUser size={16} /><span className="text-[11px] font-bold uppercase tracking-widest">เจ้าหน้าที่ผู้รับ</span></div>
            <p className="text-[13px] font-bold text-emerald-800">{userName}</p>
          </div>
        </div>
      </div>

      {/* Modals */}
      <LookupModal open={modals.creditor} title="เลือกเจ้าหนี้" columns={[{ key: 'supplier_id', label: 'รหัส' }, { key: 'creditor_name', label: 'ชื่อเจ้าหนี้' }]} data={Array.from(new Map(items.map(i => [i.supplier_id, { supplier_id: i.supplier_id, creditor_name: i.creditor_name }])).values())} onClose={() => setModal('creditor', false)} onSelect={(c) => { setFilters((p) => ({ ...p, creditor_code: String(c.supplier_id), creditor_name: String(c.creditor_name) })); setModal('creditor', false); }} />
      <LookupModal open={modals.model} title="เลือกรุ่น" columns={[{ key: 'model_code', label: 'รหัส' }, { key: 'model_name', label: 'ชื่อรุ่น' }]} data={models} onClose={() => setModal('model', false)} onSelect={(m) => { setFilters((p) => ({ ...p, model: String(m.model_id), model_name: String(m.model_name) })); setModal('model', false); }} />
      <LookupModal open={modals.product_type} title="เลือกประเภทสินค้า" columns={[{ key: 'code', label: 'รหัส' }, { key: 'name', label: 'ประเภท' }]} data={[]} onClose={() => setModal('product_type', false)} onSelect={(t) => { setFilters((p) => ({ ...p, product_type: String(t.code), product_type_name: String(t.name) })); setModal('product_type', false); }} />
      <LookupModal open={modals.color} title="เลือกสี" columns={[{ key: 'color_code', label: 'รหัส' }, { key: 'color_name', label: 'ชื่อสี' }]} data={colors} onClose={() => setModal('color', false)} onSelect={(c) => { setFilters((p) => ({ ...p, color: String(c.color_id), color_name: String(c.color_name) })); setModal('color', false); }} />
      <LookupModal open={modals.type_code} title="เลือกแบบ" columns={[{ key: 'code', label: 'รหัส' }, { key: 'name', label: 'ชื่อแบบ' }]} data={[]} onClose={() => setModal('type_code', false)} onSelect={(t) => { setFilters((p) => ({ ...p, type_code: String(t.code), type_code_name: String(t.name) })); setModal('type_code', false); }} />
      <LookupModal open={modals.receive_status} title="เลือกสถานที่รับรถ" columns={[{ key: 'branch_code', label: 'รหัส' }, { key: 'branch_name', label: 'ชื่อสาขา' }]} data={branches} onClose={() => setModal('receive_status', false)} onSelect={(s) => { setFilters((p) => ({ ...p, receive_status: String(s.branch_id), receive_status_name: String(s.branch_name) })); setModal('receive_status', false); }} />
      <LookupModal open={modals.storage_status} title="เลือกสถานะที่เก็บ" columns={[{ key: 'code', label: 'รหัส' }, { key: 'name', label: 'สถานะ' }]} data={[]} onClose={() => setModal('storage_status', false)} onSelect={(s) => { setFilters((p) => ({ ...p, storage_status: String(s.code), storage_status_name: String(s.name) })); setModal('storage_status', false); }} />
      <LookupModal open={modals.warehouse} title="เลือกคลังที่เก็บ" columns={[{ key: 'warehouse_code', label: 'รหัส' }, { key: 'warehouse_name', label: 'ชื่อคลัง' }]} data={warehouses} onClose={() => setModal('warehouse', false)} onSelect={(w) => { setFilters((p) => ({ ...p, warehouse_id: String(w.warehouse_id), warehouse_name: String(w.warehouse_name) })); setModal('warehouse', false); }} />
      <ScrollToTop containerRef={scrollRef} />
    </div>
  );
};

export default ReportReceiveCostPage;
