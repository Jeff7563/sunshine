import { useState, useMemo, useRef } from 'react';
import { FaListUl, FaRegFileExcel, FaFloppyDisk } from 'react-icons/fa6';
import { TbTools, TbFileCheck, TbCurrencyBaht, TbBuildingWarehouse, TbHistory, TbSearch } from 'react-icons/tb';
import * as XLSX from 'xlsx';
import { Alert } from '@/utils/sweetalert';
import { useStockRepair } from '../hooks/useStockRepair';
<<<<<<< HEAD:frontend/src/features/stock/stock-repair/pages/RepairHistoryPage.tsx
import { PageHeader, Pagination, LookupModal, DashboardMainTable, ScrollToTop } from '@/components';
import { formatDate } from '../../utils/formatDate';
import { usePagination } from '../../hooks/usePagination';
import type { StockRepairItem, RepairLineItem, RepairLineFormData } from '../types';
=======
import { useVehicleMaster } from '../../../hooks/useVehicleMaster';
import { PageHeader, LookupModal, DashboardMainTable, ScrollToTop } from '@/components';
import { formatDate } from '../../../utils/formatDate';
import { usePagination } from '../../../hooks/usePagination';
import type { StockRepairItem, RepairLineItem } from '../types';
>>>>>>> 44f17c4e4a49ce39adba1ae11a3165b483a92c4b:frontend/src/features/stock/st/stock-repair/pages/RepairHistoryPage.tsx

interface RepairTotals {
  cost: number;
  vat: number;
  total: number;
}

interface ExcelRepairRow {
  job_no?: string;
  chassis_no?: string;
  brand?: string;
  model?: string;
  cost?: string | number;
}

const RepairHistoryPage = () => {
  const { items, setItems } = useStockRepair();
  const [searchTerm, setSearchTerm] = useState('');
  const [chassisModalOpen, setChassisModalOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const mockVehicles = [{ 
    chassis_no: 'MRHGB2120NY000001', brand: 'Honda', model: 'PCX160', sub_model: 'Standard', color: 'ขาว Pearl', license_plate: '1กข-1234'
  }];

  const handleFileImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const data = event.target?.result;
        if (!data) return;
        const workbook = XLSX.read(data, { type: 'binary' });
        const firstSheetName = workbook.SheetNames[0];
        if (!firstSheetName) return;
        const sheet = workbook.Sheets[firstSheetName];
        if (!sheet) return;
        const json = XLSX.utils.sheet_to_json<ExcelRepairRow>(sheet);
        if (json.length === 0) return;
        const lastId = Math.max(...items.map((i: StockRepairItem) => i.id || 0), 0);
        const importedItems: StockRepairItem[] = json.map((row, index) => {
          const subtotal = Number(row.cost) || 0;
          return {
            id: lastId + index + 1, job_no: row.job_no || `IMP-${Date.now()}-${index}`,
            record_date: new Date().toISOString().split('T')[0], branch_id: 1, chassis_no: row.chassis_no || '',
            brand: row.brand || '', model_name: row.model || '', model_desc: row.model || '', sub_model: '', color: '', license_plate: '',
            staff_id: 'SYSTEM', mechanic_id: 'M001', vat_rate: 7, current_status: 'pending',
            repair_items: [{ id: Date.now() + index, item_name: 'นำเข้าจาก Excel', quantity: 1, unit_cost: subtotal, item_vat: subtotal * 0.07, total_inc_vat: subtotal * 1.07 }]
          };
        });
        setItems((prev) => [...prev, ...importedItems]);
        Alert.success(`นำเข้า ${importedItems.length} รายการ`);
      } catch (error) { Alert.error('ข้อผิดพลาด', 'รูปแบบไฟล์ไม่ถูกต้อง'); }
    };
    reader.readAsBinaryString(file);
    e.target.value = '';
  };

  const filteredItems = useMemo(() => {
    return items.filter(i => (i.job_no || '').toLowerCase().includes(searchTerm.toLowerCase()) || (i.chassis_no || '').toLowerCase().includes(searchTerm.toLowerCase()));
  }, [items, searchTerm]);

  const { currentPage, pageSize, paginatedItems, totalItems, setCurrentPage, setPageSize } = usePagination(filteredItems);

  const totals = useMemo(() => {
    return filteredItems.reduce((acc: RepairTotals, item: StockRepairItem) => {
      const subtotal = item.repair_items.reduce((s: number, l: RepairLineItem) => s + (l.quantity * l.unit_cost), 0);
      return { cost: acc.cost + subtotal, vat: acc.vat + (subtotal * 0.07), total: acc.total + (subtotal * 1.07) };
    }, { cost: 0, vat: 0, total: 0 });
  }, [filteredItems]);

  const fmt = (n: number) => n.toLocaleString('th-TH', { minimumFractionDigits: 2 });

  return (
    <div className="space-y-8    max-w-[1600px] mx-auto">
      <input type="file" ref={fileInputRef} onChange={handleFileImport} accept=".xlsx, .xls" className="hidden" />
      <PageHeader icon={TbTools} title="สอบถามรายการซ่อมแต่ละคัน" breadcrumbs={[{ label: 'สินค้าคงคลัง' }, { label: 'งานซ่อม' }, { label: 'ประวัติการซ่อมบำรุง', active: true }]} />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-[2rem] shadow-sm border border-gray-100 p-8 flex items-center gap-6 relative overflow-hidden group">
          <div className="p-4 bg-gray-50 rounded-2xl border border-gray-100 text-gray-400 group-hover:bg-gray-900 group-hover:text-orange-500 transition-all shadow-inner"><TbHistory size={32} /></div>
          <div>
            <p className="text-sm font-semibold text-gray-400 uppercase tracking-widest mb-2 leading-none">จำนวนรายการรวม</p>
            <p className="text-3xl font-semibold text-gray-950 tracking-tight leading-none">{totalItems.toLocaleString()} <span className="text-sm font-semibold text-gray-300 uppercase tracking-widest ml-1">รายการ</span></p>
          </div>
        </div>
        <div className="bg-white rounded-[2rem] shadow-sm border border-gray-100 p-8 flex items-center gap-6 relative overflow-hidden group">
          <div className="p-4 bg-gray-50 rounded-2xl border border-gray-100 text-gray-400 group-hover:bg-gray-900 group-hover:text-orange-500 transition-all shadow-inner"><TbCurrencyBaht size={32} /></div>
          <div>
            <p className="text-sm font-semibold text-gray-400 uppercase tracking-widest mb-2 leading-none">ต้นทุนสะสม (ก่อนภาษี)</p>
            <p className="text-3xl font-semibold text-gray-950 tracking-tight leading-none tabular-nums">{fmt(totals.cost)}</p>
          </div>
        </div>
        <div className="bg-white rounded-[2rem] shadow-sm border-2 border-orange-500 p-8 flex items-center gap-6 relative overflow-hidden group shadow-lg shadow-orange-200/20">
          <div className="p-4 bg-orange-500 rounded-2xl text-white group-hover:bg-gray-950 group-hover:text-orange-500 transition-all shadow-lg shadow-orange-200/50"><TbFileCheck size={32} /></div>
          <div>
            <p className="text-sm font-semibold text-orange-400 uppercase tracking-widest mb-2 leading-none">ยอดรวมสุทธิ (รวมภาษี)</p>
            <p className="text-3xl font-semibold text-orange-600 tracking-tight leading-none tabular-nums">{fmt(totals.total)}</p>
          </div>
        </div>
      </div>

      <DashboardMainTable
        title="ประวัติงานซ่อมและเบิกอะไหล่"
        subtitle="ประวัติกิจกรรมการซ่อมและการเบิกจ่ายอะไหล่สะสม"
        icon={TbTools}
        headerActions={
          <>
            <div className="flex items-center gap-3 bg-white px-5 py-2.5 rounded-2xl border-2 border-gray-800 shadow-sm transition-all focus-within:border-orange-500 group/search">
               <TbSearch size={18} className="text-gray-400 group-focus-within/search:text-orange-500" />
               <input type="text" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} placeholder="ค้นหา JOB / ตัวถัง..." className="text-sm font-bold outline-none w-48 bg-transparent text-gray-800 placeholder:text-gray-300" />
               <button onClick={() => setChassisModalOpen(true)} className="p-1.5 bg-gray-50 text-gray-400 rounded-lg hover:bg-orange-50 hover:text-orange-600 transition-all " title="เลือกจากรายการรถ"><TbBuildingWarehouse size={18} /></button>
            </div>
            <button onClick={() => fileInputRef.current?.click()} className="px-6 py-3 bg-orange-500 text-white rounded-2xl hover:bg-orange-600 text-sm font-semibold flex items-center gap-2 transition-all  shadow-lg shadow-orange-200/50 border border-orange-400">
              <FaRegFileExcel className="w-4 h-4" /> นำเข้า Excel
            </button>
          </>
        }
        data={paginatedItems}
        columns={[
          { 
            header: 'เลขที่ JOB', 
            key: 'job_no',
            render: (item) => <span className="text-base font-semibold text-gray-900 group-hover:text-orange-600 transition-colors">{item.job_no}</span>
          },
          { header: 'วันที่บันทึก', key: 'record_date', render: (item) => <span className="text-gray-600 text-sm font-semibold tabular-nums">{formatDate(item.record_date)}</span> },
          { header: 'หมายเลขตัวถัง', key: 'chassis_no', render: (item) => <span className="text-sm font-semibold text-gray-600 tracking-tight">{item.chassis_no}</span> },
          { 
            header: 'ราคา (ก่อนภาษี)', 
            align: 'right',
            render: (item) => <span className="text-right tabular-nums text-base font-semibold text-gray-700">{fmt(item.repair_items.reduce((s: number, l: RepairLineFormData) => s + ((l.quantity || 1) * l.unit_cost), 0))}</span>
          },
          { 
            header: 'ภาษีมูลค่าเพิ่ม', 
            align: 'right',
            render: (item) => <span className="text-right tabular-nums text-sm font-semibold text-gray-400 tracking-tight">{fmt(item.repair_items.reduce((s: number, l: RepairLineFormData) => s + ((l.quantity || 1) * l.unit_cost), 0) * 0.07)}</span>
          },
          { 
            header: 'ยอดรวมทั้งสิ้น', 
            align: 'right',
            render: (item) => <span className="text-right tabular-nums text-lg font-semibold text-orange-600 bg-orange-50/20 group-hover:bg-orange-50 transition-colors px-2 py-1 rounded-lg">{fmt(item.repair_items.reduce((s: number, l: RepairLineFormData) => s + ((l.quantity || 1) * l.unit_cost), 0) * 1.07)}</span>
          },
          {
            header: 'พนักงาน / ช่าง',
            align: 'center',
            render: (item) => (
              <div className="flex flex-col">
                <span className="text-sm font-semibold text-gray-600 uppercase tracking-widest">{item.staff_id}</span>
                <span className="text-xs font-semibold text-gray-400 italic">ช่าง: {item.mechanic_id}</span>
              </div>
            )
          }
        ]}
        footer={
          <div className="bg-gray-950 text-white border-t-2 border-orange-500 overflow-hidden">
            <div className="flex flex-col md:flex-row md:items-center justify-between">
               <div className="px-10 py-6 text-sm font-semibold uppercase tracking-widest text-gray-400 border-b md:border-b-0 md:border-r border-gray-800/50">สรุปยอดรวมทั้งสิ้น</div>
              <div className="flex-1 flex flex-wrap items-center justify-end gap-0">
                <div className="px-10 py-6 text-right tabular-nums text-lg font-semibold border-r border-gray-800/50 min-w-[180px]">
                  <span className="block text-sm text-gray-500 mb-1 uppercase tracking-widest">ต้นทุน</span>
                  {fmt(totals.cost)}
                </div>
                <div className="px-10 py-6 text-right tabular-nums text-base font-semibold text-gray-500 italic border-r border-gray-800/50 min-w-[150px]">
                  <span className="block text-sm text-gray-600 mb-1 uppercase tracking-widest">ภาษี (7%)</span>
                  {fmt(totals.vat)}
                </div>
                <div className="px-12 py-6 text-right tabular-nums text-2xl font-black text-orange-500 tracking-tighter bg-gray-900/50 min-w-[220px]">
                  <span className="block text-sm text-orange-400 mb-1 uppercase tracking-widest opacity-60">จำนวนเงินรวม</span>
                  {fmt(totals.total)}
                </div>
              </div>
            </div>
          </div>
        }
        pagination={{
          currentPage,
          totalItems,
          pageSize,
          onPageChange: setCurrentPage,
          onPageSizeChange: setPageSize
        }}
      />
      <LookupModal open={chassisModalOpen} title="ค้นหาเลขตัวถัง" lazy data={mockVehicles} columns={[{ key: 'chassis_no', label: 'เลขตัวถัง' }, { key: 'license_plate', label: 'เลขทะเบียน' }, { key: 'brand', label: 'ยี่ห้อ / รุ่น' }]} onSelect={v => { setSearchTerm(v.chassis_no); setChassisModalOpen(false); }} onClose={() => setChassisModalOpen(false)} />
      <ScrollToTop />
    </div>
  );
};

export default RepairHistoryPage;
