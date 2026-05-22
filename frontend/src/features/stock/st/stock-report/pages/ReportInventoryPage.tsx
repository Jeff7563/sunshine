import { useState, useRef, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { exportRawToExcel } from '@/features/stock/utils/excelUtils';
import { FaArrowLeft } from 'react-icons/fa6';
import { TbChartBar, TbFilter, TbPrinter, TbPlayerPlay, TbUser, TbDownload, TbFolder } from 'react-icons/tb';
import { useStockReceive } from '../../../pd/stock-receive/hooks/useStockReceive';
import { useSetupWarehouse } from '../../../../parameters/setup-organization/warehouse/hooks/useSetupWarehouse';
import { useSetupProduct } from '@/features/parameters/setup-product';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { LookupModal } from '@/components/forms';
import { PageHeader, ScrollToTop } from '@/components/layout';
import { DashboardMainTable } from '@/components/data-display';
import { usePagination } from '../../../hooks/usePagination';
import { StockReceiveItem } from '../../../pd/stock-receive/types';
import type { Account } from '@/features/auth/types';
import { stockReportApi } from '../services/reportApi';




type SortOrder = 'by_model_type_color' | 'by_chassis' | 'by_receive_date' | 'by_product_group';
type StockStatusFilter = 'all' | 'new' | 'used';
type PrintType = 'horizontal' | 'vertical';

interface InventoryVehicle {
  id: number;
  chassis_no: string;
  brand: string;
  model_desc: string;
  color: string;
  warehouse_id: string;
  warehouse_name: string;
  stock_status: string;
  aging_days: number;
  receive_id?: string;
  receive_date?: string;
  creditor_code?: string;
  creditor_name?: string;
}

const ReportInventoryPage = () => {
  const navigate = useNavigate();
  const scrollRef = useRef<HTMLDivElement>(null);
  const tableRef = useRef<HTMLDivElement>(null);
  const [processedData, setProcessedData] = useState<InventoryVehicle[]>([]);
  const [loading, setLoading] = useState(false);
  const { items } = useStockReceive();
  const { items: warehouses } = useSetupWarehouse();
  const { brands, models, colors } = useSetupProduct();
  const auth = useAuth();
  const account = auth?.account as Account | null;
  const userName = account ? `${account.acc_fname} ${account.acc_lname}` : 'แอดมินระบบ';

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

  const [modals, setModals] = useState({
    brand: false, model: false, type_code: false, warehouse: false,
    color: false, storage_status: false, product_type: false, creditor: false
  });
  const setModal = (key: keyof typeof modals, val: boolean) => setModals((p) => ({ ...p, [key]: val }));

  const allVehicles: InventoryVehicle[] = useMemo(() => {
    return items
      .flatMap((item: StockReceiveItem) => item.vehicles.map((v) => ({
        ...v,
        id: v.id,
        receive_id: item.receive_id,
        receive_date: item.receive_date,
        creditor_name: item.creditor_name,
        creditor_code: item.supplier_id,
        warehouse_id: String(item.warehouse_id),
        warehouse_name: item.warehouse_name,
        stock_status: v.stock_status || 'available',
        aging_days: Math.floor((new Date(filters.date_as_of || new Date()).getTime() - new Date(item.receive_date).getTime()) / (1000 * 60 * 60 * 24)),
      })))
      .filter((v: InventoryVehicle) => {
        if (v.receive_date && v.receive_date > (filters.date_as_of || '')) return false;
        if (filters.brand && !v.brand?.toLowerCase().includes(filters.brand.toLowerCase())) return false;
        if (filters.model && !v.model_desc?.toLowerCase().includes(filters.model.toLowerCase())) return false;
        if (filters.color && !v.color?.toLowerCase().includes(filters.color.toLowerCase())) return false;
        if (filters.creditor_code && !v.creditor_code?.includes(filters.creditor_code)) return false;
        if (filters.warehouse_id && v.warehouse_id !== filters.warehouse_id) return false;
        return true;
      })
      .sort((a, b) => {
        if (sortOrder === 'by_chassis') return (a.chassis_no ?? '').localeCompare(b.chassis_no ?? '');
        if (sortOrder === 'by_receive_date') return (a.receive_date ?? '').localeCompare(b.receive_date ?? '');
        const am = `${a.brand} ${a.model_desc} ${a.color}`;
        const bm = `${b.brand} ${b.model_desc} ${b.color}`;
        return am.localeCompare(bm);
      });
  }, [items, filters.date_as_of, filters.brand, filters.model, filters.color, filters.creditor_code, filters.warehouse_id, sortOrder]);

  const handleProcess = async () => {
    setLoading(true);
    try {
      const apiData = await stockReportApi.getInventory(filters);
      if (apiData && apiData.length > 0) {
        setProcessedData(apiData);
      } else {
        setProcessedData(allVehicles);
      }
      setShouldScroll(true);
    } catch (error) {
      console.error('Report processing failed:', error);
    } finally {
      setLoading(false);
    }
  };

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

  const {
    currentPage, pageSize, paginatedItems: paginatedResults, totalItems: totalResults,
    setCurrentPage, setPageSize,
  } = usePagination(processedData);

  return (
    <div className="flex flex-col h-full bg-white overflow-hidden relative">
      {/* Loading Overlay */}
      {loading && (
        <div className="absolute inset-0 z-[100] bg-white/60 backdrop-blur-sm flex flex-col items-center justify-center gap-4 animate-in fade-in duration-300">
          <div className="w-12 h-12 border-4 border-orange-500 border-t-transparent rounded-full animate-spin" />
          <p className="text-orange-600 font-bold animate-pulse">กำลังประมวลผลข้อมูลรายงาน...</p>
        </div>
      )}

      {/* Top Bar */}
      <div className="sticky top-0 z-50 backdrop-blur-md bg-white/95 px-8 py-4 border-b border-gray-100 flex items-center justify-between gap-4 shrink-0 relative shadow-sm">
        <div className="flex-1 flex items-center gap-3">
          <button onClick={() => navigate('/stock/report')} className="p-2.5 bg-gray-50 hover:bg-gray-200 text-gray-500 rounded-xl transition-all  border border-gray-100 shadow-inner"><FaArrowLeft size={16} /></button>
          <div className="flex items-baseline gap-4">
            <PageHeader icon={TbChartBar} title="รายงานสินค้าคงเหลือ(รถ) เพื่อเช็คสต๊อค" />
            <div className="flex items-center gap-2 text-gray-400 border-l border-gray-200 pl-4 h-6 self-center">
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
          <button 
            disabled={loading}
            onClick={handleProcess} 
            className={`flex items-center gap-3 px-8 py-2.5 bg-orange-500 hover:bg-orange-600 text-white rounded-xl text-[13px] font-bold border border-orange-400 transition-all shadow-xl shadow-orange-200/50 ${loading ? 'opacity-50 cursor-not-allowed' : ''}`}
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
            {/* Row 1 */}
            <div className="space-y-2"><label className={labelCls}>ณ วันที่</label><input type="date" value={filters.date_as_of} onChange={(e) => setFilters((p) => ({ ...p, date_as_of: e.target.value }))} className={inputCls} /></div>
            <LookupInput label="สี" value={filters.color_name} onClick={() => setModal('color', true)} />

            {/* Row 2 */}
            <LookupInput label="ยี่ห้อ" value={filters.brand_name} onClick={() => setModal('brand', true)} />
            <div className="space-y-2">
              <label className={labelCls}>ขนาด {'>='}</label>
              <input type="text" inputMode="numeric" value={filters.engine_size_min} onWheel={(e) => e.currentTarget.blur()} onChange={(e) => setFilters((p) => ({ ...p, engine_size_min: e.target.value.replace(/[^0-9.]/g, '') }))} className={inputCls} />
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
            <div ref={tableRef} className="mt-8 print-section">
              <DashboardMainTable
                title="ผลลัพธ์รายงานสินค้าคงเหลือ"
                subtitle={`รวมทั้งสิ้น: ${processedData.length} คัน`}
                icon={TbChartBar}
                data={paginatedResults.map((v, i) => ({ ...v, id: i }))}
                columns={[
                  {
                    header: '#',
                    width: '60px',
                    align: 'center',
                    render: (_, i) => <span className="text-gray-400 font-bold">{(currentPage - 1) * pageSize + i + 1}</span>
                  },
                  {
                    header: 'เลขตัวถัง (VIN)',
                    render: (v) => <span className="text-gray-950 font-bold tracking-tight">{v.chassis_no}</span>
                  },
                  {
                    header: 'รถ (ยี่ห้อ/รุ่น)',
                    render: (v) => <span className="text-orange-600 font-bold">{v.brand} {v.model_desc}</span>
                  },
                  {
                    header: 'สีรถ',
                    render: (v) => <span className="text-gray-500 font-bold">{v.color}</span>
                  },
                  {
                    header: 'คลังสินค้า',
                    render: (v) => <span className="text-gray-700 font-bold">{v.warehouse_name || '-'}</span>
                  },
                  {
                    header: 'สถานะ',
                    align: 'center',
                    render: (v) => v.stock_status ? (
                      <span className="px-3 py-1 rounded-lg text-xs font-bold bg-gray-950 text-orange-500 border border-gray-800 uppercase tracking-widest shadow-md">
                        {v.stock_status}
                      </span>
                    ) : '-'
                  },
                  {
                    header: 'อายุสต็อก (วัน)',
                    align: 'center',
                    render: (v) => agingBadge(v.aging_days)
                  }
                ]}
                pagination={{
                  currentPage,
                  totalItems: totalResults,
                  pageSize,
                  onPageChange: setCurrentPage,
                  onPageSizeChange: (size) => { setPageSize(size); setCurrentPage(1); }
                }}
                footer={
                  <div className="bg-gray-50/80 px-10 py-6 border-t-2 border-gray-100 flex justify-end items-center gap-4">
                    <span className="text-sm font-bold text-gray-400 uppercase tracking-widest">สรุปสินค้าคงเหลือทั้งสิ้น:</span>
                    <span className="text-2xl font-black text-orange-600 tracking-tighter uppercase">{processedData.length} คัน</span>
                  </div>
                }
              />
            </div>
          )}
        </div>

        {/* Right: Filter Panel */}
        <div className="w-[280px] shrink-0 overflow-y-auto p-6 space-y-6 bg-white border-l border-gray-100">
          <div className="flex items-center gap-2"><TbFilter size={18} className="text-gray-400" /><h3 className="text-[14px] font-bold text-gray-700">ตัวกรองข้อมูล</h3></div>

          {/* การเรียงรายงาน */}
          <div className="space-y-3">
            <label className="text-base font-semibold text-gray-700 ml-1">การเรียงลำดับ</label>
            <div className="grid grid-cols-1 gap-2">
              {[
                { val: 'by_receive_date', label: 'วันที่รับสินค้า' },
                { val: 'by_product_group', label: 'กลุ่มสินค้า' }
              ].map(({ val, label }) => (
                <button 
                  key={val} 
                  onClick={() => setSortOrder(val as SortOrder)} 
                  className={`w-full text-left px-5 py-3 rounded-xl text-[13px] font-bold transition-all border-2 flex items-center gap-3 ${
                    sortOrder === val 
                      ? 'bg-gray-950 text-white border-gray-800 shadow-xl' 
                      : 'bg-white text-gray-500 border-gray-100 hover:border-orange-200 hover:text-orange-600'
                  }`}
                >
                  {sortOrder === val && <div className="w-1 h-5 bg-orange-500 rounded-full" />}
                  {label}
                </button>
              ))}
            </div>
          </div>

          {/* การวางแนว */}
          <div className="space-y-3">
            <label className="text-base font-semibold text-gray-700 ml-1">การวางแนวพิมพ์</label>
            <div className="grid grid-cols-1 gap-2">
              {[
                { val: 'horizontal', label: 'แนวนอน' },
                { val: 'vertical', label: 'แนวตั้ง' }
              ].map(({ val, label }) => (
                <button 
                  key={val} 
                  onClick={() => setPrintType(val as PrintType)} 
                  className={`w-full text-left px-5 py-3 rounded-xl text-[13px] font-bold transition-all border-2 flex items-center gap-3 ${
                    printType === val 
                      ? 'bg-gray-950 text-white border-gray-800 shadow-xl' 
                      : 'bg-white text-gray-500 border-gray-100 hover:border-orange-200 hover:text-orange-600'
                  }`}
                >
                  {printType === val && <div className="w-1 h-5 bg-orange-500 rounded-full" />}
                  {label}
                </button>
              ))}
            </div>
          </div>

          {/* สถานะสินค้า */}
          <div className="space-y-3">
            <label className="text-base font-semibold text-gray-700 ml-1">สถานะสินค้า</label>
            <div className="grid grid-cols-1 gap-2">
              {stockStatusOptions.map(({ val, label }) => (
                <button 
                  key={val} 
                  onClick={() => setStockStatus(val)} 
                  className={`w-full text-left px-5 py-3 rounded-xl text-[13px] font-bold transition-all border-2 flex items-center gap-3 ${
                    stockStatus === val 
                      ? 'bg-gray-950 text-white border-gray-800 shadow-xl' 
                      : 'bg-white text-gray-500 border-gray-100 hover:border-orange-200 hover:text-orange-600'
                  }`}
                >
                  {stockStatus === val && <div className="w-1 h-5 bg-orange-500 rounded-full" />}
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div className="bg-gray-50/60 rounded-2xl border border-gray-100 p-4 space-y-1">
            <div className="flex items-center gap-2 text-gray-600"><TbUser size={16} /><span className="text-[11px] font-bold uppercase tracking-widest">เจ้าหน้าที่ผู้ออกรายงาน</span></div>
            <p className="text-[13px] font-bold text-gray-800">{userName}</p>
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
      <LookupModal open={modals.brand} title="เลือกยี่ห้อ" columns={[{ key: 'brand_code', label: 'รหัส' }, { key: 'brand_name', label: 'ยี่ห้อ' }]} data={brands} onClose={() => setModal('brand', false)} onSelect={(b: any) => { setFilters(p => ({ ...p, brand: String(b.brand_id), brand_name: String(b.brand_name) })); setModal('brand', false); }} />
      <LookupModal open={modals.model} title="เลือกรุ่น" columns={[{ key: 'model_code', label: 'รหัส' }, { key: 'model_name', label: 'ชื่อรุ่น' }]} data={models.filter(m => !filters.brand || m.brand_id === Number(filters.brand))} onClose={() => setModal('model', false)} onSelect={(m: any) => { setFilters(p => ({ ...p, model: String(m.model_id), model_name: String(m.model_name) })); setModal('model', false); }} />
      <LookupModal open={modals.type_code} title="เลือกแบบ" columns={[{ key: 'code', label: 'รหัส' }, { key: 'name', label: 'ชื่อแบบ' }]} data={[]} onClose={() => setModal('type_code', false)} onSelect={(t: any) => { setFilters(p => ({ ...p, type_code: String(t.code), type_code_name: String(t.name) })); setModal('type_code', false); }} />
      <LookupModal open={modals.warehouse} title="เลือกคลังที่เก็บ" columns={[{ key: 'warehouse_code', label: 'รหัส' }, { key: 'warehouse_name', label: 'ชื่อคลัง' }]} data={warehouses} onClose={() => setModal('warehouse', false)} onSelect={(w: any) => { setFilters(p => ({ ...p, warehouse_id: String(w.warehouse_id), warehouse_name: String(w.warehouse_name) })); setModal('warehouse', false); }} />
      <LookupModal open={modals.color} title="เลือกสี" columns={[{ key: 'color_code', label: 'รหัส' }, { key: 'color_name', label: 'ชื่อสี' }]} data={colors} onClose={() => setModal('color', false)} onSelect={(c: any) => { setFilters(p => ({ ...p, color: String(c.color_id || c.coler_id), color_name: String(c.color_name || c.coler_name) })); setModal('color', false); }} />
      <LookupModal open={modals.storage_status} title="เลือกสถานที่เก็บ" columns={[{ key: 'code', label: 'รหัส' }, { key: 'name', label: 'สถานะ' }]} data={[]} onClose={() => setModal('storage_status', false)} onSelect={(s: any) => { setFilters(p => ({ ...p, storage_status: String(s.code), storage_status_name: String(s.name) })); setModal('storage_status', false); }} />
      <LookupModal open={modals.product_type} title="เลือกประเภทสินค้า" columns={[{ key: 'code', label: 'รหัส' }, { key: 'name', label: 'ประเภท' }]} data={[]} onClose={() => setModal('product_type', false)} onSelect={(t: any) => { setFilters(p => ({ ...p, product_type: String(t.code), product_type_name: String(t.name) })); setModal('product_type', false); }} />
      <LookupModal open={modals.creditor} title="เลือกเจ้าหนี้" columns={[{ key: 'supplier_id', label: 'รหัส' }, { key: 'creditor_name', label: 'ชื่อเจ้าหนี้' }]} data={Array.from(new Map(items.map(i => [i.supplier_id, { supplier_id: i.supplier_id, creditor_name: i.creditor_name }])).values())} onClose={() => setModal('creditor', false)} onSelect={(c: any) => { setFilters(p => ({ ...p, creditor_code: String(c.supplier_id), creditor_name: String(c.creditor_name) })); setModal('creditor', false); }} />
      
      <ScrollToTop containerRef={scrollRef} />
    </div>
  );
};

export default ReportInventoryPage;
