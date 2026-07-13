import { usePresence } from '@/regionAPI/presence/queries';
import { 
  LookupModal, PageHeader, ScrollToTop,
  Button, DatePicker, InputField, LookupField, SegmentedControl,
  BodyText, SectionTitle,
} from '@/components';
import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { exportRawToExcel } from '@/regionAPI/st/st_excel_utils/utils/excelUtils';
import { FaArrowLeft } from 'react-icons/fa6';
import { TbFilter, TbUser, TbTableExport, TbRefresh, TbDownload } from 'react-icons/tb';
import { useStStockReceive } from '@/regionAPI/st/st_stock_receive';
import { useSetupBranch as useStockBranch } from '@/regionAPI/og/og_branch/useSetupBranch';
import { usePdProductTypeVehicle } from '@/regionAPI/pd/pd_product_type_vehicle/queries';
import { useMotorcycleCategories as useSetupProduct } from '@/regionAPI/pd/pd_motorcycles';
import { useAuth } from '@/regionAPI/auth/useAuth';

import type { Account } from '@/regionAPI/auth/types';
import { StockReceiveItem, ReceiveVehicleItem } from '@/regionAPI/st/st_stock_receive/types';

type ProductStatus = 'new' | 'used' | 'all';

interface InventoryExcelItem extends ReceiveVehicleItem {
  receive_date: string;
  receive_id: string;
  branch_id: number;
}

const ReportInventoryExcelPage = () => {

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
  const { items } = useStStockReceive();
  const { items: branches } = useStockBranch();
  const { brands, models, colors } = useSetupProduct();
  const { data: productTypes } = usePdProductTypeVehicle();
  const typeCodeOptions = models.map((m) => ({ code: `M-${m.model_id}`, name: m.model_name }));
  const auth = useAuth();
  const account = auth?.account as Account | null;
  const userName = account ? `${account.acc_fname} ${account.acc_lname}` : 'แอดมินระบบ';

  const [filters, setFilters] = useState({
    storage_status: '', storage_status_name: '',
    date_as_of: new Date().toISOString().split('T')[0] || '',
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
    branch_id: item.branch_id,
  }))).filter((v: InventoryExcelItem) => {
    if (filters.date_as_of && v.receive_date > filters.date_as_of) return false;
    if (filters.brand_name && !v.brand?.toLowerCase().includes(filters.brand_name.toLowerCase())) return false;
    if (filters.model_name && !v.model_desc?.toLowerCase().includes(filters.model_name.toLowerCase())) return false;
    if (filters.color && !v.color?.toLowerCase().includes(filters.color_name.toLowerCase())) return false;
    if (filters.storage_status && String(v.branch_id) !== filters.storage_status) return false;
    if (filters.product_type && v.product_type !== filters.product_type) return false;
    if (filters.type_code && v.type_code !== filters.type_code) return false;
    if (filters.engine_size_min && Number.parseFloat(filters.engine_size_min) > 0) {
      const sizeMatch = v.model_desc?.match(/\d+/);
      if (sizeMatch && Number.parseInt(sizeMatch[0]) < Number.parseInt(filters.engine_size_min)) return false;
    }
    return true;
  });

  const handleResetFilters = () => {
    setFilters({
      storage_status: '', storage_status_name: '',
      date_as_of: new Date().toISOString().split('T')[0] || '',
      product_type: '', product_type_name: '',
      brand: '', brand_name: '',
      model: '', model_name: '',
      type_code: '', type_code_name: '',
      color: '', color_name: '',
      engine_size_min: '0',
    });
    setProductStatus('all');
    setIncludeReserved(false);
  };

  return (
    <div className="flex flex-col h-full bg-slate-50/50 overflow-hidden">
      {/* Top Bar */}
      <div className="sticky top-0 z-50 backdrop-blur-md bg-white/95 px-8 py-4 border-b border-zinc-200 flex items-center justify-between gap-4 shrink-0 shadow-sm">
        <div className="flex-1 flex items-center gap-3">
          <button onClick={() => navigate('/stock/report')} className="p-2.5 bg-zinc-50 hover:bg-slate-100 text-slate-500 rounded-xl transition-all border border-zinc-200 active:scale-95"><FaArrowLeft size={16} /></button>
          <div className="flex items-baseline gap-4">
            <PageHeader
              icon={TbTableExport}
              title="รายงานสินค้าคงเหลือ (Excel)"
              breadcrumbs={[
                { label: 'สต็อกสินค้า', onClick: () => navigate('/stock') },
                { label: 'รายงาน', onClick: () => navigate('/stock/report') },
                { label: 'ส่งออกข้อมูลสินค้าคงเหลือ', active: true }
              ]}
            />
          </div>
        </div>

        <div className="flex items-center gap-3">
          <Button 
            variant="primary" 
            size="md" 
            icon={TbDownload} 
            onClick={() => exportRawToExcel(allVehicles, 'InventoryExcelReport.xlsx')}
          >
            ส่งออกข้อมูล Excel
          </Button>
        </div>
      </div>

      {/* Main Content */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto custom-scrollbar p-8 space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
          {/* Left/Middle Column: Form Filters */}
          <div className="lg:col-span-2 bg-white rounded-xl border border-zinc-200 p-6 space-y-6 shadow-sm">
            <div className="flex items-center gap-2 pb-4 border-b border-zinc-100">
              <TbFilter className="text-primary-500" size={20} />
              <SectionTitle as="h3" className="text-base font-bold m-0 uppercase tracking-wider">เงื่อนไขการส่งออกข้อมูล</SectionTitle>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <LookupField label="สถานที่เก็บ" value={filters.storage_status_name} onClick={() => setModal('storage_status', true)} />
              <DatePicker label="ณ วันที่" value={filters.date_as_of} onChange={(val) => setFilters(p => ({ ...p, date_as_of: val || '' }))} />

              <LookupField label="ประเภทสินค้า" value={filters.product_type_name} onClick={() => setModal('product_type', true)} />
              <LookupField label="ยี่ห้อ" value={filters.brand_name} onClick={() => setModal('brand', true)} />

              <LookupField label="รุ่นสินค้าย่อย" value={filters.model_name} onClick={() => setModal('model', true)} />
              <LookupField label="แบบ" value={filters.type_code_name} onClick={() => setModal('type_code', true)} />

              <LookupField label="สีรถ" value={filters.color_name} onClick={() => setModal('color', true)} />
              <InputField 
                label="ขนาดกระบอกสูบ (ซีซี)"
                value={filters.engine_size_min === '0' ? '' : filters.engine_size_min} 
                onChange={(e) => setFilters(p => ({ ...p, engine_size_min: e.target.value.replace(/[^0-9.]/g, '') }))} 
                placeholder="เช่น 110"
              />
            </div>

            <div className="pt-4 border-t border-zinc-100 flex flex-wrap gap-6 items-center justify-between">
              <div className="flex flex-wrap gap-6 items-center">
                <SegmentedControl
                  label="สถานะสินค้า"
                  value={productStatus}
                  onChange={(val) => setProductStatus(val as ProductStatus)}
                  options={[
                    { label: 'ทั้งหมด', value: 'all' },
                    { label: 'เฉพาะของใหม่', value: 'new' },
                    { label: 'เฉพาะมือสอง', value: 'used' },
                  ]}
                />

                <SegmentedControl
                  label="ข้อมูลการจอง"
                  value={includeReserved ? 'yes' : 'no'}
                  onChange={(val) => setIncludeReserved(val === 'yes')}
                  options={[
                    { label: 'ไม่รวมรถจอง', value: 'no' },
                    { label: 'รวมรถจอง', value: 'yes' },
                  ]}
                />
              </div>

              <Button
                variant="outline"
                size="sm"
                icon={TbRefresh}
                onClick={handleResetFilters}
              >
                ล้างเงื่อนไข
              </Button>
            </div>
          </div>

          {/* Right Column: Information & Forecast */}
          <div className="space-y-6">
            {/* Forecast Card */}
            <div className="bg-slate-900 rounded-xl border border-slate-800 p-6 text-white shadow-xl relative overflow-hidden">
              <div className="absolute right-0 bottom-0 translate-x-4 translate-y-4 opacity-5 pointer-events-none">
                <TbTableExport size={160} />
              </div>
              <div className="flex justify-between items-center">
                <div className="text-[11px] font-bold text-slate-400 tracking-wider uppercase">จำนวนรายการที่จะส่งออก</div>
                <TbTableExport className="text-primary-500" size={24} />
              </div>
              <div className="text-3xl font-black tracking-tight mt-3 mb-1 flex items-baseline gap-1">
                {allVehicles.length.toLocaleString()} <span className="text-sm font-semibold text-slate-400 uppercase">คัน</span>
              </div>
              <div className="text-xs text-slate-400">ระบบจะดึงข้อมูลรถคงเหลือตามเวลาจริงและฟิลเตอร์ที่ท่านเลือกด้านซ้าย</div>
            </div>

            {/* Instruction Box */}
            <div className="bg-amber-50 p-5 rounded-xl border border-amber-100 flex items-start gap-3">
              <div className="p-2 bg-amber-500 text-white rounded-lg shrink-0"><TbFilter size={20} /></div>
              <div>
                <SectionTitle as="h4" className="!text-sm font-bold text-amber-900">คำแนะนำการออกรายงาน</SectionTitle>
                <BodyText as="p" className="text-xs text-amber-700/90 mt-1 leading-relaxed">
                  ระบุเงื่อนไขต่างๆ เช่น ยี่ห้อ รุ่น สี หรือ ขนาดเครื่องยนต์ จากนั้นตรวจสอบจำนวนรายการคาดการณ์ในกล่องด้านบน แล้วคลิกปุ่ม <span className="font-bold text-amber-900">"ส่งออกข้อมูล Excel"</span> เพื่อดาวน์โหลดไฟล์
                </BodyText>
              </div>
            </div>

            {/* User Info */}
            <div className="bg-white p-5 rounded-xl border border-zinc-200 shadow-sm flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-zinc-50 border border-zinc-100 text-slate-500 flex items-center justify-center shrink-0">
                <TbUser size={20} />
              </div>
              <div>
                <div className="text-[10px] font-bold text-slate-400 tracking-wider uppercase">เจ้าหน้าที่ผู้ออกรายงาน</div>
                <div className="text-sm font-bold text-slate-800 mt-0.5">{userName}</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Lookup Modals */}
      <LookupModal open={modals.storage_status} title="เลือกสถานที่เก็บ" columns={[{ key: 'branch_code', label: 'รหัส' }, { key: 'branch_name', label: 'ชื่อสาขา' }]} data={branches} onClose={() => setModal('storage_status', false)} onSelect={(s: any) => { setFilters(p => ({ ...p, storage_status: String(s.branch_id), storage_status_name: String(s.branch_name) })); setModal('storage_status', false); }} />
      <LookupModal open={modals.product_type} title="เลือกประเภทสินค้า" columns={[{ key: 'code', label: 'รหัส' }, { key: 'name', label: 'ประเภท' }]} data={productTypes} onClose={() => setModal('product_type', false)} onSelect={(t: any) => { setFilters(p => ({ ...p, product_type: String(t.code), product_type_name: String(t.name) })); setModal('product_type', false); }} />
      <LookupModal open={modals.brand} title="เลือกยี่ห้อ" columns={[{ key: 'brand_code', label: 'รหัส' }, { key: 'brand_name', label: 'ยี่ห้อ' }]} data={brands} onClose={() => setModal('brand', false)} onSelect={(b: any) => { setFilters(p => ({ ...p, brand: String(b.brand_id), brand_name: String(b.brand_name) })); setModal('brand', false); }} />
      <LookupModal open={modals.model} title="เลือกรุ่นสินค้าย่อย" columns={[{ key: 'model_code', label: 'รหัส' }, { key: 'model_name', label: 'รุ่นสินค้าย่อย' }]} data={models.filter(m => !filters.brand || m.brand_id === Number(filters.brand))} onClose={() => setModal('model', false)} onSelect={(m: any) => { setFilters(p => ({ ...p, model: String(m.model_id), model_name: String(m.model_name) })); setModal('model', false); }} />
      <LookupModal open={modals.type_code} title="เลือกแบบ" columns={[{ key: 'code', label: 'รหัส' }, { key: 'name', label: 'แบบ' }]} data={typeCodeOptions} onClose={() => setModal('type_code', false)} onSelect={(t: any) => { setFilters(p => ({ ...p, type_code: String(t.code), type_code_name: String(t.name) })); setModal('type_code', false); }} />
      <LookupModal open={modals.color} title="เลือกสีรถ" columns={[{ key: 'color_code', label: 'รหัส' }, { key: 'color_name', label: 'สีรถ' }]} data={colors} onClose={() => setModal('color', false)} onSelect={(c: any) => { setFilters(p => ({ ...p, color: String(c.color_id || c.coler_id), color_name: String(c.color_name || c.coler_name) })); setModal('color', false); }} />
      <ScrollToTop containerRef={scrollRef} />
    </div>
  );
};

export default ReportInventoryExcelPage;
