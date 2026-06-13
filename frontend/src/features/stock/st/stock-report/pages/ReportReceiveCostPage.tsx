import { LookupModal, PageHeader, ScrollToTop } from '@/components';
import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { exportRawToExcel } from '@/features/stock/utils/excelUtils';
import { FaArrowLeft } from 'react-icons/fa6';
import { TbChartBar, TbFilter, TbPrinter, TbPlayerPlay, TbUser, TbDownload, TbFolder } from 'react-icons/tb';
import { useStockReceive } from '../../../pd/stock-receive/hooks/useStockReceive';
import { useSetupBranch as useStockBranch } from '../../../../parameters/setup-organization/branch/hooks/useSetupBranch';
import { useSetupWarehouse as useStockWarehouse } from '../../../../parameters/setup-organization/warehouse/hooks/useSetupWarehouse';
import { useSetupProduct as useMotorcycleCategories } from '@/features/parameters/setup-product';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { DashboardMainTable } from '@/components/data-display';

import { usePagination } from '../../../hooks/usePagination';
import { formatDate } from '../../../utils/formatDate';
import type { Account } from '@/features/auth/types';
import { StockReceiveItem } from '../../../pd/stock-receive/types';
import { BodyText, SectionTitle } from '@/components/data-display/Typography';

type SortOrder = 'by_receive_chassis' | 'by_date' | 'by_chassis' | 'by_brand_model';
type StockStatusFilter = 'all' | 'new' | 'used';
type SourceFrc = 'all' | 'พร้อมขาย' | 'รับเทิร์น' | 'ประมูล' | 'รับซื้อ' | 'รถคืน';
type PrintType = 'horizontal' | 'vertical';

interface CreditorItem {
  supplier_id: string;
  creditor_name: string;
}

interface ReceiveCostVehicle {
  id: number;
  receive_id: string;
  receive_date: string;
  creditor_name: string;
  chassis_no: string;
  brand: string;
  model_desc: string;
  cost_price: number;
  stock_status?: string;
  color?: string;
}

const ReportReceiveCostPage = () => {
  const navigate = useNavigate();
  const scrollRef = useRef<HTMLDivElement>(null);
  const tableRef = useRef<HTMLDivElement>(null);
  const [processedData, setProcessedData] = useState<ReceiveCostVehicle[]>([]);

  const {
    currentPage, pageSize, paginatedItems: paginatedResults, totalItems: totalResults,
    setCurrentPage, setPageSize,
  } = usePagination(processedData);
  const { items } = useStockReceive();
  const { items: branches } = useStockBranch();
  const { items: warehouses } = useStockWarehouse();
  const { models, colors } = useMotorcycleCategories();
  const auth = useAuth();
  const account = auth?.account as Account | null;
  const userName = account ? `${account.acc_fname} ${account.acc_lname}` : 'แอดมินระบบ';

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
  const [shouldScroll, setShouldScroll] = useState(false);

  useEffect(() => {
    if (shouldScroll) {
      const timer = setTimeout(() => {
        tableRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        setShouldScroll(false);
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [shouldScroll]);
  const [modals, setModals] = useState({ creditor: false, model: false, product_type: false, color: false, type_code: false, receive_status: false, storage_status: false, warehouse: false });
  const setModal = (key: keyof typeof modals, val: boolean) => setModals((p) => ({ ...p, [key]: val }));

  const filteredItems = items.filter((item) => {
    if (filters.date_from && item.receive_date < filters.date_from) return false;
    if (filters.date_to && item.receive_date > filters.date_to) return false;
    if (filters.creditor_code && !item.supplier_id?.includes(filters.creditor_code)) return false;
    return true;
  });

  const allVehicles: ReceiveCostVehicle[] = filteredItems
    .flatMap((item: StockReceiveItem) => item.vehicles.map((v) => ({
      ...v,
      id: v.id,
      receive_id: item.receive_id,
      receive_date: item.receive_date,
      creditor_name: item.creditor_name,
      cost_price: v.sale_price_vat ?? 0,
    })))
    .filter((v: ReceiveCostVehicle) => {
      if (filters.model && !v.model_desc?.toLowerCase().includes(filters.model.toLowerCase())) return false;
      if (filters.color && !v.color?.toLowerCase().includes(filters.color.toLowerCase())) return false;
      if (sourceFrc !== 'all' && v.stock_status !== sourceFrc) return false;
      return true;
    });

  const totalCost = processedData.reduce((s, v) => s + (v.cost_price ?? 0), 0);
  const inputCls = 'w-full px-4 py-3 rounded-xl border border-gray-200 text-[14px] font-bold text-gray-950 focus:border-primary-500 focus:ring-4 focus:ring-primary-500/10 outline-none bg-white transition-all shadow-sm group-hover/field:border-primary-300';
  const labelCls = 'text-base font-semibold text-gray-700 ml-1 mb-1';

  const LookupInput = ({ label, value, onClick }: { label: string; value: string; onClick: () => void }) => (
    <div className="flex flex-col group/field">
      <BodyText as="label" className={labelCls}>{label}</BodyText>
      <div className="relative flex overflow-hidden rounded-xl border border-gray-200 bg-white transition-all group-hover/field:border-primary-300 focus-within:ring-4 focus-within:ring-primary-500/10 focus-within:border-primary-500">
        <input
          readOnly
          value={value}
          placeholder="-- ทั้งหมด --"
          onClick={onClick}
          className="w-full px-4 py-3 text-[14px] font-normal text-gray-950 outline-none cursor-pointer bg-transparent"
        />
        <button
          onClick={onClick}
          className="px-4 bg-primary-500 text-white flex items-center justify-center hover:bg-primary-600 transition-colors"
        >
          <TbFolder size={20} />
        </button>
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
          <div className="flex items-baseline gap-4">
            <PageHeader icon={TbChartBar} title="รายงานการรับสินค้าเพื่อดูราคาทุน" />
            <div className="flex items-center gap-2 text-gray-400 border-l border-gray-200 pl-4 h-6 self-center">
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button onClick={() => exportRawToExcel(allVehicles, 'ReceiveCostReport.xlsx')} className="flex items-center gap-2 px-6 py-2.5 bg-white border-2 border-gray-200 rounded-xl text-[13px] font-bold text-gray-600 hover:bg-gray-50 transition-all  shadow-sm">
            <TbDownload size={18} className="text-gray-400" /> Export Excel
          </button>
          <button onClick={() => globalThis.print()} className="flex items-center gap-2 px-6 py-2.5 bg-white border-2 border-gray-200 rounded-xl text-[13px] font-bold text-gray-600 hover:bg-gray-50 transition-all  shadow-sm">
            <TbPrinter size={18} className="text-gray-400" /> Print
          </button>
          <button
            onClick={() => {
              setProcessedData(allVehicles);
              setShouldScroll(true);
            }}
            className="flex items-center gap-3 px-8 py-2.5 bg-primary-500 hover:bg-primary-600 text-white rounded-xl text-[13px] font-bold border border-primary-400 transition-all  shadow-xl shadow-primary-200/50"
          >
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
            <div className="space-y-2"><BodyText as="label" className={labelCls}>จากวันที่</BodyText><input type="date" value={filters.date_from} onChange={(e) => setFilters((p) => ({ ...p, date_from: e.target.value }))} className={inputCls} /></div>
            <div className="space-y-2"><BodyText as="label" className={labelCls}>ถึงวันที่</BodyText><input type="date" value={filters.date_to} onChange={(e) => setFilters((p) => ({ ...p, date_to: e.target.value }))} className={inputCls} /></div>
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
              <BodyText as="label" className={labelCls}>ขนาด {'>='}</BodyText>
              <input type="text" inputMode="numeric" value={filters.engine_size_min} onWheel={(e) => e.currentTarget.blur()} onChange={(e) => setFilters((p) => ({ ...p, engine_size_min: e.target.value.replace(/[^0-9.]/g, '') }))} className={inputCls} />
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
            <div ref={tableRef} className="mt-8 print-section">
              <DashboardMainTable
                title="ผลลัพธ์ราคาทุนสินค้า"
                subtitle={`รวมทั้งสิ้น: ${processedData.length} คัน | มูลค่ารวม: ${totalCost.toLocaleString('th-TH', { minimumFractionDigits: 2 })} บาท`}
                icon={TbChartBar}
                data={paginatedResults}
                columns={[
                  {
                    header: '#',
                    width: '60px',
                    align: 'center',
                    render: (_, i) => <BodyText as="span" className="text-gray-400 font-medium">{(currentPage - 1) * pageSize + i + 1}</BodyText>
                  },
                  {
                    header: 'เลขที่รับสินค้า',
                    render: (v) => <BodyText as="span" className="text-primary-600 font-medium tracking-tight">{v.receive_id}</BodyText>
                  },
                  {
                    header: 'วันที่รับ',
                    render: (v) => <BodyText as="span" className="text-gray-600 font-medium tabular-nums">{formatDate(v.receive_date)}</BodyText>
                  },
                  {
                    header: 'เจ้าหนี้ (Supplier)',
                    render: (v) => <BodyText as="span" className="text-gray-700 font-medium">{v.creditor_name}</BodyText>
                  },
                  {
                    header: 'เลขตัวถัง (VIN)',
                    render: (v) => <BodyText as="span" className="text-gray-950 font-medium tracking-tight">{v.chassis_no}</BodyText>
                  },
                  {
                    header: 'รถ (ยี่ห้อ/รุ่น)',
                    render: (v) => <BodyText as="span" className="text-gray-950 font-medium uppercase tracking-tight">{v.brand} {v.model_desc}</BodyText>
                  },
                  {
                    header: 'ราคาทุน (Cost)',
                    align: 'right',
                    render: (v) => <BodyText as="span" className="text-gray-950 font-medium tabular-nums group-hover:text-primary-600 transition-colors">{(v.cost_price ?? 0).toLocaleString('th-TH', { minimumFractionDigits: 2 })}</BodyText>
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
                  <div className="bg-gray-50/80 px-10 py-8 border-t-2 border-gray-100">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                      <div className="flex items-center gap-4">
                        <BodyText as="span" className="text-sm font-medium text-gray-400 uppercase tracking-widest">สรุปยอดรวมทั้งสิ้น:</BodyText>
                        <div className="px-4 py-2 bg-white rounded-xl border border-gray-100 shadow-inner">
                          <BodyText as="span" className="text-2xl font-medium text-gray-950 tracking-tighter">{processedData.length} คัน</BodyText>
                        </div>
                      </div>
                      <div className="flex flex-col items-end">
                        <BodyText as="span" className="text-base font-medium text-primary-500 mb-2">มูลค่าราคาทุนรวมสุทธิ</BodyText>
                        <div className="flex items-baseline gap-2">
                          <BodyText as="span" className="text-4xl font-medium text-gray-950 tracking-tighter tabular-nums leading-none">{totalCost.toLocaleString('th-TH', { minimumFractionDigits: 2 })}</BodyText>
                          <BodyText as="span" className="text-sm font-medium text-gray-400 uppercase">บาท</BodyText>
                        </div>
                      </div>
                    </div>
                  </div>
                }
              />
            </div>
          )}
        </div>

        {/* Right: Filter Panel */}
        <div className="w-[280px] shrink-0 overflow-y-auto p-6 space-y-6 bg-white border-l border-gray-100">
          <div className="flex items-center gap-2"><TbFilter size={18} className="text-gray-400" /><SectionTitle as="h3" className="!text-[14px] font-bold text-gray-700">ตัวกรองข้อมูล</SectionTitle></div>

          {/* การเรียงรายงาน */}
          <div className="space-y-3">
            <BodyText as="label" className="text-base font-medium text-gray-700 ml-1">การเรียงลำดับ</BodyText>
            <div className="grid grid-cols-1 gap-2">
              {[
                { val: 'by_receive_chassis', label: 'ใบรับ, เลขตัวถัง' },
                { val: 'by_date', label: 'วันที่ใบรับ' }
              ].map(({ val, label }) => (
                <button
                  key={val}
                  onClick={() => setSortOrder(val as SortOrder)}
                  className={`w-full text-left px-5 py-3 rounded-xl text-[13px] font-bold transition-all border-2 flex items-center gap-3 ${sortOrder === val
                      ? 'bg-gray-950 text-white border-gray-800 shadow-xl'
                      : 'bg-white text-gray-500 border-gray-100 hover:border-primary-200 hover:text-primary-600'
                    }`}
                >
                  {sortOrder === val && <div className="w-1 h-5 bg-primary-500 rounded-full" />}
                  {label}
                </button>
              ))}
            </div>
          </div>

          {/* สถานะรถ */}
          <div className="space-y-3">
            <BodyText as="label" className="text-base font-medium text-gray-700 ml-1">สถานะรถ</BodyText>
            <div className="grid grid-cols-1 gap-2">
              {[
                { val: 'all', label: 'ทั้งหมด' },
                { val: 'new', label: 'รถใหม่' },
                { val: 'used', label: 'รถเก่า' }
              ].map(({ val, label }) => (
                <button
                  key={val}
                  onClick={() => setStockStatus(val as StockStatusFilter)}
                  className={`w-full text-left px-5 py-3 rounded-xl text-[13px] font-bold transition-all border-2 flex items-center gap-3 ${stockStatus === val
                      ? 'bg-gray-950 text-white border-gray-800 shadow-xl'
                      : 'bg-white text-gray-500 border-gray-100 hover:border-primary-200 hover:text-primary-600'
                    }`}
                >
                  {stockStatus === val && <div className="w-1 h-5 bg-primary-500 rounded-full" />}
                  {label}
                </button>
              ))}
            </div>
          </div>

          {/* การวางแนวพิมพ์ */}
          <div className="space-y-3">
            <BodyText as="label" className="text-base font-medium text-gray-700 ml-1">การวางแนวพิมพ์</BodyText>
            <div className="grid grid-cols-1 gap-2">
              {[
                { val: 'horizontal', label: 'แนวนอน' },
                { val: 'vertical', label: 'แนวตั้ง' }
              ].map(({ val, label }) => (
                <button
                  key={val}
                  onClick={() => setPrintType(val as PrintType)}
                  className={`w-full text-left px-5 py-3 rounded-xl text-[13px] font-bold transition-all border-2 flex items-center gap-3 ${printType === val
                      ? 'bg-gray-950 text-white border-gray-800 shadow-xl'
                      : 'bg-white text-gray-500 border-gray-100 hover:border-primary-200 hover:text-primary-600'
                    }`}
                >
                  {printType === val && <div className="w-1 h-5 bg-primary-500 rounded-full" />}
                  {label}
                </button>
              ))}
            </div>
          </div>

          {/* การวางแนว */}
          <div className="space-y-3">
            <BodyText as="label" className="text-base font-medium text-gray-700 ml-1">ตัวกรองแหล่งที่มา</BodyText>
            <div className="grid grid-cols-1 gap-2">
              {sourceFrcOptions.map(({ val, label }) => (
                <button
                  key={val}
                  onClick={() => setSourceFrc(val)}
                  className={`w-full text-left px-5 py-3 rounded-xl text-[13px] font-bold transition-all border-2 flex items-center gap-3 ${sourceFrc === val
                      ? 'bg-gray-950 text-white border-gray-800 shadow-xl'
                      : 'bg-white text-gray-500 border-gray-100 hover:border-primary-200 hover:text-primary-600'
                    }`}
                >
                  {sourceFrc === val && <div className="w-1 h-5 bg-primary-500 rounded-full" />}
                  {label}
                </button>
              ))}
            </div>
          </div>
          <div className="bg-gray-50/60 rounded-2xl border border-gray-100 p-4 space-y-1">
            <div className="flex items-center gap-2 text-gray-600"><TbUser size={16} /><BodyText as="span" className="text-[11px] font-medium uppercase tracking-widest">เจ้าหน้าที่ผู้ออกรายงาน</BodyText></div>
            <BodyText as="p" className="text-[13px] font-medium text-gray-800">{userName}</BodyText>
          </div>
        </div>
      </div>

      {/* Modals */}
      <LookupModal open={modals.creditor} title="เลือกเจ้าหนี้" columns={[{ key: 'supplier_id', label: 'รหัส' }, { key: 'creditor_name', label: 'ชื่อเจ้าหนี้' }]} data={Array.from(new Map(items.map(i => [i.supplier_id, { supplier_id: i.supplier_id, creditor_name: i.creditor_name }])).values())} onClose={() => setModal('creditor', false)} onSelect={(c: any) => { setFilters((p) => ({ ...p, creditor_code: String(c.supplier_id || ''), creditor_name: String(c.creditor_name) })); setModal('creditor', false); }} />
      <LookupModal open={modals.model} title="เลือกรุ่น" columns={[{ key: 'model_code', label: 'รหัส' }, { key: 'model_name', label: 'ชื่อรุ่น' }]} data={models} onClose={() => setModal('model', false)} onSelect={(m: any) => { setFilters((p) => ({ ...p, model: String(m.model_id), model_name: String(m.model_name) })); setModal('model', false); }} />
      <LookupModal open={modals.product_type} title="เลือกประเภทสินค้า" columns={[{ key: 'code', label: 'รหัส' }, { key: 'name', label: 'ประเภท' }]} data={[]} onClose={() => setModal('product_type', false)} onSelect={(t: any) => { setFilters((p) => ({ ...p, product_type: String(t.code), product_type_name: String(t.name) })); setModal('product_type', false); }} />
      <LookupModal open={modals.color} title="เลือกสี" columns={[{ key: 'color_code', label: 'รหัส' }, { key: 'color_name', label: 'ชื่อสี' }]} data={colors} onClose={() => setModal('color', false)} onSelect={(c: any) => { setFilters((p) => ({ ...p, color: String(c.color_id || c.coler_id), color_name: String(c.color_name || c.coler_name) })); setModal('color', false); }} />
      <LookupModal open={modals.type_code} title="เลือกแบบ" columns={[{ key: 'code', label: 'รหัส' }, { key: 'name', label: 'ชื่อแบบ' }]} data={[]} onClose={() => setModal('type_code', false)} onSelect={(t: any) => { setFilters((p) => ({ ...p, type_code: String(t.code), type_code_name: String(t.name) })); setModal('type_code', false); }} />
      <LookupModal open={modals.receive_status} title="เลือกสถานที่รับรถ" columns={[{ key: 'branch_code', label: 'รหัส' }, { key: 'branch_name', label: 'ชื่อสาขา' }]} data={branches} onClose={() => setModal('receive_status', false)} onSelect={(s: any) => { setFilters((p) => ({ ...p, receive_status: String(s.branch_id), receive_status_name: String(s.branch_name) })); setModal('receive_status', false); }} />
      <LookupModal open={modals.storage_status} title="เลือกสถานะที่เก็บ" columns={[{ key: 'code', label: 'รหัส' }, { key: 'name', label: 'สถานะ' }]} data={[]} onClose={() => setModal('storage_status', false)} onSelect={(s: any) => { setFilters((p) => ({ ...p, storage_status: String(s.code), storage_status_name: String(s.name) })); setModal('storage_status', false); }} />
      <LookupModal open={modals.warehouse} title="เลือกคลังที่เก็บ" columns={[{ key: 'warehouse_code', label: 'รหัส' }, { key: 'warehouse_name', label: 'ชื่อคลัง' }]} data={warehouses} onClose={() => setModal('warehouse', false)} onSelect={(w: any) => { setFilters((p) => ({ ...p, warehouse_id: String(w.warehouse_id), warehouse_name: String(w.warehouse_name) })); setModal('warehouse', false); }} />
      <ScrollToTop containerRef={scrollRef} />
    </div>
  );
};

export default ReportReceiveCostPage;
