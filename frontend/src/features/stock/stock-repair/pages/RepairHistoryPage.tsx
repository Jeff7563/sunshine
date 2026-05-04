import { useState, useMemo, useRef } from 'react';
import { FaListUl, FaRegFileExcel, FaFloppyDisk } from 'react-icons/fa6';
import { TbTools, TbFileCheck, TbCurrencyBaht, TbBuildingWarehouse, TbHistory, TbSearch } from 'react-icons/tb';
import * as XLSX from 'xlsx';
import { Alert } from '@/utils/sweetalert';
import { useStockRepair } from '../hooks/useStockRepair';
import { PageHeader, Pagination, LookupModal, DashboardMainTable } from '../../components';
import { formatDate } from '../../utils/formatDate';
import { usePagination } from '../../hooks/usePagination';
import type { StockRepairItem, RepairLineItem } from '../types';

interface RepairTotals {
  cost: number;
  vat: number;
  total: number;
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
        const workbook = XLSX.read(data, { type: 'binary' });
        const json: any[] = XLSX.utils.sheet_to_json(workbook.Sheets[workbook.SheetNames[0]]);
        if (json.length === 0) return;
        const lastId = Math.max(...items.map((i: StockRepairItem) => i.id), 0);
        const importedItems: StockRepairItem[] = json.map((row: any, index: number) => {
          const subtotal = Number(row['cost']) || 0;
          return {
            id: lastId + index + 1, job_no: row['job_no'] || `IMP-${Date.now()}-${index}`,
            record_date: new Date().toISOString().split('T')[0], branch_id: 1, chassis_no: row['chassis_no'] || '',
            brand: row['brand'] || '', model: row['model'] || '', sub_model: '', color: '', license_plate: '',
            staff_id: 'SYSTEM', mechanic_id: 'M001', vat_rate: 7, current_status: 'A',
            repair_items: [{ id: Date.now() + index, item_name: 'นำเข้าจาก Excel', quantity: 1, unit_cost: subtotal, vat_amount: subtotal * 0.07, total_inc_vat: subtotal * 1.07 }]
          };
        });
        setItems((prev: StockRepairItem[]) => [...prev, ...importedItems]);
        Alert.toast(`นำเข้า ${importedItems.length} รายการ`, 'success');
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
      <PageHeader icon={TbTools} title="สอบถามรายการซ่อมแต่ละคัน" breadcrumbs={[{ label: 'Inventory' }, { label: 'Repair' }, { label: 'History Inquiry', active: true }]} />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-[2rem] shadow-sm border border-gray-100 p-8 flex items-center gap-6 relative overflow-hidden group">
          <div className="p-4 bg-gray-50 rounded-2xl border border-gray-100 text-gray-400 group-hover:bg-gray-900 group-hover:text-orange-500 transition-all shadow-inner"><TbHistory size={32} /></div>
          <div>
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-[0.2em] mb-2 leading-none">จำนวนรายการรวม (Total Jobs)</p>
            <p className="text-3xl font-bold text-gray-950 tracking-tight leading-none">{totalItems.toLocaleString()} <span className="text-sm font-bold text-gray-300 uppercase tracking-widest ml-1">Jobs</span></p>
          </div>
        </div>
        <div className="bg-white rounded-[2rem] shadow-sm border border-gray-100 p-8 flex items-center gap-6 relative overflow-hidden group">
          <div className="p-4 bg-gray-50 rounded-2xl border border-gray-100 text-gray-400 group-hover:bg-gray-900 group-hover:text-orange-500 transition-all shadow-inner"><TbCurrencyBaht size={32} /></div>
          <div>
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-[0.2em] mb-2 leading-none">มูลค่าต้นทุนสะสม (Subtotal)</p>
            <p className="text-3xl font-bold text-gray-950 tracking-tight leading-none tabular-nums">{fmt(totals.cost)}</p>
          </div>
        </div>
        <div className="bg-white rounded-[2rem] shadow-sm border-2 border-orange-500 p-8 flex items-center gap-6 relative overflow-hidden group shadow-lg shadow-orange-200/20">
          <div className="p-4 bg-orange-500 rounded-2xl text-white group-hover:bg-gray-950 group-hover:text-orange-500 transition-all shadow-lg shadow-orange-200/50"><TbFileCheck size={32} /></div>
          <div>
            <p className="text-[10px] font-bold text-orange-400 uppercase tracking-[0.2em] mb-2 leading-none">ยอดรวมสุทธิ (Grand Total)</p>
            <p className="text-3xl font-bold text-orange-600 tracking-tight leading-none tabular-nums">{fmt(totals.total)}</p>
          </div>
        </div>
      </div>

      <DashboardMainTable
        title="ประวัติงานซ่อมและเบิกอะไหล่"
        subtitle="Historical repair activities & parts withdrawal logs"
        icon={TbTools}
        headerActions={
          <>
            <div className="flex items-center gap-3 bg-white px-5 py-2.5 rounded-2xl border-2 border-gray-800 shadow-sm transition-all focus-within:border-orange-500 group/search">
               <TbSearch size={18} className="text-gray-400 group-focus-within/search:text-orange-500" />
               <input type="text" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} placeholder="ค้นหา JOB / ตัวถัง..." className="text-sm font-bold outline-none w-48 bg-transparent text-gray-800 placeholder:text-gray-300" />
               <button onClick={() => setChassisModalOpen(true)} className="p-1.5 bg-gray-50 text-gray-400 rounded-lg hover:bg-orange-50 hover:text-orange-600 transition-all " title="เลือกจากรายการรถ"><TbBuildingWarehouse size={18} /></button>
            </div>
            <button onClick={() => fileInputRef.current?.click()} className="px-6 py-3 bg-orange-500 text-white rounded-2xl hover:bg-orange-600 text-[13px] font-bold flex items-center gap-2 transition-all  shadow-lg shadow-orange-200/50 border border-orange-400">
              <FaRegFileExcel className="w-4 h-4" /> Import Excel
            </button>
          </>
        }
        data={paginatedItems}
        columns={[
          { 
            header: 'JOB Number', 
            key: 'job_no',
            render: (item) => <span className="text-[14px] font-bold text-gray-900 group-hover:text-orange-600 transition-colors">{item.job_no}</span>
          },
          { header: 'Record Date', key: 'record_date', render: (item) => <span className="text-gray-500 text-[13px] font-bold tabular-nums">{formatDate(item.record_date)}</span> },
          { header: 'Chassis Number', key: 'chassis_no', render: (item) => <span className="text-[13px] font-bold text-gray-500 tracking-tight">{item.chassis_no}</span> },
          { 
            header: 'Subtotal', 
            align: 'right',
            render: (item) => <span className="text-right tabular-nums text-[14px] font-bold text-gray-700">{fmt(item.repair_items.reduce((s: number, l: any) => s + (l.quantity * l.unit_cost), 0))}</span>
          },
          { 
            header: 'Vat Amt.', 
            align: 'right',
            render: (item) => <span className="text-right tabular-nums text-[12px] font-bold text-gray-400 tracking-tight">{fmt(item.repair_items.reduce((s: number, l: any) => s + (l.quantity * l.unit_cost), 0) * 0.07)}</span>
          },
          { 
            header: 'Grand Total', 
            align: 'right',
            render: (item) => <span className="text-right tabular-nums text-[16px] font-bold text-orange-600 bg-orange-50/20 group-hover:bg-orange-50 transition-colors px-2 py-1 rounded-lg">{fmt(item.repair_items.reduce((s: number, l: any) => s + (l.quantity * l.unit_cost), 0) * 1.07)}</span>
          },
          {
            header: 'Staff / Tech',
            align: 'center',
            render: (item) => (
              <div className="flex flex-col">
                <span className="text-[10px] font-bold text-gray-600 uppercase tracking-widest">{item.staff_id}</span>
                <span className="text-[9px] font-bold text-gray-400 italic">Tech: {item.mechanic_id}</span>
              </div>
            )
          }
        ]}
        footer={
          <div className="bg-gray-950 text-white border-t-2 border-orange-500 overflow-hidden">
            <div className="flex flex-col md:flex-row md:items-center justify-between">
              <div className="px-10 py-6 text-[12px] font-bold uppercase tracking-[0.2em] text-gray-400 border-b md:border-b-0 md:border-r border-gray-800/50">สรุปยอดรวม (Summary Totals)</div>
              <div className="flex-1 flex flex-wrap items-center justify-end gap-0">
                <div className="px-10 py-6 text-right tabular-nums text-[16px] font-bold border-r border-gray-800/50 min-w-[180px]">
                  <span className="block text-[9px] text-gray-500 mb-1 uppercase tracking-widest">Cost</span>
                  {fmt(totals.cost)}
                </div>
                <div className="px-10 py-6 text-right tabular-nums text-[14px] font-bold text-gray-500 italic border-r border-gray-800/50 min-w-[150px]">
                  <span className="block text-[9px] text-gray-600 mb-1 uppercase tracking-widest">VAT (7%)</span>
                  {fmt(totals.vat)}
                </div>
                <div className="px-12 py-6 text-right tabular-nums text-2xl font-black text-orange-500 tracking-tighter bg-gray-900/50 min-w-[220px]">
                  <span className="block text-[10px] text-orange-400 mb-1 uppercase tracking-[0.2em] opacity-60">Total Amount</span>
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
    </div>
  );
};

export default RepairHistoryPage;
