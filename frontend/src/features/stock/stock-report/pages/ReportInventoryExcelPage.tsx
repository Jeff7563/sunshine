import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { exportRawToExcel } from '../../utils/excelUtils';
import { FaArrowLeft } from 'react-icons/fa6';
import { TbFilter, TbUser, TbCopy, TbTableExport } from 'react-icons/tb';
import { useStockReceive } from '../../stock-receive/hooks/useStockReceive';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { LookupModal, ScrollToTop } from '../../components';
import { useRef } from 'react';

type ProductStatus = 'new' | 'used' | 'all';

const ReportInventoryExcelPage = () => {
  const navigate = useNavigate();
  const { items } = useStockReceive();
  const auth = useAuth();
  const userName = (auth?.account as any)?.display_name || 'แอดมินระบบ (Administrator)';

  const [filters, setFilters] = useState({
    storage_status: '', storage_status_name: '',
    date_as_of: new Date().toISOString().split('T')[0],
    product_type: '', product_type_name: '',
    brand: '', brand_name: '',
    model: '', model_name: '',
    type_code: '', type_code_name: '',
    color: '', color_name: '',
    engine_size_min: '0',
  });

  const [productStatus, setProductStatus] = useState<ProductStatus>('all');
  const [includeReserved, setIncludeReserved] = useState<boolean>(false);

  const [modals, setModals] = useState({
    storage_status: false, product_type: false, brand: false, model: false, type_code: false, color: false
  });
  const setModal = (key: keyof typeof modals, val: boolean) => setModals((p) => ({ ...p, [key]: val }));

  // Simulate flattening items for count
  const allVehicles = items.flatMap(item => item.vehicles.map(v => ({
    ...v,
    receive_date: item.receive_date,
    receive_id: item.receive_id,
  }))).filter(v => {
    if (filters.date_as_of && v.receive_date > filters.date_as_of) return false;
    if (filters.brand_name && !v.brand?.toLowerCase().includes(filters.brand_name.toLowerCase())) return false;
    if (filters.model_name && !v.model_desc?.toLowerCase().includes(filters.model_name.toLowerCase())) return false;
    if (filters.color_name && !v.color?.toLowerCase().includes(filters.color_name.toLowerCase())) return false;
    if (filters.engine_size_min && parseFloat(filters.engine_size_min) > 0) {
      const sizeMatch = v.model_desc?.match(/\d+/);
      if (sizeMatch && parseInt(sizeMatch[0]) < parseInt(filters.engine_size_min)) return false;
    }
    // Simulation: all items are new and not reserved in mock, but we structure logic here
    if (productStatus !== 'all') {
      // Mock condition, suppose we have `condition` field
      // if (v.condition !== productStatus) return false;
    }
    if (!includeReserved) {
      // Mock condition: exclude reserved vehicles
      // if (v.is_reserved) return false;
    }
    return true;
  });

  const inputCls = 'w-full px-4 py-3 rounded-xl border border-slate-200 text-[14px] font-semibold text-slate-900 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 outline-none bg-white transition-all';
  const labelCls = 'text-[13px] font-semibold text-slate-700 leading-tight';

  const LookupInput = ({ label, value, onClick }: { label: string; value: string; onClick: () => void }) => (
    <div className="space-y-2">
      <label className={labelCls}>{label}</label>
      <div className="relative">
        <input readOnly value={value} placeholder="-- ทั้งหมด --" onClick={onClick} className={`${inputCls} cursor-pointer pr-10`} />
        <TbCopy size={18} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-300" />
      </div>
    </div>
  );

  return (
    <div className="animate-in fade-in duration-500 flex flex-col h-full bg-white overflow-hidden">
      {/* Top Bar */}
      <div className="shrink-0 px-8 py-4 border-b border-slate-100 flex items-center justify-between gap-4 bg-white">
        <div className="flex items-center gap-3">
          <button onClick={() => navigate('/stock/report')} className="p-2 rounded-xl bg-slate-50 hover:bg-slate-100 text-slate-500 border border-slate-100 transition-all active:scale-95"><FaArrowLeft size={15} /></button>
          <div className="flex items-center gap-3">
            <div className="p-2 bg-emerald-600 text-white rounded-xl"><TbTableExport size={20} /></div>
            <h1 className="text-[18px] font-bold text-slate-900 tracking-tight">รายงานสินค้าคงเหลือ ณ วันที่ (Excel)</h1>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex gap-0 overflow-hidden">
        {/* Left: Form */}
        <div ref={scrollRef} className="flex-1 overflow-y-auto p-8 border-r border-slate-100 flex flex-col">
          
          <div className="grid grid-cols-2 gap-5 flex-1 content-start">
            <LookupInput label="สถานที่เก็บ" value={filters.storage_status_name} onClick={() => setModal('storage_status', true)} />
            <div className="space-y-2"><label className={labelCls}>ณ วันที่</label><input type="date" value={filters.date_as_of} onChange={(e) => setFilters(p => ({ ...p, date_as_of: e.target.value }))} className={inputCls} /></div>

            <LookupInput label="ประเภทสินค้า" value={filters.product_type_name} onClick={() => setModal('product_type', true)} />
            <LookupInput label="ยี่ห้อ" value={filters.brand_name} onClick={() => setModal('brand', true)} />

            <LookupInput label="รุ่น" value={filters.model_name} onClick={() => setModal('model', true)} />
            <LookupInput label="แบบ" value={filters.type_code_name} onClick={() => setModal('type_code', true)} />

            <LookupInput label="สี" value={filters.color_name} onClick={() => setModal('color', true)} />
            <div className="space-y-2"><label className={labelCls}>ขนาด {'>='}</label><input type="number" value={filters.engine_size_min} onChange={(e) => setFilters(p => ({ ...p, engine_size_min: e.target.value }))} className={inputCls} min="0" /></div>
          </div>

          {/* Buttons Row */}
          <div className="flex gap-4 justify-center items-center pt-8 mt-8 border-t border-slate-50">
            <button onClick={() => exportRawToExcel(allVehicles, 'InventoryExcelReport.xlsx')} className="flex items-center justify-center gap-2 px-10 py-3.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-[14px] font-bold border border-emerald-700 transition-all active:scale-95 shadow-sm shadow-emerald-600/20"><TbTableExport size={18} /> Export Excel</button>
            <button onClick={() => navigate('/stock/report')} className="flex items-center justify-center gap-2 px-10 py-3.5 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded-xl text-[14px] font-bold border border-rose-200 transition-all active:scale-95">Close</button>
          </div>
        </div>

        {/* Right: Filter Panel */}
        <div className="w-[280px] shrink-0 overflow-y-auto p-6 space-y-6 bg-white border-l border-slate-100">
          <div className="flex items-center gap-2"><TbFilter size={18} className="text-slate-400" /><h3 className="text-[14px] font-bold text-slate-700">ตัวกรองข้อมูล</h3></div>
          
          <div className="space-y-2">
            <label className="text-[11px] font-bold text-slate-400 uppercase tracking-widest">สถานะสินค้า</label>
            <div className="space-y-1.5">
              {[
                { val: 'all', label: 'ทั้งหมด' },
                { val: 'new', label: 'ใหม่' },
                { val: 'used', label: 'เก่า' }
              ].map(({ val, label }) => (
                <button key={val} onClick={() => setProductStatus(val as ProductStatus)} className={`w-full text-left px-4 py-3 rounded-xl text-[14px] font-bold transition-all ${productStatus === val ? 'bg-emerald-600 text-white' : 'text-slate-600 hover:bg-slate-50'}`}>{label}</button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-[11px] font-bold text-slate-400 uppercase tracking-widest">ข้อมูลรายงาน</label>
            <div className="space-y-1.5">
              {[
                { val: false, label: 'ไม่รวมรถจอง' },
                { val: true, label: 'รวมรถจอง' }
              ].map(({ val, label }) => (
                <button key={String(val)} onClick={() => setIncludeReserved(val)} className={`w-full text-left px-4 py-3 rounded-xl text-[14px] font-bold transition-all ${includeReserved === val ? 'bg-emerald-600 text-white' : 'text-slate-600 hover:bg-slate-50'}`}>{label}</button>
              ))}
            </div>
          </div>
          <div className="bg-emerald-50/60 rounded-2xl border border-emerald-100 p-4 space-y-1">
            <div className="flex items-center gap-2 text-emerald-600"><TbUser size={16} /><span className="text-[11px] font-bold uppercase tracking-widest">เจ้าหน้าที่ผู้ออกรายงาน</span></div>
            <p className="text-[13px] font-bold text-emerald-800">{userName}</p>
          </div>
          
          <div className="space-y-2">
            <label className="text-[11px] font-bold text-slate-400 uppercase tracking-widest">คาดการณ์ผลลัพธ์</label>
            <div className="bg-slate-50 rounded-2xl border border-slate-100 p-4 space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-[12px] font-bold text-slate-400">สินค้าคงเหลือ</span>
                <span className="text-[14px] font-bold text-emerald-600">{allVehicles.length} คัน</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Lookup Modals */}
      <LookupModal open={modals.storage_status} title="เลือกสถานที่เก็บ" columns={[{ key: 'code', label: 'รหัส' }, { key: 'name', label: 'สถานที่เก็บ' }]} data={[]} onClose={() => setModal('storage_status', false)} onSelect={(s) => { setFilters(p => ({ ...p, storage_status: String(s.code), storage_status_name: String(s.name) })); setModal('storage_status', false); }} />
      <LookupModal open={modals.product_type} title="เลือกประเภทสินค้า" columns={[{ key: 'code', label: 'รหัส' }, { key: 'name', label: 'ประเภท' }]} data={[]} onClose={() => setModal('product_type', false)} onSelect={(t) => { setFilters(p => ({ ...p, product_type: String(t.code), product_type_name: String(t.name) })); setModal('product_type', false); }} />
      <LookupModal open={modals.brand} title="เลือกยี่ห้อ" columns={[{ key: 'code', label: 'รหัส' }, { key: 'name', label: 'ยี่ห้อ' }]} data={[]} onClose={() => setModal('brand', false)} onSelect={(b) => { setFilters(p => ({ ...p, brand: String(b.code), brand_name: String(b.name) })); setModal('brand', false); }} />
      <LookupModal open={modals.model} title="เลือกรุ่น" columns={[{ key: 'code', label: 'รหัส' }, { key: 'name', label: 'รุ่น' }]} data={[]} onClose={() => setModal('model', false)} onSelect={(m) => { setFilters(p => ({ ...p, model: String(m.code), model_name: String(m.name) })); setModal('model', false); }} />
      <LookupModal open={modals.type_code} title="เลือกแบบ" columns={[{ key: 'code', label: 'รหัส' }, { key: 'name', label: 'แบบ' }]} data={[]} onClose={() => setModal('type_code', false)} onSelect={(t) => { setFilters(p => ({ ...p, type_code: String(t.code), type_code_name: String(t.name) })); setModal('type_code', false); }} />
      <LookupModal open={modals.color} title="เลือกสี" columns={[{ key: 'code', label: 'รหัส' }, { key: 'name', label: 'สี' }]} data={[]} onClose={() => setModal('color', false)} onSelect={(c) => { setFilters(p => ({ ...p, color: String(c.code), color_name: String(c.name) })); setModal('color', false); }} />
      <ScrollToTop containerRef={scrollRef} />
    </div>
  );
};

export default ReportInventoryExcelPage;
