import { useAuth } from '@/regionAPI/auth/useAuth';
import { usePresence } from '@/regionAPI/presence/hook';
import { 
  LookupModal, PageHeader, ScrollToTop,
  Button, DatePicker, InputField, LookupField, SegmentedControl,
  BodyText, SectionTitle,
  FormSection,
} from '@/components';
import { useState, useRef, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { exportRawToExcel } from '@/regionAPI/st/st_excel_utils/utils/excelUtils';
import { FaArrowLeft } from 'react-icons/fa6';
import { 
  TbChartBar, TbFilter, TbPrinter, TbPlayerPlay, 
  TbDownload, TbRefresh, 
  TbChevronDown, TbChevronUp, TbChecklist, TbCalendarStats
} from 'react-icons/tb';
import { useStStockReceive } from '@/regionAPI/st/st_stock_receive';
import { useSetupWarehouse as useStockWarehouse } from '@/regionAPI/st/st_warehouses/hook';
import { useSetupProduct as useMotorcycleCategories } from '@/regionAPI/hooks';
import { usePdProductTypeVehicle } from '@/regionAPI/pd/pd_product_type_vehicle/hook';
import { useLocalStorageState } from '@/regionAPI/shared/useLocalStorageState';
import {
  StockHistoryTable,
  StockColumnPicker,
  useStockTableColumns,
} from '@/features/stock/components/dashboard';

import { usePagination } from '@/regionAPI/hooks/usePagination';
import { StockReceiveItem } from '@/regionAPI/st/st_stock_receive/types';

const INVENTORY_ALL_COLUMN_KEYS = ['index', 'chassis_no', 'brand_model', 'color', 'warehouse_name', 'status', 'aging'];
const INVENTORY_DEFAULT_VISIBLE_KEYS = [...INVENTORY_ALL_COLUMN_KEYS];

type SortOrder = 'by_model_type_color' | 'by_chassis' | 'by_receive_date' | 'by_product_group';
type StockStatusFilter = 'all' | 'new' | 'used';
type PrintType = 'horizontal' | 'vertical';

interface InventoryVehicle {
  id: number;
  chassis_no: string;
  brand: string;
  model_desc: string;
  color: string;
  product_type?: string;
  type_code?: string;
  engine_size?: number;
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

  const _presenceAuth = useAuth();
  const _presenceAccount = _presenceAuth?.account;
  const _presenceUserName = _presenceAccount ? `${_presenceAccount.acc_fname || ''} ${_presenceAccount.acc_lname || ''}`.trim() || _presenceAccount.acc_user || 'User' : 'User';
  usePresence(
    _presenceUserName,
    'report-page',
    _presenceAccount?.branch_name || 'Sunshine',
    _presenceAccount?.department || 'ไม่ระบุแผนก'
  );
  const navigate = useNavigate();
  const scrollRef = useRef<HTMLDivElement>(null);
  const resultRef = useRef<HTMLDivElement>(null);
  const [processedData, setProcessedData] = useState<InventoryVehicle[]>([]);
  const [isFilterExpanded, setIsFilterExpanded] = useState(true);

  const { items } = useStStockReceive();
  const { items: warehouses } = useStockWarehouse();
  const { brands, models, colors } = useMotorcycleCategories();
  const { data: productTypes } = usePdProductTypeVehicle();
  const typeCodeOptions = models.map((m) => ({ code: `M-${m.model_id}`, name: m.model_name }));

  const [filters, setFilters, resetFilters] = useLocalStorageState('stock.report.inventory.filters', {
    date_as_of: new Date().toISOString().split('T')[0] || '',
    brand: '', brand_name: '',
    model: '', model_name: '',
    type_code: '', type_code_name: '',
    warehouse_id: '', warehouse_name: '',
    color: '', color_name: '',
    engine_size_min: '0',
    product_type: '', product_type_name: '',
    creditor_code: '', creditor_name: '',
  });

  const [sortOrder, setSortOrder] = useState<SortOrder>('by_model_type_color');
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
    brand: false, model: false, type_code: false, warehouse: false,
    color: false, product_type: false, creditor: false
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
        if (filters.product_type && v.product_type !== filters.product_type) return false;
        if (filters.type_code && v.type_code !== filters.type_code) return false;
        if (filters.engine_size_min && Number.parseFloat(filters.engine_size_min) > 0 && Number(v.engine_size) < Number.parseFloat(filters.engine_size_min)) return false;
        return true;
      })
      .sort((a, b) => {
        if (sortOrder === 'by_chassis') return (a.chassis_no ?? '').localeCompare(b.chassis_no ?? '');
        if (sortOrder === 'by_receive_date') return (a.receive_date ?? '').localeCompare(b.receive_date ?? '');
        const am = `${a.brand} ${a.model_desc} ${a.color}`;
        const bm = `${b.brand} ${b.model_desc} ${b.color}`;
        return am.localeCompare(bm);
      });
  }, [items, filters.date_as_of, filters.brand, filters.model, filters.color, filters.creditor_code, filters.warehouse_id, filters.product_type, filters.type_code, filters.engine_size_min, sortOrder]);

  const {
    currentPage, pageSize, paginatedItems: paginatedResults, totalItems: totalResults,
    setCurrentPage, setPageSize,
  } = usePagination(processedData);

  const handleResetFilters = () => {
    resetFilters();
    setSortOrder('by_model_type_color');
    setStockStatus('all');
    setProcessedData([]);
  };

  const agingBadge = (days: number) => {
    if (Number.isNaN(days)) return '-';
    if (days > 180) return <BodyText as="span" className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-rose-50 text-rose-600 border border-rose-100">{days} วัน</BodyText>;
    if (days > 90) return <BodyText as="span" className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-amber-50 text-amber-600 border border-amber-100">{days} วัน</BodyText>;
    return <BodyText as="span" className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-primary-50 text-primary-600 border border-primary-100">{days} วัน</BodyText>;
  };

  const columnDefs = useMemo(
    () => [
      {
        key: 'index',
        header: '#',
        align: 'center' as const,
        width: '60px',
        sortable: false,
        render: (_row: InventoryVehicle, index?: number) => (
          <BodyText as="span" className="text-slate-400 font-medium font-mono text-xs">
            {(currentPage - 1) * pageSize + (index ?? 0) + 1}
          </BodyText>
        ),
      },
      {
        key: 'chassis_no',
        header: 'เลขตัวถัง (VIN)',
        render: (row: InventoryVehicle) => (
          <BodyText as="span" className="text-primary-600 font-bold tracking-wider font-mono text-sm">{row.chassis_no || '-'}</BodyText>
        ),
      },
      {
        key: 'brand_model',
        header: 'ยี่ห้อ / รุ่นรถ',
        render: (row: InventoryVehicle) => (
          <BodyText as="span" className="text-slate-800 font-bold text-sm">{row.brand} {row.model_desc}</BodyText>
        ),
      },
      {
        key: 'color',
        header: 'สีรถ',
        render: (row: InventoryVehicle) => (
          <BodyText as="span" className="text-slate-600 font-medium text-sm">{row.color}</BodyText>
        ),
      },
      {
        key: 'warehouse_name',
        header: 'คลังสินค้า',
        render: (row: InventoryVehicle) => (
          <BodyText as="span" className="text-slate-700 font-bold text-sm">{row.warehouse_name || '-'}</BodyText>
        ),
      },
      {
        key: 'status',
        header: 'สถานะ',
        align: 'center' as const,
        render: (row: InventoryVehicle) =>
          row.stock_status ? (
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-50 text-blue-700 border border-blue-100 uppercase tracking-wider">
              {row.stock_status}
            </span>
          ) : '-',
      },
      {
        key: 'aging',
        header: 'อายุสต็อก',
        align: 'center' as const,
        render: (row: InventoryVehicle) => agingBadge(row.aging_days),
      },
    ],
    [currentPage, pageSize],
  );

  const { visibleColumns, handleColumnOrderChange, columnPickerProps } = useStockTableColumns(
    columnDefs,
    {
      allKeys: INVENTORY_ALL_COLUMN_KEYS,
      defaultVisibleKeys: INVENTORY_DEFAULT_VISIBLE_KEYS,
      pinnedKeys: ['index'],
      storageKey: 'stock.report.inventory.columns',
    },
  );

  return (
    <div className="flex flex-col h-full bg-slate-50/50 overflow-hidden">
      {/* Top Bar */}
      <div className="sticky top-0 z-50 backdrop-blur-md bg-white/95 px-8 py-4 border-b border-zinc-200 flex items-center justify-between gap-4 shrink-0 shadow-sm">
        <div className="flex-1 flex items-center gap-3">
          <button onClick={() => navigate('/stock/report')} className="p-2.5 bg-zinc-50 hover:bg-slate-100 text-slate-500 rounded-xl transition-all border border-zinc-200 active:scale-95"><FaArrowLeft size={16} /></button>
          <div className="flex items-baseline gap-4">
            <PageHeader
              icon={TbChartBar}
              title="รายงานสินค้าคงเหลือ(รถ)"
              breadcrumbs={[
                { label: 'สต็อกสินค้า', onClick: () => navigate('/stock') },
                { label: 'รายงาน', onClick: () => navigate('/stock/report') },
                { label: 'รายงานสินค้าคงเหลือ(รถ)', active: true }
              ]}
            />
          </div>
        </div>

        <div className="flex items-center gap-3">
          {processedData.length > 0 && (
            <>
              <Button 
                variant="outline" 
                size="md" 
                icon={TbDownload} 
                onClick={() => exportRawToExcel(processedData, 'InventoryReport.xlsx')}
              >
                Export Excel
              </Button>
              <Button 
                variant="outline" 
                size="md" 
                icon={TbPrinter} 
                onClick={() => globalThis.print()}
              >
                Print
              </Button>
            </>
          )}
          <Button
            variant="primary"
            size="md"
            icon={TbPlayerPlay}
            onClick={() => {
              setProcessedData(allVehicles);
              setShouldScroll(true);
            }}
          >
            ประมวลผลหน้าจอ
          </Button>
        </div>
      </div>

      {/* Main Content */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto custom-scrollbar p-8 space-y-6">
        
        {/* Unified Filter Card */}
        <div className="bg-white rounded-xl border border-zinc-200 shadow-sm overflow-hidden transition-all duration-300">
          <div 
            onClick={() => setIsFilterExpanded(!isFilterExpanded)}
            className="px-6 py-4 border-b border-zinc-100 flex items-center justify-between cursor-pointer hover:bg-zinc-50/50 transition-colors"
          >
            <div className="flex items-center gap-2 text-slate-700">
              <TbFilter className="text-primary-500" size={20} />
              <SectionTitle as="h3" className="text-sm font-bold m-0 uppercase tracking-wider">เงื่อนไขการออกรายงาน</SectionTitle>
            </div>
            <button className="text-slate-400 hover:text-slate-600 transition-colors">
              {isFilterExpanded ? <TbChevronUp size={20} /> : <TbChevronDown size={20} />}
            </button>
          </div>

          {isFilterExpanded && (
            <div className="p-6 space-y-6">
              {/* Lookup Parameters Grid */}
              <FormSection title="เงื่อนไขการออกรายงาน" cols={4} showDivider={false}>
                <DatePicker label="ณ วันที่" value={filters.date_as_of} onChange={(val) => setFilters(p => ({ ...p, date_as_of: val || '' }))} />
                <LookupField label="ยี่ห้อ" value={filters.brand_name} onClick={() => setModal('brand', true)} />
                <LookupField label="รุ่นสินค้าย่อย" value={filters.model_name} onClick={() => setModal('model', true)} />
                <LookupField label="แบบรถ" value={filters.type_code_name} onClick={() => setModal('type_code', true)} />

                <LookupField label="คลังสินค้าที่เก็บ" value={filters.warehouse_name} onClick={() => setModal('warehouse', true)} />
                <LookupField label="สีรถ" value={filters.color_name} onClick={() => setModal('color', true)} />
                <InputField 
                  label="ขนาดกระบอกสูบ (ซีซี)"
                  value={filters.engine_size_min === '0' ? '' : filters.engine_size_min} 
                  onChange={(e) => setFilters(p => ({ ...p, engine_size_min: e.target.value.replace(/[^0-9.]/g, '') }))} 
                  placeholder="เช่น 110"
                />
                <LookupField label="ประเภทสินค้า" value={filters.product_type_name} onClick={() => setModal('product_type', true)} />
                <LookupField label="เจ้าหนี้" value={filters.creditor_name} onClick={() => setModal('creditor', true)} />
              </FormSection>

              {/* Segmented Options */}
              <div className="pt-4 border-t border-zinc-100 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                <div className="flex flex-wrap items-center gap-6">
                  {/* Sorting Order */}
                  <SegmentedControl
                    label="การเรียงลำดับ"
                    value={sortOrder}
                    onChange={(val) => setSortOrder(val as SortOrder)}
                    options={[
                      { label: 'ยี่ห้อ/รุ่น/สี', value: 'by_model_type_color' },
                      { label: 'เลขตัวถัง', value: 'by_chassis' },
                      { label: 'วันที่รับเข้า', value: 'by_receive_date' },
                      { label: 'กลุ่มสินค้า', value: 'by_product_group' },
                    ]}
                  />

                  {/* Stock Status Selector */}
                  <SegmentedControl
                    label="สภาพรถ"
                    value={stockStatus}
                    onChange={(val) => setStockStatus(val as StockStatusFilter)}
                    options={[
                      { label: 'ทั้งหมด', value: 'all' },
                      { label: 'เฉพาะรถใหม่', value: 'new' },
                      { label: 'เฉพาะรถเก่า', value: 'used' },
                    ]}
                  />

                  {/* Print Layout Orientation */}
                  <SegmentedControl
                    label="การวางแนวเอกสาร"
                    value={printType}
                    onChange={(val) => setPrintType(val as PrintType)}
                    options={[
                      { label: 'แนวนอน', value: 'horizontal' },
                      { label: 'แนวตั้ง', value: 'vertical' },
                    ]}
                  />
                </div>

                <div className="flex items-center gap-3 self-end lg:self-center">
                  <Button
                    variant="outline"
                    size="sm"
                    icon={TbRefresh}
                    onClick={handleResetFilters}
                  >
                    ล้างเงื่อนไขทั้งหมด
                  </Button>
                  <Button
                    variant="primary"
                    size="sm"
                    icon={TbPlayerPlay}
                    onClick={() => {
                      setProcessedData(allVehicles);
                      setShouldScroll(true);
                    }}
                  >
                    เริ่มประมวลผล
                  </Button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Results Section */}
        {processedData.length > 0 ? (
          <div ref={resultRef} className="space-y-6 transition-all duration-500">
            {/* Dashboard Metrics Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-white p-5 rounded-xl border border-zinc-200 shadow-sm flex items-center gap-4 hover:shadow-md transition-shadow">
                <div className="w-12 h-12 rounded-xl bg-primary-50 text-primary-500 flex items-center justify-center shrink-0 border border-primary-100">
                  <TbChecklist size={24} />
                </div>
                <div>
                  <div className="text-[11px] font-bold text-slate-400 tracking-wider uppercase">จำนวนรถยนต์คงเหลือทั้งหมด</div>
                  <div className="text-2xl font-black text-slate-800 tracking-tight mt-1">{processedData.length} <span className="text-sm font-medium text-slate-400">คัน</span></div>
                </div>
              </div>

              <div className="bg-white p-5 rounded-xl border border-zinc-200 shadow-sm flex items-center gap-4 hover:shadow-md transition-shadow">
                <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-500 flex items-center justify-center shrink-0 border border-emerald-100">
                  <TbCalendarStats size={24} />
                </div>
                <div>
                  <div className="text-[11px] font-bold text-slate-400 tracking-wider uppercase">อายุเฉลี่ยของสต็อกสินค้า</div>
                  <div className="text-2xl font-black text-slate-800 tracking-tight mt-1">
                    {Math.round(processedData.reduce((acc, row) => acc + (row.aging_days || 0), 0) / processedData.length)} <span className="text-sm font-medium text-slate-400">วัน</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Dashboard Table wrapper */}
            <div className="bg-white rounded-xl border border-zinc-200 shadow-sm overflow-hidden">
              <StockHistoryTable
                title="รายการสินค้าคงเหลือ(รถ)"
                subtitle={`ข้อมูล ณ วันที่ออกรายงาน | รถทั้งหมด ${processedData.length} คัน`}
                icon={TbChartBar}
                headerActions={<StockColumnPicker {...columnPickerProps} />}
                data={paginatedResults}
                visibleColumns={visibleColumns}
                onColumnOrderChange={handleColumnOrderChange}
                pagination={{
                  currentPage,
                  totalItems: totalResults,
                  pageSize,
                  onPageChange: setCurrentPage,
                  onPageSizeChange: (size) => { setPageSize(size); setCurrentPage(1); }
                }}
                footer={
                  <div className="bg-zinc-50/70 px-8 py-5 border-t border-zinc-200 flex items-center justify-end font-sans font-bold">
                    <div className="flex items-center gap-3">
                      <span className="text-slate-400 text-xs tracking-wider uppercase font-semibold">ยอดคงเหลือรวมทั้งสิ้น:</span>
                      <span className="text-[17px] font-black text-primary-600 font-mono bg-white px-4 py-1.5 rounded-xl border border-zinc-200 shadow-inner">{processedData.length.toLocaleString()} คัน</span>
                    </div>
                  </div>
                }
              />
            </div>
          </div>
        ) : (
          /* Empty / Placeholder State */
          <div className="bg-white rounded-xl border border-zinc-200 py-28 text-center shadow-sm">
            <div className="w-20 h-20 bg-zinc-50 rounded-full flex items-center justify-center mx-auto mb-4 border border-zinc-200/50 shadow-inner">
              <TbChartBar className="w-10 h-10 text-slate-300" />
            </div>
            <SectionTitle as="h4" className="text-lg font-bold text-slate-700">กรุณาเลือกเงื่อนไขและเริ่มประมวลผล</SectionTitle>
            <BodyText as="p" className="text-xs text-slate-400 mt-2 max-w-sm mx-auto leading-relaxed">
              ระบุวันและฟิลเตอร์ต่างๆ เพื่อตรวจสอบสต็อกสินค้าคงเหลือตามเงื่อนไข จากนั้นกดปุ่ม <span className="font-bold text-primary-500">"เริ่มประมวลผล"</span> หรือ <span className="font-bold text-primary-500">"ประมวลผลหน้าจอ"</span>
            </BodyText>
          </div>
        )}
      </div>

      {/* Lookup Modals */}
      <LookupModal open={modals.brand} title="เลือกยี่ห้อ" columns={[{ key: 'brand_code', label: 'รหัส' }, { key: 'brand_name', label: 'ยี่ห้อ' }]} data={brands} onClose={() => setModal('brand', false)} onSelect={(b: any) => { setFilters(p => ({ ...p, brand: String(b.brand_id), brand_name: String(b.brand_name) })); setModal('brand', false); }} />
      <LookupModal open={modals.model} title="เลือกรุ่นสินค้าย่อย" columns={[{ key: 'model_code', label: 'รหัส' }, { key: 'model_name', label: 'ชื่อรุ่น' }]} data={models.filter(m => !filters.brand || m.brand_id === Number(filters.brand))} onClose={() => setModal('model', false)} onSelect={(m: any) => { setFilters(p => ({ ...p, model: String(m.model_id), model_name: String(m.model_name) })); setModal('model', false); }} />
      <LookupModal open={modals.type_code} title="เลือกแบบ" columns={[{ key: 'code', label: 'รหัส' }, { key: 'name', label: 'ชื่อแบบ' }]} data={typeCodeOptions} onClose={() => setModal('type_code', false)} onSelect={(t: any) => { setFilters(p => ({ ...p, type_code: String(t.code), type_code_name: String(t.name) })); setModal('type_code', false); }} />
      <LookupModal open={modals.warehouse} title="เลือกคลังที่เก็บ" columns={[{ key: 'warehouse_code', label: 'รหัส' }, { key: 'warehouse_name', label: 'ชื่อคลัง' }]} data={warehouses} onClose={() => setModal('warehouse', false)} onSelect={(w: any) => { setFilters(p => ({ ...p, warehouse_id: String(w.warehouse_id), warehouse_name: String(w.warehouse_name) })); setModal('warehouse', false); }} />
      <LookupModal open={modals.color} title="เลือกสี" columns={[{ key: 'color_code', label: 'รหัส' }, { key: 'color_name', label: 'ชื่อสี' }]} data={colors} onClose={() => setModal('color', false)} onSelect={(c: any) => { setFilters(p => ({ ...p, color: String(c.color_id || c.coler_id), color_name: String(c.color_name || c.coler_name) })); setModal('color', false); }} />
      <LookupModal open={modals.product_type} title="เลือกประเภทสินค้า" columns={[{ key: 'code', label: 'รหัส' }, { key: 'name', label: 'ประเภท' }]} data={productTypes} onClose={() => setModal('product_type', false)} onSelect={(t: any) => { setFilters(p => ({ ...p, product_type: String(t.code), product_type_name: String(t.name) })); setModal('product_type', false); }} />
      <LookupModal open={modals.creditor} title="เลือกเจ้าหนี้" columns={[{ key: 'supplier_id', label: 'รหัส' }, { key: 'creditor_name', label: 'ชื่อเจ้าหนี้' }]} data={Array.from(new Map(items.map(i => [i.supplier_id, { supplier_id: i.supplier_id, creditor_name: i.creditor_name }])).values())} onClose={() => setModal('creditor', false)} onSelect={(c: any) => { setFilters(p => ({ ...p, creditor_code: String(c.supplier_id), creditor_name: String(c.creditor_name) })); setModal('creditor', false); }} />

      <ScrollToTop containerRef={scrollRef} />
    </div>
  );
};

export default ReportInventoryPage;

