import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { exportRawToExcel } from '@/features/stock/utils/excelUtils';
import { FaArrowLeft } from 'react-icons/fa6';
import { TbFilter, TbUser, TbTableExport, TbFolder } from 'react-icons/tb';
import { useStockReceive } from '../../../pd/stock-receive/hooks/useStockReceive';
import { useSetupBranch } from '../../../../parameters/setup-organization/branch/hooks/useSetupBranch';
import { useSetupProduct } from '@/features/parameters/setup-product';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { LookupModal, PageHeader, ScrollToTop } from '@/components';
import type { Account } from '@/features/auth/types';
<<<<<<< HEAD:frontend/src/features/stock/stock-report/pages/ReportInventoryExcelPage.tsx
import type { StockBranch } from '../../stock-branch/types';
import type { MotorcycleBrand, MotorcycleModel, MotorcycleColor } from '@/features/motorcycles/types';
import { StockReceiveItem, ReceiveVehicleItem } from '../../stock-receive/types';
=======
import { StockReceiveItem, ReceiveVehicleItem } from '../../../pd/stock-receive/types';
>>>>>>> 44f17c4e4a49ce39adba1ae11a3165b483a92c4b:frontend/src/features/stock/st/stock-report/pages/ReportInventoryExcelPage.tsx

type ProductStatus = 'new' | 'used' | 'all';

interface InventoryExcelItem extends ReceiveVehicleItem {
  receive_date: string;
  receive_id: string;
}

const ReportInventoryExcelPage = () => {
  const navigate = useNavigate();
  const scrollRef = useRef<HTMLDivElement>(null);
  const { items } = useStockReceive();
  const { items: branches } = useStockBranch();
  const { brands, models, colors } = useMotorcycleCategories();
  const auth = useAuth();
  const account = auth?.account as Account | null;
  const userName = account ? `${account.acc_fname} ${account.acc_lname}` : 'แอดมินระบบ';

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

  // Flatten items for excel export
  const allVehicles: InventoryExcelItem[] = items.flatMap((item: StockReceiveItem) => item.vehicles.map((v) => ({
    ...v,
    receive_date: item.receive_date,
    receive_id: item.receive_id,
  }))).filter((v: InventoryExcelItem) => {
    if (filters.date_as_of && v.receive_date > filters.date_as_of) return false;
    if (filters.brand_name && !v.brand?.toLowerCase().includes(filters.brand_name.toLowerCase())) return false;
    if (filters.model_name && !v.model_desc.toLowerCase().includes(filters.model_name.toLowerCase())) return false;
    if (filters.color && !v.color?.toLowerCase().includes(filters.color_name.toLowerCase())) return false;
    if (filters.engine_size_min && parseFloat(filters.engine_size_min) > 0) {
      const sizeMatch = v.model_desc?.match(/\d+/);
      if (sizeMatch && parseInt(sizeMatch[0]) < parseInt(filters.engine_size_min)) return false;
    }
    return true;
  });

  const inputCls = 'w-full px-4 py-3 rounded-xl border border-gray-200 text-[14px] font-bold text-gray-950 focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10 outline-none bg-white transition-all shadow-sm group-hover/field:border-orange-300';
  const labelCls = 'text-base font-semibold text-gray-700 ml-1 mb-1';

  const LookupInput = ({ label, value, onClick }: { label: string; value: string; onClick: () => void }) => (
    <div className="flex flex-col group/field">
      <label className={labelCls}>{label}</label>
      <div className="relative flex overflow-hidden rounded-xl border border-gray-200 bg-white transition-all group-hover/field:border-orange-300 focus-within:ring-4 focus-within:ring-orange-500/10 focus-within:border-orange-500">
        <input
          readOnly
          value={value}
          placeholder="-- ทั้งหมด --"
          onClick={onClick}
          className="w-full px-4 py-3 text-[14px] font-bold text-gray-950 outline-none cursor-pointer bg-transparent"
        />
        <button
          onClick={onClick}
          className="px-4 bg-orange-500 text-white flex items-center justify-center hover:bg-orange-600 transition-colors"
        >
          <TbFolder size={20} />
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex flex-col h-full bg-white overflow-hidden">
      {/* Top Bar */}
      <div className="sticky top-0 z-50 backdrop-blur-md bg-white/95 px-8 py-4 border-b border-gray-100 flex items-center justify-between gap-4 shrink-0 relative shadow-sm">
        <div className="flex-1 flex items-center gap-3">
          <button onClick={() => navigate('/stock/report')} className="p-2.5 bg-gray-50 hover:bg-gray-200 text-gray-500 rounded-xl transition-all  border border-gray-100 shadow-inner"><FaArrowLeft size={16} /></button>
          <div className="flex items-baseline gap-4">
            <PageHeader
              icon={TbTableExport}
              title="รายงานสินค้าคงเหลือ"
            />
            <div className="flex items-center gap-2 text-gray-400 border-l border-gray-200 pl-4 h-6 self-center">
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button onClick={() => exportRawToExcel(allVehicles, 'InventoryExcelReport.xlsx')} className="flex items-center gap-3 px-8 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-[13px] font-bold border border-emerald-500 transition-all shadow-emerald-200/50">
            <TbTableExport size={18} /> ส่งออกข้อมูล Excel
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex gap-0 overflow-hidden">
        {/* Left: Form */}
        <div ref={scrollRef} className="flex-1 overflow-y-auto p-8 border-r border-gray-100 flex flex-col">

          <div className="bg-white rounded-[2.5rem] border border-gray-100 p-10 shadow-sm transition-all hover:shadow-xl hover:shadow-gray-200/30">
            <div className="grid grid-cols-2 gap-x-8 gap-y-6">
              <LookupInput label="สถานที่เก็บ" value={filters.storage_status_name} onClick={() => setModal('storage_status', true)} />
              <div className="flex flex-col"><label className={labelCls}>ณ วันที่</label><input type="date" value={filters.date_as_of} onChange={(e) => setFilters(p => ({ ...p, date_as_of: e.target.value }))} className={inputCls} /></div>

              <LookupInput label="ประเภทสินค้า" value={filters.product_type_name} onClick={() => setModal('product_type', true)} />
              <LookupInput label="ยี่ห้อ" value={filters.brand_name} onClick={() => setModal('brand', true)} />

              <LookupInput label="รุ่น" value={filters.model_name} onClick={() => setModal('model', true)} />
              <LookupInput label="แบบ" value={filters.type_code_name} onClick={() => setModal('type_code', true)} />

              <LookupInput label="สี" value={filters.color_name} onClick={() => setModal('color', true)} />
              <div className="flex flex-col"><label className={labelCls}>ขนาดเครื่องยนต์ {'>='}</label><input type="text" inputMode="numeric" value={filters.engine_size_min} onWheel={(e) => e.currentTarget.blur()} onChange={(e) => setFilters(p => ({ ...p, engine_size_min: e.target.value.replace(/[^0-9.]/g, '') }))} className={inputCls} /></div>
            </div>
          </div>

          {/* Alert Panel */}
          <div className="mt-8 p-6 bg-amber-50 rounded-2xl border border-amber-100 flex items-start gap-4">
            <div className="p-2 bg-amber-500 text-white rounded-lg"><TbFilter size={20} /></div>
            <div>
              <h4 className="text-[14px] font-bold text-amber-900">คำแนะนำการออกรายงาน</h4>
              <p className="text-[13px] font-medium text-amber-700/80 mt-0.5 leading-relaxed">ระบุเงื่อนไขที่ต้องการเพื่อคัดกรองข้อมูลก่อนส่งออกไฟล์ Excel ระบบจะทำการประมวลผลข้อมูลตามค่าที่เลือกไว้ในขณะนั้น</p>
            </div>
          </div>
        </div>

        {/* Right: Filter Panel */}
        <div className="w-[280px] shrink-0 overflow-y-auto p-6 space-y-6 bg-white border-l border-gray-100">
          <div className="flex items-center gap-2"><TbFilter size={18} className="text-gray-400" /><h3 className="text-[14px] font-bold text-gray-700">ตัวกรองข้อมูล</h3></div>

          <div className="space-y-3">
            <label className="text-base font-semibold text-gray-700 ml-1">สถานะสินค้า</label>
            <div className="grid grid-cols-1 gap-2">
              {[
                { val: 'all', label: 'ทั้งหมด' },
                { val: 'new', label: 'ใหม่' },
                { val: 'used', label: 'เก่า' }
              ].map(({ val, label }) => (
                <button
                  key={val}
                  onClick={() => setProductStatus(val as ProductStatus)}
                  className={`w-full text-left px-5 py-3 rounded-xl text-[13px] font-bold transition-all border-2 flex items-center gap-3 ${productStatus === val
                    ? 'bg-gray-950 text-white border-gray-800 shadow-xl'
                    : 'bg-white text-gray-500 border-gray-100 hover:border-orange-200 hover:text-orange-600'
                    }`}
                >
                  {productStatus === val && <div className="w-1 h-5 bg-orange-500 rounded-full" />}
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-3">
            <label className="text-base font-semibold text-gray-700 ml-1">ข้อมูลจอง</label>
            <div className="grid grid-cols-1 gap-2">
              {[
                { val: false, label: 'ไม่รวมรถจอง' },
                { val: true, label: 'รวมรถจอง' }
              ].map(({ val, label }) => (
                <button
                  key={String(val)}
                  onClick={() => setIncludeReserved(val)}
                  className={`w-full text-left px-5 py-3 rounded-xl text-[13px] font-bold transition-all border-2 flex items-center gap-3 ${includeReserved === val
                    ? 'bg-gray-950 text-white border-gray-800 shadow-xl'
                    : 'bg-white text-gray-500 border-gray-100 hover:border-orange-200 hover:text-orange-600'
                    }`}
                >
                  {includeReserved === val && <div className="w-1 h-5 bg-orange-500 rounded-full" />}
                  {label}
                </button>
              ))}
            </div>
          </div>
          <div className="bg-gray-50/60 rounded-2xl border border-gray-100 p-4 space-y-1">
            <div className="flex items-center gap-2 text-gray-600"><TbUser size={16} /><span className="text-[11px] font-bold uppercase tracking-widest">เจ้าหน้าที่ผู้ออกรายงาน</span></div>
            <p className="text-[13px] font-bold text-gray-800">{userName}</p>
          </div>

          <div className="space-y-3">
            <label className="text-[10px] font-bold text-gray-400 uppercase tracking-[0.2em] ml-1">คาดการณ์ผลลัพธ์</label>
            <div className="bg-gray-950 rounded-2xl border border-gray-800 p-5 space-y-4 shadow-xl">
              <div className="flex justify-between items-center">
                <span className="text-[11px] font-bold text-gray-500 uppercase tracking-widest">Inventory</span>
                <div className="flex items-baseline gap-1">
                  <span className="text-[24px] font-bold text-white tracking-tighter">{allVehicles.length}</span>
                  <span className="text-[10px] font-bold text-orange-500 uppercase">Units</span>
                </div>
              </div>
              <div className="w-full h-px bg-gray-800" />
              <p className="text-[10px] font-medium text-gray-400 italic text-center">ตัวเลขจริงอาจเปลี่ยนแปลงตามระบบ</p>
            </div>
          </div>
        </div>
      </div>

      {/* Lookup Modals */}
      <LookupModal open={modals.storage_status} title="เลือกสถานที่เก็บ" columns={[{ key: 'branch_code', label: 'รหัส' }, { key: 'branch_name', label: 'ชื่อสาขา' }]} data={branches} onClose={() => setModal('storage_status', false)} onSelect={(s: any) => { setFilters(p => ({ ...p, storage_status: String(s.branch_id), storage_status_name: String(s.branch_name) })); setModal('storage_status', false); }} />
      <LookupModal open={modals.product_type} title="เลือกประเภทสินค้า" columns={[{ key: 'code', label: 'รหัส' }, { key: 'name', label: 'ประเภท' }]} data={[]} onClose={() => setModal('product_type', false)} onSelect={(t: any) => { setFilters(p => ({ ...p, product_type: String(t.code), product_type_name: String(t.name) })); setModal('product_type', false); }} />
      <LookupModal open={modals.brand} title="เลือกยี่ห้อ" columns={[{ key: 'brand_code', label: 'รหัส' }, { key: 'brand_name', label: 'ยี่ห้อ' }]} data={brands} onClose={() => setModal('brand', false)} onSelect={(b: any) => { setFilters(p => ({ ...p, brand: String(b.brand_id), brand_name: String(b.brand_name) })); setModal('brand', false); }} />
      <LookupModal open={modals.model} title="เลือกรุ่น" columns={[{ key: 'model_code', label: 'รหัส' }, { key: 'model_name', label: 'รุ่น' }]} data={models.filter(m => !filters.brand || m.brand_id === Number(filters.brand))} onClose={() => setModal('model', false)} onSelect={(m: any) => { setFilters(p => ({ ...p, model: String(m.model_id), model_name: String(m.model_name) })); setModal('model', false); }} />
      <LookupModal open={modals.type_code} title="เลือกแบบ" columns={[{ key: 'code', label: 'รหัส' }, { key: 'name', label: 'แบบ' }]} data={[]} onClose={() => setModal('type_code', false)} onSelect={(t: any) => { setFilters(p => ({ ...p, type_code: String(t.code), type_code_name: String(t.name) })); setModal('type_code', false); }} />
      <LookupModal open={modals.color} title="เลือกสี" columns={[{ key: 'color_code', label: 'รหัส' }, { key: 'color_name', label: 'สี' }]} data={colors} onClose={() => setModal('color', false)} onSelect={(c: any) => { setFilters(p => ({ ...p, color: String(c.color_id || c.coler_id), color_name: String(c.color_name || c.coler_name) })); setModal('color', false); }} />
      <ScrollToTop containerRef={scrollRef} />
    </div>
  );
};

export default ReportInventoryExcelPage;
