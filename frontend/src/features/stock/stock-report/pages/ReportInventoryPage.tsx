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

type SortOrder = 'by_model_type_color' | 'by_chassis' | 'by_receive_date' | 'by_product_group';
type StockStatusFilter = 'all' | 'new' | 'used';
type PrintType = 'horizontal' | 'vertical';

const ReportInventoryPage = () => {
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
    date_as_of: new Date().toISOString().split('T')[0],
    brand: '', brand_name: '',
    model: '', model_name: '',
    type_code: '', type_code_name: '',
    warehouse_id: '', warehouse_name: '',
    color: '', color_name: '',
    engine_size_min: '0',
    storage_status: '', storage_status_name: '',
    product_type: '', product_type_name: '',
    creditor_code: '', creditor_name: '',
  });


  const [sortOrder, setSortOrder] = useState<SortOrder>('by_model_type_color');
  const [stockStatus, setStockStatus] = useState<StockStatusFilter>('all');
  const [printType, setPrintType] = useState<PrintType>('horizontal');

  const [modals, setModals] = useState({
    brand: false, model: false, type_code: false, warehouse: false,
    color: false, storage_status: false, product_type: false, creditor: false
  });
  const setModal = (key: keyof typeof modals, val: boolean) => setModals((p) => ({ ...p, [key]: val }));

  const allVehicles = items
    .flatMap((item) => item.vehicles.map((v) => ({
      ...v, receive_id: item.receive_id, receive_date: item.receive_date,
      creditor_name: item.creditor_name, creditor_code: item.supplier_id,
      warehouse_name: item.warehouse_name,
      aging_days: Math.floor((new Date(filters.date_as_of || new Date()).getTime() - new Date(item.receive_date).getTime()) / (1000 * 60 * 60 * 24)),
    })))
    .filter((v) => {
      if (v.receive_date > (filters.date_as_of || '')) return false;
      if (filters.brand && !v.brand?.toLowerCase().includes(filters.brand.toLowerCase())) return false;
      if (filters.model && !v.model_desc?.toLowerCase().includes(filters.model.toLowerCase())) return false;
      if (filters.color && !v.color?.toLowerCase().includes(filters.color.toLowerCase())) return false;
      if (filters.creditor_code && !v.creditor_code?.includes(filters.creditor_code)) return false;
      return true;
    })
    .sort((a, b) => {
      if (sortOrder === 'by_chassis') return (a.chassis_no ?? '').localeCompare(b.chassis_no ?? '');
      if (sortOrder === 'by_receive_date') return (a.receive_date ?? '').localeCompare(b.receive_date ?? '');
      const am = `${a.brand} ${a.model_desc} ${a.color}`;
      const bm = `${b.brand} ${b.model_desc} ${b.color}`;
      return am.localeCompare(bm);
    });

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

  const agingBadge = (days: number) => {
    if (isNaN(days)) return '-';
    if (days > 180) return <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-rose-50 text-rose-600 border border-rose-100">{days} วัน</span>;
    if (days > 90) return <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-amber-50 text-amber-600 border border-amber-100">{days} วัน</span>;
    return <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-600 border border-emerald-100">{days} วัน</span>;
  };

  return (
    <div className="animate-in fade-in duration-500 flex flex-col h-full bg-white overflow-hidden">
      {/* Top Bar */}
      <div className="shrink-0 px-8 py-4 border-b border-gray-100 flex items-center justify-between gap-4 bg-white">
        <div className="flex items-center gap-3">
          <button onClick={() => navigate('/stock/report')} className="p-2.5 bg-gray-50 hover:bg-gray-200 text-gray-500 rounded-xl transition-all active:scale-90"><FaArrowLeft size={16} /></button>
          <div className="flex items-center gap-3">
            <PageHeader icon={TbReportAnalytics} title="รายงานสินค้าคงเหลือ(รถ) เพื่อเช็คสต๊อค" breadcrumbs={[{ label: 'Stock' }, { label: 'Report' }, { label: 'Inventory', active: true }]} />
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => exportRawToExcel(allVehicles, 'InventoryReport.xlsx')} className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 rounded-xl text-[13px] font-bold text-gray-600 hover:bg-gray-50 transition-all active:scale-95">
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
            <div className="space-y-2"><label className={labelCls}>ณ วันที่</label><input type="date" value={filters.date_as_of} onChange={(e) => setFilters((p) => ({ ...p, date_as_of: e.target.value }))} className={inputCls} /></div>
            <LookupInput label="สี" value={filters.color_name} onClick={() => setModal('color', true)} />

            {/* Row 2 */}
            <LookupInput label="ยี่ห้อ" value={filters.brand_name} onClick={() => setModal('brand', true)} />
            <div className="space-y-2">
              <label className={labelCls}>ขนาด {'>='}</label>
              <input type="number" value={filters.engine_size_min} onChange={(e) => setFilters((p) => ({ ...p, engine_size_min: e.target.value }))} className={inputCls} min="0" />
            </div>

            {/* Row 3 */}
            <LookupInput label="รุ่น" value={filters.model_name} onClick={() => setModal('model', true)} />
            <LookupInput label="สถานที่เก็บ" value={filters.storage_status_name} onClick={() => setModal('storage_status', true)} />

            {/* Row 4 */}
            <LookupInput label="แบบ" value={filters.type_code_name} onClick={() => setModal('type_code', true)} />
            <LookupInput label="ประเภทสินค้า" value={filters.product_type_name} onClick={() => setModal('product_type', true)} />

            {/* Row 5 */}
            <LookupInput label="คลังที่เก็บ" value={filters.warehouse_name} onClick={() => setModal('warehouse', true)} />
            <div className="space-y-2">
              <LookupInput label="เจ้าหนี้" value={filters.creditor_name} onClick={() => setModal('creditor', true)} />
            </div>
          </div>



          {/* Result Table */}
          {processedData.length > 0 && (
            <section className="bg-white rounded-[24px] border border-gray-100 overflow-hidden mt-4 print-section shadow-sm">
              <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between bg-gray-50/30">
                <span className="text-[13px] font-bold text-gray-700">ผลลัพธ์รายงาน</span>
                <span className="px-3 py-1 bg-indigo-50 text-indigo-700 border border-indigo-100 rounded-lg text-[12px] font-bold">{processedData.length} รายการ</span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead className="bg-gray-50/50 text-gray-400 text-[11px] font-bold uppercase tracking-widest border-b border-gray-100">
                    <tr>
                      <th className="px-5 py-4">#</th>
                      <th className="px-5 py-4">เลขตัวถัง</th>
                      <th className="px-5 py-4">ยี่ห้อ / รุ่น / สี</th>
                      <th className="px-5 py-4">คลังสินค้า</th>
                      <th className="px-5 py-4 text-center">สถานะ</th>
                      <th className="px-5 py-4 text-center">อายุสต็อก (วัน)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {processedData.map((v, i) => (
                      <tr key={`${v.chassis_no}-${i}`} className="hover:bg-gray-50/50 transition-colors">
                        <td className="px-5 py-3.5 text-[11px] font-bold text-gray-300">{i + 1}</td>
                        <td className="px-5 py-3.5 font-mono text-[12px] font-bold text-gray-800">{v.chassis_no}</td>
                        <td className="px-5 py-3.5">
                          <div className="flex flex-col">
                            <span className="text-[13px] font-bold text-gray-800">{v.brand} {v.model_desc}</span>
                            <span className="text-[11px] font-bold text-gray-400 uppercase tracking-widest">{v.color}</span>
                          </div>
                        </td>
                        <td className="px-5 py-3.5 text-[13px] font-bold text-gray-700">{v.warehouse_name || '-'}</td>
                        <td className="px-5 py-3.5 text-center">
                          {v.stock_status ? <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-50 text-blue-600 border border-blue-100 uppercase">{v.stock_status}</span> : '-'}
                        </td>
                        <td className="px-5 py-3.5 text-center">{agingBadge(v.aging_days)}</td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot className="bg-gray-50 border-t border-gray-100">
                    <tr>
                      <td colSpan={6} className="px-5 py-3.5 text-right text-[13px] font-bold text-gray-500">รวมทั้งหมด {processedData.length} คัน</td>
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

          {/* การเรียงรายงาน */}
          <div className="space-y-2">
            <label className="text-[11px] font-bold text-gray-400 uppercase tracking-widest">การเรียงรายงาน</label>
            <div className="space-y-1.5">
              {[
                { val: 'by_receive_date', label: 'ตามวันที่รับสินค้า' },
                { val: 'by_product_group', label: 'ตามกลุ่มสินค้า' }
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

          {allVehicles.length > 0 && (
            <div className="space-y-2">
              <label className="text-[11px] font-bold text-gray-400 uppercase tracking-widest">สรุปผล</label>
              <div className="bg-gray-50 rounded-2xl border border-gray-100 p-4 space-y-3 shadow-inner">
                <div className="flex justify-between items-center">
                  <span className="text-[12px] font-bold text-gray-400">จำนวนรายการ</span>
                  <span className="text-[14px] font-bold text-gray-900">{allVehicles.length} คัน</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Lookup Modals */}
      <LookupModal open={modals.brand} title="เลือกยี่ห้อ" columns={[{ key: 'brand_code', label: 'รหัส' }, { key: 'brand_name', label: 'ยี่ห้อ' }]} data={brands} onClose={() => setModal('brand', false)} onSelect={(b) => { setFilters(p => ({ ...p, brand: String(b.brand_id), brand_name: String(b.brand_name) })); setModal('brand', false); }} />
      <LookupModal open={modals.model} title="เลือกรุ่น" columns={[{ key: 'model_code', label: 'รหัส' }, { key: 'model_name', label: 'ชื่อรุ่น' }]} data={models.filter(m => !filters.brand || m.brand_id === Number(filters.brand))} onClose={() => setModal('model', false)} onSelect={(m) => { setFilters(p => ({ ...p, model: String(m.model_id), model_name: String(m.model_name) })); setModal('model', false); }} />
      <LookupModal open={modals.type_code} title="เลือกแบบ" columns={[{ key: 'code', label: 'รหัส' }, { key: 'name', label: 'ชื่อแบบ' }]} data={[]} onClose={() => setModal('type_code', false)} onSelect={(t) => { setFilters(p => ({ ...p, type_code: String(t.code), type_code_name: String(t.name) })); setModal('type_code', false); }} />
      <LookupModal open={modals.warehouse} title="เลือกคลังที่เก็บ" columns={[{ key: 'warehouse_code', label: 'รหัส' }, { key: 'warehouse_name', label: 'ชื่อคลัง' }]} data={warehouses} onClose={() => setModal('warehouse', false)} onSelect={(w) => { setFilters(p => ({ ...p, warehouse_id: String(w.warehouse_id), warehouse_name: String(w.warehouse_name) })); setModal('warehouse', false); }} />
      <LookupModal open={modals.color} title="เลือกสี" columns={[{ key: 'color_code', label: 'รหัส' }, { key: 'color_name', label: 'ชื่อสี' }]} data={colors} onClose={() => setModal('color', false)} onSelect={(c) => { setFilters(p => ({ ...p, color: String(c.color_id), color_name: String(c.color_name) })); setModal('color', false); }} />
      <LookupModal open={modals.storage_status} title="เลือกสถานที่เก็บ" columns={[{ key: 'code', label: 'รหัส' }, { key: 'name', label: 'สถานะ' }]} data={[]} onClose={() => setModal('storage_status', false)} onSelect={(s) => { setFilters(p => ({ ...p, storage_status: String(s.code), storage_status_name: String(s.name) })); setModal('storage_status', false); }} />
      <LookupModal open={modals.product_type} title="เลือกประเภทสินค้า" columns={[{ key: 'code', label: 'รหัส' }, { key: 'name', label: 'ประเภท' }]} data={[]} onClose={() => setModal('product_type', false)} onSelect={(t) => { setFilters(p => ({ ...p, product_type: String(t.code), product_type_name: String(t.name) })); setModal('product_type', false); }} />
      <LookupModal open={modals.creditor} title="เลือกเจ้าหนี้" columns={[{ key: 'supplier_id', label: 'รหัส' }, { key: 'creditor_name', label: 'ชื่อเจ้าหนี้' }]} data={Array.from(new Map(items.map(i => [i.supplier_id, { supplier_id: i.supplier_id, creditor_name: i.creditor_name }])).values())} onClose={() => setModal('creditor', false)} onSelect={(c) => { setFilters(p => ({ ...p, creditor_code: String(c.supplier_id), creditor_name: String(c.creditor_name) })); setModal('creditor', false); }} />
      
      <ScrollToTop containerRef={scrollRef} />
    </div>
  );
};

export default ReportInventoryPage;
