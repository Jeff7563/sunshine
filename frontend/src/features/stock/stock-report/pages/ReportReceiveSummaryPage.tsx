import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { exportRawToExcel } from '../../utils/excelUtils';
import { FaArrowLeft } from 'react-icons/fa6';
import { TbReportAnalytics, TbFilter, TbPrinter, TbPlayerPlay, TbUser, TbCopy, TbDownload } from 'react-icons/tb';
import { useStockReceive } from '../../stock-receive/hooks/useStockReceive';
import { useStockBranch } from '../../stock-branch/hooks/useStockBranch';
import { useStockWarehouse } from '../../stock-warehouse/hooks/useStockWarehouse';
import { useMotorcycleCategories } from '@/features/motorcycles/hooks/useMotorcycles';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { LookupModal, PageHeader, ScrollToTop } from '../../components';
import { Alert } from '@/utils/sweetalert';

type StockStatusFilter = 'all' | 'new' | 'used';
type PrintType = 'horizontal' | 'vertical';

const ReportReceiveSummaryPage = () => {
  const navigate = useNavigate();
  const scrollRef = useRef<HTMLDivElement>(null);
  const [processedData, setProcessedData] = useState<any[]>([]);
  const { items } = useStockReceive();
  const { items: branches } = useStockBranch();
  const { items: warehouses } = useStockWarehouse();
  const { brands, models, colors } = useMotorcycleCategories();
  const auth = useAuth();
  const userName = (auth?.account as any)?.display_name || 'แอดมินระบบ (Administrator)';

  const [filters, setFilters] = useState({
    date_from: '', date_to: '',
    receive_status: '', receive_status_name: '',
    creditor_code: '', creditor_name: '',
    brand: '', brand_name: '',
    product_type: '', product_type_name: '',
    type_code: '', type_code_name: '',
    model: '', model_name: '',
    engine_size_min: '0',
    color: '', color_name: '',
    storage_status: '', storage_status_name: '',
    warehouse_id: '', warehouse_name: '',
  });

  const [stockStatus, setStockStatus] = useState<StockStatusFilter>('all');
  const [printType, setPrintType] = useState<PrintType>('horizontal');

  const [modals, setModals] = useState({
    receive_status: false, creditor: false, brand: false, product_type: false,
    type_code: false, model: false, color: false, storage_status: false, warehouse: false
  });
  const setModal = (key: keyof typeof modals, val: boolean) => setModals((p) => ({ ...p, [key]: val }));

  const filteredItems = items.filter((item) => {
    if (filters.date_from && item.receive_date < filters.date_from) return false;
    if (filters.date_to && item.receive_date > filters.date_to) return false;
    if (filters.creditor_code && !item.supplier_id?.includes(filters.creditor_code)) return false;
    // Add additional receive level filters here if available
    return true;
  });

  // Filter vehicles within filtered receipts
  const allVehicles = filteredItems.flatMap((item) => item.vehicles.map((v) => ({
    ...v,
    receive_id: item.receive_id,
    receive_date: item.receive_date,
    creditor_name: item.creditor_name,
    supplier_id: item.supplier_id,
  }))).filter((v) => {
    if (filters.brand && !v.brand?.toLowerCase().includes(filters.brand.toLowerCase())) return false;
    if (filters.model && !v.model_desc?.toLowerCase().includes(filters.model.toLowerCase())) return false;
    if (filters.color && !v.color?.toLowerCase().includes(filters.color.toLowerCase())) return false;
    // Add stock status filter logic if applicable (new vs used)
    return true;
  });

  // Aggregate by Creditor
  const summaryMap = new Map<string, { creditor_name: string; count: number; total: number }>();
  allVehicles.forEach((v) => {
    const key = v.supplier_id || v.creditor_name;
    const existing = summaryMap.get(key) || { creditor_name: v.creditor_name, count: 0, total: 0 };
    summaryMap.set(key, {
      creditor_name: v.creditor_name,
      count: existing.count + 1,
      total: existing.total + (v.sale_price_vat ?? 0),
    });
  });

  const summaryRows = Array.from(summaryMap.entries()).map(([code, data]) => ({ creditor_code: code, ...data }));
  const grandTotal = summaryRows.reduce((s, r) => s + r.total, 0);
  const grandCount = summaryRows.reduce((s, r) => s + r.count, 0);

  const inputCls = 'w-full px-4 py-3 rounded-xl border border-gray-200 text-[14px] font-semibold text-gray-900 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 outline-none bg-white transition-all';
  const labelCls = 'text-[13px] font-semibold text-gray-700 leading-tight';

  const LookupInput = ({ label, value, onClick }: { label: string; value: string; onClick: () => void }) => (
    <div className="space-y-2">
      <label className={labelCls}>{label}</label>
      <div className="relative">
        <input readOnly value={value} placeholder="-- ทั้งหมด --" onClick={onClick} className={`${inputCls} cursor-pointer pr-10`} />
        <TbCopy size={18} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-300" />
      </div>
    </div>
  );

  const stockStatusOptions: { val: StockStatusFilter; label: string }[] = [
    { val: 'new', label: 'ใหม่' },
    { val: 'used', label: 'เก่า' },
    { val: 'all', label: 'ทั้งหมด' },
  ];

  return (
    <div className="animate-in fade-in duration-500 flex flex-col h-full bg-white overflow-hidden">
      {/* Top Bar */}
      <div className="shrink-0 px-8 py-4 border-b border-gray-100 flex items-center justify-between gap-4 bg-white">
        <div className="flex items-center gap-3">
          <button onClick={() => navigate('/stock/report')} className="p-2.5 bg-gray-50 hover:bg-gray-200 text-gray-500 rounded-xl transition-all active:scale-90"><FaArrowLeft size={16} /></button>
          <div className="flex items-center gap-3">
            <PageHeader icon={TbReportAnalytics} title="รายงานสรุปการรับสินค้า" breadcrumbs={[{ label: 'Stock' }, { label: 'Report' }, { label: 'Receive Summary', active: true }]} />
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => exportRawToExcel(summaryRows, 'ReceiveSummaryReport.xlsx')} className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 rounded-xl text-[13px] font-bold text-gray-600 hover:bg-gray-50 transition-all active:scale-95">
            <div className="w-5 h-5 rounded-md bg-gray-100 flex items-center justify-center font-semibold text-[10px] text-gray-500 shadow-sm"><TbDownload size={14} /></div> Export
          </button>
          <button onClick={() => window.print()} className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 rounded-xl text-[13px] font-bold text-gray-600 hover:bg-gray-50 transition-all active:scale-95">
            <div className="w-5 h-5 rounded-md bg-gray-100 flex items-center justify-center font-semibold text-[10px] text-gray-500 shadow-sm"><TbPrinter size={14} /></div> Print
          </button>
          <button onClick={() => setProcessedData(summaryRows)} className="flex items-center gap-2 px-5 py-2 bg-orange-500 hover:bg-orange-600 text-white rounded-xl text-[13px] font-bold border border-orange-600 transition-all active:scale-95">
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
            <div className="space-y-2"><label className={labelCls}>จากวันที่</label><input type="date" value={filters.date_from} onChange={(e) => setFilters(p => ({ ...p, date_from: e.target.value }))} className={inputCls} /></div>
            <div className="space-y-2"><label className={labelCls}>ถึงวันที่</label><input type="date" value={filters.date_to} onChange={(e) => setFilters(p => ({ ...p, date_to: e.target.value }))} className={inputCls} /></div>

            {/* Row 2 */}
            <LookupInput label="สถานที่รับรถ" value={filters.receive_status_name} onClick={() => setModal('receive_status', true)} />
            <LookupInput label="เจ้าหนี้" value={filters.creditor_name} onClick={() => setModal('creditor', true)} />

            {/* Row 3 */}
            <LookupInput label="ยี่ห้อ" value={filters.brand_name} onClick={() => setModal('brand', true)} />
            <LookupInput label="ประเภทสินค้า" value={filters.product_type_name} onClick={() => setModal('product_type', true)} />

            {/* Row 4 */}
            <LookupInput label="แบบ" value={filters.type_code_name} onClick={() => setModal('type_code', true)} />
            <LookupInput label="รุ่น" value={filters.model_name} onClick={() => setModal('model', true)} />

            {/* Row 5 */}
            <div className="space-y-2"><label className={labelCls}>ขนาด {'>='}</label><input type="number" value={filters.engine_size_min} onChange={(e) => setFilters(p => ({ ...p, engine_size_min: e.target.value }))} className={inputCls} min="0" /></div>
            <LookupInput label="สี" value={filters.color_name} onClick={() => setModal('color', true)} />

            {/* Row 6 */}
            <div />
            <LookupInput label="สถานที่เก็บ" value={filters.storage_status_name} onClick={() => setModal('storage_status', true)} />

            {/* Row 7 */}
            <div />
            <LookupInput label="คลังที่รับรถ" value={filters.warehouse_name} onClick={() => setModal('warehouse', true)} />
          </div>


          {/* Result Table */}
          {processedData.length > 0 && (
            <section className="bg-white rounded-[24px] border border-gray-100 overflow-hidden mt-4 print-section shadow-sm">
              <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between bg-gray-50/30">
                <span className="text-[13px] font-bold text-gray-700">ผลลัพธ์รายงาน (ตามเจ้าหนี้)</span>
                <span className="px-3 py-1 bg-indigo-50 text-indigo-700 border border-indigo-100 rounded-lg text-[12px] font-bold">{processedData.length} เจ้าหนี้ | {processedData.reduce((s, r) => s + r.count, 0)} คัน</span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-gray-50/50 text-gray-400 text-[11px] font-bold uppercase tracking-widest border-b border-gray-100">
                    <tr>
                      <th className="px-5 py-4">รหัสเจ้าหนี้</th>
                      <th className="px-5 py-4">ชื่อเจ้าหนี้</th>
                      <th className="px-5 py-4 text-center">จำนวนคัน</th>
                      <th className="px-5 py-4 text-right">ยอดรวม (บาท)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {processedData.map((row) => (
                      <tr key={row.creditor_code} className="hover:bg-gray-50/50 transition-colors">
                        <td className="px-5 py-3.5 font-mono text-[12px] font-bold text-indigo-700">{row.creditor_code}</td>
                        <td className="px-5 py-3.5 text-[13px] font-bold text-gray-700">{row.creditor_name}</td>
                        <td className="px-5 py-3.5 text-center font-bold text-gray-800">{row.count}</td>
                        <td className="px-5 py-3.5 text-right font-bold text-gray-900 tabular-nums">{row.total.toLocaleString('th-TH', { minimumFractionDigits: 2 })}</td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot className="bg-gray-50 border-t border-gray-100">
                    <tr>
                      <td colSpan={2} className="px-5 py-3.5 text-right text-[13px] font-bold text-gray-500">รวมทั้งหมด</td>
                      <td className="px-5 py-3.5 text-center font-bold text-gray-900">{processedData.reduce((s, r) => s + r.count, 0)}</td>
                      <td className="px-5 py-3.5 text-right text-[14px] font-bold text-indigo-700 tabular-nums">{processedData.reduce((s, r) => s + r.total, 0).toLocaleString('th-TH', { minimumFractionDigits: 2 })}</td>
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

          {/* สถานะสินค้า (ใหม่/เก่า/ทั้งหมด) */}
          <div className="space-y-2">
            <label className="text-[11px] font-bold text-gray-400 uppercase tracking-widest">สถานะสินค้า</label>
            <div className="space-y-1.5">
              {stockStatusOptions.map(({ val, label }) => (
                <button key={val} onClick={() => setStockStatus(val)} className={`w-full text-left px-4 py-3 rounded-xl text-[14px] font-bold transition-all ${stockStatus === val ? 'bg-indigo-600 text-white shadow-md shadow-indigo-200' : 'text-gray-600 hover:bg-gray-50'}`}>{label}</button>
              ))}
            </div>
          </div>

          <div className="bg-emerald-50/60 rounded-2xl border border-emerald-100 p-4 space-y-1">
            <div className="flex items-center gap-2 text-emerald-600"><TbUser size={16} /><span className="text-[11px] font-bold uppercase tracking-widest">เจ้าหน้าที่ผู้ออกรายงาน</span></div>
            <p className="text-[13px] font-bold text-emerald-800">{userName}</p>
          </div>

          {summaryRows.length > 0 && (
            <div className="space-y-2">
              <label className="text-[11px] font-bold text-gray-400 uppercase tracking-widest">สรุปผล</label>
              <div className="bg-gray-50 rounded-2xl border border-gray-100 p-4 space-y-3 shadow-inner">
                <div className="flex justify-between items-center">
                  <span className="text-[12px] font-bold text-gray-400">เจ้าหนี้</span>
                  <span className="text-[14px] font-bold text-gray-900">{summaryRows.length} ราย</span>
                </div>
                <div className="w-full h-px bg-gray-100" />
                <div className="flex justify-between items-center">
                  <span className="text-[12px] font-bold text-gray-400">จำนวนรถรวม</span>
                  <span className="text-[14px] font-bold text-indigo-600">{grandCount} คัน</span>
                </div>
                <div className="w-full h-px bg-gray-100" />
                <div className="flex justify-between items-center">
                  <span className="text-[12px] font-bold text-gray-400">รวมราคาทุน</span>
                  <span className="text-[13px] font-bold text-indigo-700 tabular-nums">
                    {grandTotal.toLocaleString('th-TH', { minimumFractionDigits: 2 })}
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Lookup Modals */}
      <LookupModal open={modals.receive_status} title="เลือกสถานที่รับรถ" columns={[{ key: 'branch_code', label: 'รหัส' }, { key: 'branch_name', label: 'ชื่อสาขา' }]} data={branches} onClose={() => setModal('receive_status', false)} onSelect={(s) => { setFilters(p => ({ ...p, receive_status: String(s.branch_id), receive_status_name: String(s.branch_name) })); setModal('receive_status', false); }} />
      <LookupModal open={modals.creditor} title="เลือกเจ้าหนี้" columns={[{ key: 'supplier_id', label: 'รหัส' }, { key: 'creditor_name', label: 'ชื่อเจ้าหนี้' }]} data={Array.from(new Map(items.map(i => [i.supplier_id, { supplier_id: i.supplier_id, creditor_name: i.creditor_name }])).values())} onClose={() => setModal('creditor', false)} onSelect={(c) => { setFilters(p => ({ ...p, creditor_code: String(c.supplier_id), creditor_name: String(c.creditor_name) })); setModal('creditor', false); }} />
      <LookupModal open={modals.brand} title="เลือกยี่ห้อ" columns={[{ key: 'brand_code', label: 'รหัส' }, { key: 'brand_name', label: 'ยี่ห้อ' }]} data={brands} onClose={() => setModal('brand', false)} onSelect={(b) => { setFilters(p => ({ ...p, brand: String(b.brand_id), brand_name: String(b.brand_name) })); setModal('brand', false); }} />
      <LookupModal open={modals.product_type} title="เลือกประเภทสินค้า" columns={[{ key: 'code', label: 'รหัส' }, { key: 'name', label: 'ประเภท' }]} data={[]} onClose={() => setModal('product_type', false)} onSelect={(t) => { setFilters(p => ({ ...p, product_type: String(t.code), product_type_name: String(t.name) })); setModal('product_type', false); }} />
      <LookupModal open={modals.type_code} title="เลือกแบบ" columns={[{ key: 'code', label: 'รหัส' }, { key: 'name', label: 'ชื่อแบบ' }]} data={[]} onClose={() => setModal('type_code', false)} onSelect={(t) => { setFilters(p => ({ ...p, type_code: String(t.code), type_code_name: String(t.name) })); setModal('type_code', false); }} />
      <LookupModal open={modals.model} title="เลือกรุ่น" columns={[{ key: 'model_code', label: 'รหัส' }, { key: 'model_name', label: 'ชื่อรุ่น' }]} data={models.filter(m => !filters.brand || m.brand_id === Number(filters.brand))} onClose={() => setModal('model', false)} onSelect={(m) => { setFilters(p => ({ ...p, model: String(m.model_id), model_name: String(m.model_name) })); setModal('model', false); }} />
      <LookupModal open={modals.color} title="เลือกสี" columns={[{ key: 'color_code', label: 'รหัส' }, { key: 'color_name', label: 'ชื่อสี' }]} data={colors} onClose={() => setModal('color', false)} onSelect={(c) => { setFilters(p => ({ ...p, color: String(c.color_id), color_name: String(c.color_name) })); setModal('color', false); }} />
      <LookupModal open={modals.storage_status} title="เลือกสถานที่เก็บ" columns={[{ key: 'code', label: 'รหัส' }, { key: 'name', label: 'สถานะ' }]} data={[]} onClose={() => setModal('storage_status', false)} onSelect={(s) => { setFilters(p => ({ ...p, storage_status: String(s.code), storage_status_name: String(s.name) })); setModal('storage_status', false); }} />
      <LookupModal open={modals.warehouse} title="เลือกคลังที่รับรถ" columns={[{ key: 'warehouse_code', label: 'รหัส' }, { key: 'warehouse_name', label: 'ชื่อคลัง' }]} data={warehouses} onClose={() => setModal('warehouse', false)} onSelect={(w) => { setFilters(p => ({ ...p, warehouse_id: String(w.warehouse_id), warehouse_name: String(w.warehouse_name) })); setModal('warehouse', false); }} />
      
      <ScrollToTop containerRef={scrollRef} />
    </div>
  );
};

export default ReportReceiveSummaryPage;
