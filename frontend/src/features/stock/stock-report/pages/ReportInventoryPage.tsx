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

  const {
    currentPage, pageSize, paginatedItems: paginatedResults, totalItems: totalResults,
    setCurrentPage, setPageSize,
  } = usePagination(processedData);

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
    <div className="flex flex-col h-full bg-white overflow-hidden">
      {/* Top Bar */}
      <div className="sticky top-0 z-50 backdrop-blur-md bg-white/95 px-8 py-4 border-b border-gray-100 flex items-center justify-between gap-4 shrink-0 relative shadow-sm">
        <div className="flex-1 flex items-center gap-3">
          <button onClick={() => navigate('/stock/report')} className="p-2.5 bg-gray-50 hover:bg-gray-200 text-gray-500 rounded-xl transition-all  border border-gray-100 shadow-inner"><FaArrowLeft size={16} /></button>
          <PageHeader icon={TbChartBar} title="รายงานสินค้าคงเหลือ(รถ) เพื่อเช็คสต๊อค" breadcrumbs={[{ label: 'Stock' }, { label: 'Report' }, { label: 'Inventory', active: true }]} />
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
          <button onClick={() => exportRawToExcel(allVehicles, 'InventoryReport.xlsx')} className="flex items-center gap-2 px-6 py-2.5 bg-white border-2 border-gray-200 rounded-xl text-[13px] font-bold text-gray-600 hover:bg-gray-50 transition-all  shadow-sm">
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



          {/* Result Table Section */}
          {processedData.length > 0 && (
            <div className="bg-white rounded-[2.5rem] border border-gray-100 overflow-hidden mt-8 print-section shadow-sm transition-all hover:shadow-xl hover:shadow-gray-200/30">
              <div className="bg-gray-950 px-10 py-6 flex items-center justify-between border-b-2 border-orange-500 relative">
                  <div className="flex items-center gap-5 text-white">
                    <div className="p-2.5 bg-gray-900 border border-gray-800 rounded-xl text-orange-500 shadow-inner"><TbChartBar size={24} /></div>
                    <div>
                        <h3 className="text-[16px] font-bold tracking-tight uppercase">ผลลัพธ์รายงานสินค้าคงเหลือ <span className="text-gray-500 font-medium ml-2 opacity-60">Result Output</span></h3>
                        <p className="text-[10px] font-bold text-orange-500 mt-0.5 uppercase tracking-[0.2em] leading-none">Total: {processedData.length} รายการ</p>
                    </div>
                  </div>
                  <div className="px-5 py-2 bg-orange-500/10 rounded-full border border-orange-500/20 backdrop-blur-md">
                    <span className="text-[10px] text-orange-500 font-bold uppercase tracking-[0.2em] whitespace-nowrap">V4 Premium Report View</span>
                  </div>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse min-w-[1000px]">
                  <thead>
                    <tr className="bg-gray-50/80 text-[10px] font-bold text-gray-400 uppercase tracking-[0.2em] border-b border-gray-100">
                      <th className="px-10 py-4 w-16">#</th>
                      <th className="px-6 py-4">เลขตัวถัง (VIN)</th>
                      <th className="px-6 py-4">ยี่ห้อ / รุ่น / สีรถ</th>
                      <th className="px-6 py-4">คลังสินค้า</th>
                      <th className="px-6 py-4 text-center">สถานะ</th>
                      <th className="px-10 py-4 text-center">อายุสต็อก (วัน)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50 uppercase tracking-tight">
                    {paginatedResults.map((v, i) => (
                      <tr key={`${v.chassis_no}-${i}`} className="hover:bg-orange-50/20 transition-all border-b border-gray-50 last:border-0 group">
                        <td className="px-10 py-6 text-[11px] font-bold text-gray-300 group-hover:text-orange-500 transition-colors">{(currentPage - 1) * pageSize + i + 1}</td>
                        <td className="px-6 py-6 font-mono text-[14px] font-bold text-gray-950 tracking-tight">{v.chassis_no}</td>
                        <td className="px-6 py-6">
                          <div className="flex flex-col">
                            <span className="text-[14px] font-bold text-orange-600 uppercase tracking-tight leading-none mb-1">{v.brand} {v.model_desc}</span>
                            <span className="text-[11px] font-bold text-gray-400 uppercase tracking-widest">{v.color}</span>
                          </div>
                        </td>
                        <td className="px-6 py-6 text-[13px] font-bold text-gray-700">{v.warehouse_name || '-'}</td>
                        <td className="px-6 py-6 text-center">
                          {v.stock_status ? (
                             <span className="px-3 py-1 rounded-lg text-[10px] font-bold bg-gray-950 text-orange-500 border border-gray-800 uppercase tracking-widest shadow-md">
                               {v.stock_status}
                             </span>
                          ) : '-'}
                        </td>
                        <td className="px-10 py-6 text-center">{agingBadge(v.aging_days)}</td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot className="bg-gray-50/80 border-t-2 border-gray-100">
                    <tr>
                      <td colSpan={6} className="px-10 py-6 text-right">
                        <span className="text-[12px] font-bold text-gray-400 uppercase tracking-widest mr-4">Summary:</span>
                        <span className="text-[20px] font-bold text-orange-600 tracking-tighter uppercase">{processedData.length} Units</span>
                      </td>
                    </tr>
                  </tfoot>
                </table>
              </div>
              <Pagination
                currentPage={currentPage}
                totalItems={totalResults}
                pageSize={pageSize}
                onPageChange={setCurrentPage}
                onPageSizeChange={setPageSize}
              />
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
                { val: 'by_receive_date', label: 'วันที่รับสินค้า' },
                { val: 'by_product_group', label: 'กลุ่มสินค้า' }
              ].map(({ val, label }) => (
                <button key={val} onClick={() => setSortOrder(val as SortOrder)} className={`w-full text-left px-5 py-3 rounded-xl text-[13px] font-bold transition-all border-2 ${sortOrder === val ? 'bg-gray-950 text-orange-500 border-gray-800 shadow-xl shadow-gray-200' : 'bg-white text-gray-500 border-gray-100 hover:border-orange-200 hover:text-orange-600'}`}>{label}</button>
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

          {/* สถานะสินค้า */}
          <div className="space-y-3">
            <label className="text-[10px] font-bold text-gray-400 uppercase tracking-[0.2em] ml-1">สถานะสินค้า</label>
            <div className="grid grid-cols-1 gap-2">
              {stockStatusOptions.map(({ val, label }) => (
                <button key={val} onClick={() => setStockStatus(val)} className={`w-full text-left px-5 py-3 rounded-xl text-[13px] font-bold transition-all border-2 ${stockStatus === val ? 'bg-orange-500 text-white border-orange-400 shadow-xl shadow-orange-100' : 'bg-white text-gray-500 border-gray-100 hover:border-orange-200 hover:text-orange-600'}`}>{label}</button>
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
