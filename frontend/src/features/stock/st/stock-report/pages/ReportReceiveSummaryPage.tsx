import { LookupModal, PageHeader, ScrollToTop } from '@/components';
import { useState, useRef, useEffect, useMemo } from 'react';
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

import { stockReportApi } from '../services/reportApi';
import { createAuditEntry } from '../../../utils/auditLogger';
import { usePagination } from '../../../hooks/usePagination';
import type { Account } from '@/features/auth/types';
import type { BranchItem as StockBranch } from '@/features/stock/types';
import type { WarehouseItem as StockWarehouse } from '@/features/stock/types';
import type { MotorcycleBrand, MotorcycleModel, MotorcycleColor } from '@/features/motorcycles/types';
import { BodyText, SectionTitle } from '@/components/data-display/Typography';

interface CreditorItem {
  supplier_id: string;
  creditor_name: string;
}

type StockStatusFilter = 'all' | 'new' | 'used';
type PrintType = 'horizontal' | 'vertical';

interface ReceiveSummaryRow {
  id: number;
  creditor_code: string;
  creditor_name: string;
  count: number;
  total: number;
}

const ReportReceiveSummaryPage = () => {
  const navigate = useNavigate();
  const scrollRef = useRef<HTMLDivElement>(null);
  const resultRef = useRef<HTMLDivElement>(null);
  const [processedData, setProcessedData] = useState<ReceiveSummaryRow[]>([]);

  const {
    currentPage, pageSize, paginatedItems: paginatedResults, totalItems: totalResults,
    setCurrentPage, setPageSize,
  } = usePagination(processedData);
  const { items } = useStockReceive();
  const { items: branches } = useStockBranch();
  const { items: warehouses } = useStockWarehouse();
  const { brands, models, colors } = useMotorcycleCategories();
  const auth = useAuth();
  const account = auth?.account as Account | null;
  const userName = account ? `${account.acc_fname} ${account.acc_lname}` : 'แอดมินระบบ';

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
  const [shouldScroll, setShouldScroll] = useState(false);

  useEffect(() => {
    if (shouldScroll) {
      const timer = setTimeout(() => {
        resultRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        setShouldScroll(false);
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [shouldScroll]);

  const [modals, setModals] = useState({
    receive_status: false, creditor: false, brand: false, product_type: false,
    type_code: false, model: false, color: false, storage_status: false, warehouse: false
  });
  const setModal = (key: keyof typeof modals, val: boolean) => setModals((p) => ({ ...p, [key]: val }));

  const summaryRows = useMemo(() => {
    const filteredItems = items.filter((item) => {
      if (filters.date_from && item.receive_date < filters.date_from) return false;
      if (filters.date_to && item.receive_date > filters.date_to) return false;
      if (filters.creditor_code && !item.supplier_id?.includes(filters.creditor_code)) return false;
      return true;
    });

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
      return true;
    });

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

    return Array.from(summaryMap.entries()).map(([code, data], idx) => ({
      id: idx + 1,
      creditor_code: code,
      ...data
    }));
  }, [items, filters.date_from, filters.date_to, filters.creditor_code, filters.brand, filters.model, filters.color]);

  const grandTotal = summaryRows.reduce((s, r) => s + r.total, 0);
  const grandCount = summaryRows.reduce((s, r) => s + r.count, 0);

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

  const stockStatusOptions: { val: StockStatusFilter; label: string }[] = [
    { val: 'new', label: 'ใหม่' },
    { val: 'used', label: 'เก่า' },
    { val: 'all', label: 'ทั้งหมด' },
  ];

  return (
    <div className="flex flex-col h-full bg-white overflow-hidden">
      {/* Top Bar */}
      <div className="sticky top-0 z-50 backdrop-blur-md bg-white/95 px-8 py-4 border-b border-gray-100 flex items-center justify-between gap-4 shrink-0 relative shadow-sm">
        <div className="flex-1 flex items-center gap-3">
          <button onClick={() => navigate('/stock/report')} className="p-2.5 bg-gray-50 hover:bg-gray-200 text-gray-500 rounded-xl transition-all  border border-gray-100 shadow-inner"><FaArrowLeft size={16} /></button>
          <div className="flex items-baseline gap-4">
            <PageHeader
              icon={TbChartBar}
              title="รายงานสรุปการรับสินค้า"
              breadcrumbs={[
                { label: 'สต็อกสินค้า', onClick: () => navigate('/stock') },
                { label: 'รายงาน', onClick: () => navigate('/stock/report') },
                { label: 'รายงานสรุปการรับสินค้า', active: true }
              ]}
            />
            <div className="flex items-center gap-2 text-gray-400 border-l border-gray-200 pl-4 h-6 self-center">
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button onClick={() => exportRawToExcel(summaryRows, 'ReceiveSummaryReport.xlsx')} className="flex items-center gap-2 px-6 py-2.5 bg-white border-2 border-gray-200 rounded-xl text-[13px] font-bold text-gray-600 hover:bg-gray-50 transition-all  shadow-sm">
            <TbDownload size={18} className="text-gray-400" /> Export Excel
          </button>
          <button onClick={() => globalThis.print()} className="flex items-center gap-2 px-6 py-2.5 bg-white border-2 border-gray-200 rounded-xl text-[13px] font-bold text-gray-600 hover:bg-gray-50 transition-all  shadow-sm">
            <TbPrinter size={18} className="text-gray-400" /> Print
          </button>
          <button
            onClick={() => {
              setProcessedData(summaryRows);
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

          <div className="grid grid-cols-2 gap-5">
            {/* Row 1 */}
            <div className="space-y-2"><BodyText as="label" className={labelCls}>จากวันที่</BodyText><input type="date" value={filters.date_from} onChange={(e) => setFilters(p => ({ ...p, date_from: e.target.value }))} className={inputCls} /></div>
            <div className="space-y-2"><BodyText as="label" className={labelCls}>ถึงวันที่</BodyText><input type="date" value={filters.date_to} onChange={(e) => setFilters(p => ({ ...p, date_to: e.target.value }))} className={inputCls} /></div>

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
            <div className="space-y-2"><BodyText as="label" className={labelCls}>ขนาด {'>='}</BodyText><input type="text" inputMode="numeric" value={filters.engine_size_min} onWheel={(e) => e.currentTarget.blur()} onChange={(e) => setFilters(p => ({ ...p, engine_size_min: e.target.value.replace(/[^0-9.]/g, '') }))} className={inputCls} /></div>
            <LookupInput label="สี" value={filters.color_name} onClick={() => setModal('color', true)} />

            {/* Row 6 */}
            <div />
            <LookupInput label="สถานที่เก็บ" value={filters.storage_status_name} onClick={() => setModal('storage_status', true)} />

            {/* Row 7 */}
            <div />
            <LookupInput label="คลังที่รับรถ" value={filters.warehouse_name} onClick={() => setModal('warehouse', true)} />
          </div>

          {/* Result Table Section */}
          {processedData.length > 0 && (
            <div ref={resultRef} className="mt-8 print-section">
              <DashboardMainTable
                title="สรุปผลการรับสินค้าแยกตามเจ้าหนี้"
                subtitle={`รวมทั้งสิ้น: ${processedData.length} ราย | ${processedData.reduce((s, r) => s + r.count, 0)} คัน`}
                icon={TbChartBar}
                data={paginatedResults}
                columns={[
                  {
                    header: '#',
                    width: '60px',
                    align: 'center',
                    render: (_, idx) => <BodyText as="span" className="text-gray-400 font-medium">{(currentPage - 1) * pageSize + idx + 1}</BodyText>
                  },
                  {
                    header: 'รหัสเจ้าหนี้',
                    key: 'creditor_code',
                    render: (row) => <BodyText as="span" className="text-primary-600 font-medium tracking-tight">{row.creditor_code}</BodyText>
                  },
                  {
                    header: 'ชื่อเจ้าหนี้',
                    key: 'creditor_name',
                    render: (row) => <BodyText as="span" className="text-gray-950 font-medium">{row.creditor_name}</BodyText>
                  },
                  {
                    header: 'จำนวนคัน',
                    align: 'center',
                    render: (row) => <BodyText as="span" className="text-gray-950 font-medium tabular-nums">{row.count.toLocaleString()}</BodyText>
                  },
                  {
                    header: 'ยอดรวมราคาทุน',
                    align: 'right',
                    render: (row) => <BodyText as="span" className="text-gray-950 font-medium tabular-nums">{(row.total || 0).toLocaleString('th-TH', { minimumFractionDigits: 2 })}</BodyText>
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
                          <BodyText as="span" className="text-2xl font-medium text-gray-950 tracking-tighter">{processedData.reduce((s, r) => s + r.count, 0)} คัน</BodyText>
                        </div>
                      </div>
                      <div className="flex flex-col items-end">
                        <BodyText as="span" className="text-base font-medium text-primary-500 mb-2">มูลค่าราคาทุนรวมสุทธิ</BodyText>
                        <div className="flex items-baseline gap-2">
                          <BodyText as="span" className="text-4xl font-medium text-gray-950 tracking-tighter tabular-nums leading-none">{processedData.reduce((s, r) => s + r.total, 0).toLocaleString('th-TH', { minimumFractionDigits: 2 })}</BodyText>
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

          {/* การวางแนว */}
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

          {/* สถานะสินค้า */}
          <div className="space-y-3">
            <BodyText as="label" className="text-base font-medium text-gray-700 ml-1">สถานะสินค้า</BodyText>
            <div className="grid grid-cols-1 gap-2">
              {stockStatusOptions.map(({ val, label }) => (
                <button
                  key={val}
                  onClick={() => setStockStatus(val)}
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

          <div className="bg-gray-50/60 rounded-2xl border border-gray-100 p-4 space-y-1">
            <div className="flex items-center gap-2 text-gray-600"><TbUser size={16} /><BodyText as="span" className="text-[11px] font-medium uppercase tracking-widest">เจ้าหน้าที่ผู้ออกรายงาน</BodyText></div>
            <BodyText as="p" className="text-[13px] font-medium text-gray-800">{userName}</BodyText>
          </div>

          {summaryRows.length > 0 && (
            <div className="space-y-2">
              <BodyText as="label" className="text-[11px] font-medium text-gray-400 uppercase tracking-widest">สรุปผล</BodyText>
              <div className="bg-gray-50 rounded-2xl border border-gray-100 p-4 space-y-3 shadow-inner">
                <div className="flex justify-between items-center">
                  <BodyText as="span" className="text-[12px] font-medium text-gray-400">เจ้าหนี้</BodyText>
                  <BodyText as="span" className="text-[14px] font-medium text-gray-900">{summaryRows.length} ราย</BodyText>
                </div>
                <div className="w-full h-px bg-gray-100" />
                <div className="flex justify-between items-center">
                  <BodyText as="span" className="text-[12px] font-medium text-gray-400">จำนวนรถรวม</BodyText>
                  <BodyText as="span" className="text-[14px] font-medium text-indigo-600">{grandCount} คัน</BodyText>
                </div>
                <div className="w-full h-px bg-gray-100" />
                <div className="flex justify-between items-center">
                  <BodyText as="span" className="text-[12px] font-medium text-gray-400">รวมราคาทุน</BodyText>
                  <BodyText as="span" className="text-[13px] font-medium text-indigo-700 tabular-nums">
                    {grandTotal.toLocaleString('th-TH', { minimumFractionDigits: 2 })}
                  </BodyText>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Lookup Modals */}
      <LookupModal open={modals.receive_status} title="เลือกสถานที่รับรถ" columns={[{ key: 'branch_code', label: 'รหัส' }, { key: 'branch_name', label: 'ชื่อสาขา' }]} data={branches} onClose={() => setModal('receive_status', false)} onSelect={(s: any) => { setFilters(p => ({ ...p, receive_status: String(s.branch_id), receive_status_name: String(s.branch_name) })); setModal('receive_status', false); }} />
      <LookupModal open={modals.creditor} title="เลือกเจ้าหนี้" columns={[{ key: 'supplier_id', label: 'รหัส' }, { key: 'creditor_name', label: 'ชื่อเจ้าหนี้' }]} data={Array.from(new Map(items.map(i => [i.supplier_id, { supplier_id: i.supplier_id, creditor_name: i.creditor_name }])).values())} onClose={() => setModal('creditor', false)} onSelect={(c: any) => { setFilters(p => ({ ...p, creditor_code: String(c.supplier_id), creditor_name: String(c.creditor_name) })); setModal('creditor', false); }} />
      <LookupModal open={modals.brand} title="เลือกยี่ห้อ" columns={[{ key: 'brand_code', label: 'รหัส' }, { key: 'brand_name', label: 'ยี่ห้อ' }]} data={brands} onClose={() => setModal('brand', false)} onSelect={(b: any) => { setFilters(p => ({ ...p, brand: String(b.brand_id), brand_name: String(b.brand_name) })); setModal('brand', false); }} />
      <LookupModal open={modals.product_type} title="เลือกประเภทสินค้า" columns={[{ key: 'code', label: 'รหัส' }, { key: 'name', label: 'ประเภท' }]} data={[]} onClose={() => setModal('product_type', false)} onSelect={(t: any) => { setFilters(p => ({ ...p, product_type: String(t.code), product_type_name: String(t.name) })); setModal('product_type', false); }} />
      <LookupModal open={modals.type_code} title="เลือกแบบ" columns={[{ key: 'code', label: 'รหัส' }, { key: 'name', label: 'ชื่อแบบ' }]} data={[]} onClose={() => setModal('type_code', false)} onSelect={(t: any) => { setFilters(p => ({ ...p, type_code: String(t.code), type_code_name: String(t.name) })); setModal('type_code', false); }} />
      <LookupModal open={modals.model} title="เลือกรุ่น" columns={[{ key: 'model_code', label: 'รหัส' }, { key: 'model_name', label: 'ชื่อรุ่น' }]} data={models.filter(m => !filters.brand || m.brand_id === Number(filters.brand))} onClose={() => setModal('model', false)} onSelect={(m: any) => { setFilters(p => ({ ...p, model: String(m.model_id), model_name: String(m.model_name) })); setModal('model', false); }} />
      <LookupModal open={modals.color} title="เลือกสี" columns={[{ key: 'color_code', label: 'รหัส' }, { key: 'color_name', label: 'ชื่อสี' }]} data={colors} onClose={() => setModal('color', false)} onSelect={(c: any) => { setFilters(p => ({ ...p, color: String(c.color_id || c.coler_id), color_name: String(c.color_name || c.coler_name) })); setModal('color', false); }} />
      <LookupModal open={modals.storage_status} title="เลือกสถานที่เก็บ" columns={[{ key: 'code', label: 'รหัส' }, { key: 'name', label: 'สถานะ' }]} data={[]} onClose={() => setModal('storage_status', false)} onSelect={(s: any) => { setFilters(p => ({ ...p, storage_status: String(s.code), storage_status_name: String(s.name) })); setModal('storage_status', false); }} />
      <LookupModal open={modals.warehouse} title="เลือกคลังที่รับรถ" columns={[{ key: 'warehouse_code', label: 'รหัส' }, { key: 'warehouse_name', label: 'ชื่อคลัง' }]} data={warehouses} onClose={() => setModal('warehouse', false)} onSelect={(w: any) => { setFilters(p => ({ ...p, warehouse_id: String(w.warehouse_id), warehouse_name: String(w.warehouse_name) })); setModal('warehouse', false); }} />

      <ScrollToTop containerRef={scrollRef} />
    </div>
  );
};

export default ReportReceiveSummaryPage;
