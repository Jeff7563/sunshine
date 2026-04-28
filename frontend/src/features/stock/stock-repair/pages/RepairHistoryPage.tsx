import { useState, useMemo, useRef } from 'react';
import { FaListUl, FaRegFileExcel, FaFloppyDisk } from 'react-icons/fa6';
import { TbTools, TbFileCheck, TbCurrencyBaht, TbMotorbike, TbHistory } from 'react-icons/tb';
import * as XLSX from 'xlsx';
import Swal from 'sweetalert2';
import { useStockRepair } from '../hooks/useStockRepair';
import { PageHeader, Pagination, LookupModal } from '../../components';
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
        void Swal.fire({ icon: 'success', title: 'สำเร็จ', text: `นำเข้า ${importedItems.length} รายการ`, timer: 1500, showConfirmButton: false });
      } catch (error) { void Swal.fire('ข้อผิดพลาด', 'รูปแบบไฟล์ไม่ถูกต้อง', 'error'); }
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
    <div className="space-y-8 animate-in fade-in duration-500 max-w-[1600px] mx-auto">
      <input type="file" ref={fileInputRef} onChange={handleFileImport} accept=".xlsx, .xls" className="hidden" />
      <PageHeader icon={TbTools} title="สอบถามรายการซ่อมแต่ละคัน" breadcrumbs={[{ label: 'Inventory' }, { label: 'Repair' }, { label: 'History Inquiry', active: true }]} />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-8 flex items-center gap-5 relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-24 h-24 bg-gray-50 rounded-full blur-2xl opacity-50 -translate-y-1/2 translate-x-1/2" />
          <div className="p-4 bg-gray-50 rounded-2xl border border-gray-100 text-gray-400 group-hover:bg-blue-500 group-hover:text-white transition-all shadow-inner"><TbHistory size={28} /></div>
          <div><p className="text-[11px] font-semibold text-gray-400 uppercase tracking-widest leading-none mb-2">จำนวนรายการรวม</p><p className="text-3xl font-semibold text-gray-800 tracking-tight">{totalItems} <span className="text-sm font-medium text-gray-300 italic">Jobs</span></p></div>
        </div>
        <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-8 flex items-center gap-5 relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-24 h-24 bg-accent-50 rounded-full blur-2xl opacity-40 -translate-y-1/2 translate-x-1/2" />
          <div className="p-4 bg-accent-50 rounded-2xl border border-accent-100 text-accent-500 group-hover:bg-accent-500 group-hover:text-white transition-all shadow-inner"><TbCurrencyBaht size={28} /></div>
          <div><p className="text-[11px] font-semibold text-gray-400 uppercase tracking-widest leading-none mb-2">มูลค่าต้นทุนสะสม</p><p className="text-3xl font-semibold text-accent-600 tracking-tight">{fmt(totals.cost)}</p></div>
        </div>
        <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-8 flex items-center gap-5 relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-50 rounded-full blur-2xl opacity-40 -translate-y-1/2 translate-x-1/2" />
          <div className="p-4 bg-emerald-50 rounded-2xl border border-emerald-100 text-emerald-500 group-hover:bg-emerald-500 group-hover:text-white transition-all shadow-inner"><FaFloppyDisk size={24} /></div>
          <div><p className="text-[11px] font-semibold text-gray-400 uppercase tracking-widest leading-none mb-2">ยอดรวมสุทธิ (INC.VAT)</p><p className="text-3xl font-semibold text-emerald-600 tracking-tight">{fmt(totals.total)}</p></div>
        </div>
      </div>

      <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden shadow-xl shadow-gray-200/40">
        <div className="p-8 border-b border-gray-50 flex flex-col xl:flex-row xl:items-center justify-between gap-6 bg-gray-50/20">
          <div className="flex items-center gap-4">
            <div className="w-1.5 h-8 bg-accent-500 rounded-full" />
            <div><h3 className="text-xl font-semibold text-gray-800 tracking-tight">ประวัติงานซ่อมและเบิกอะไหล่</h3><p className="text-xs font-medium text-gray-400 mt-0.5 uppercase tracking-wider">Historical repair activities & parts withdrawal logs</p></div>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-3 bg-white p-2 rounded-2xl border border-gray-200 shadow-sm px-4">
               <TbSearch size={18} className="text-gray-300" />
               <input type="text" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} placeholder="ค้นหา JOB / ตัวถัง..." className="text-sm font-semibold outline-none w-48 bg-transparent" />
               <button onClick={() => setChassisModalOpen(true)} className="p-2 bg-accent-50 text-accent-600 rounded-xl hover:bg-accent-500 hover:text-white transition-all active:scale-95 shadow-sm"><TbMotorbike size={18} /></button>
            </div>
            <button onClick={() => fileInputRef.current?.click()} className="whitespace-nowrap px-6 py-2.5 bg-emerald-600 text-white rounded-xl hover:bg-emerald-700 text-[13px] font-semibold flex items-center gap-2 transition-all active:scale-95 border border-emerald-500 shadow-md transition-all"><FaRegFileExcel className="w-4 h-4" /> Import Excel</button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-gray-50/50 text-[10px] font-semibold text-gray-400 uppercase tracking-widest border-b">
              <tr>
                <th className="px-8 py-5">JOB Number</th>
                <th className="px-4 py-5 uppercase leading-none">Record Date</th>
                <th className="px-4 py-5 uppercase leading-none">Chassis Number</th>
                <th className="px-4 py-5 text-right uppercase leading-none">Subtotal</th>
                <th className="px-4 py-5 text-right uppercase leading-none">Vat Amt.</th>
                <th className="px-4 py-5 text-right uppercase leading-none text-accent-600">Grand Total</th>
                <th className="px-8 py-5 text-center uppercase tracking-normal leading-none">Staff / Tech</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filteredItems.length === 0 ? (
                <tr><td colSpan={7} className="px-8 py-16 text-center text-gray-300 font-semibold italic">ไม่พบข้อมูลตามเงื่อนไขที่ระบุ</td></tr>
              ) : (
                paginatedItems.map((item: StockRepairItem) => {
                  const subtotal = item.repair_items.reduce((s: number, l: RepairLineItem) => s + (l.quantity * l.unit_cost), 0);
                  const total = subtotal * 1.07;
                  return (
                    <tr key={item.id} className="hover:bg-gray-50/50 transition-all cursor-default group">
                      <td className="px-8 py-5"><span className="text-[13px] font-semibold text-gray-800 transition-colors group-hover:text-accent-600">{item.job_no}</span></td>
                      <td className="px-4 py-5 text-gray-500 text-xs font-medium">{formatDate(item.record_date)}</td>
                      <td className="px-4 py-5 font-mono text-xs font-semibold text-gray-500 tracking-tight">{item.chassis_no}</td>
                      <td className="px-4 py-5 text-right tabular-nums text-sm font-medium text-gray-600 group-hover:text-gray-900 transition-colors">{fmt(subtotal)}</td>
                      <td className="px-4 py-5 text-right tabular-nums text-xs font-medium text-gray-400 tracking-tight">{fmt(subtotal * 0.07)}</td>
                      <td className="px-4 py-5 text-right tabular-nums text-[15px] font-semibold text-emerald-600 bg-emerald-50/10 group-hover:bg-emerald-50 transition-colors">{fmt(total)}</td>
                      <td className="px-8 py-5 text-center transition-opacity opacity-40 group-hover:opacity-100">
                          <div className="flex flex-col">
                            <span className="text-[10px] font-semibold text-gray-600 uppercase tracking-widest">{item.staff_id}</span>
                            <span className="text-[9px] font-medium text-gray-400 italic">Tech: {item.mechanic_id}</span>
                          </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
            {filteredItems.length > 0 && (
               <tfoot className="bg-gray-100/30 border-t border-gray-100">
                <tr>
                  <td colSpan={3} className="px-8 py-6 text-[11px] font-semibold text-gray-400 uppercase tracking-widest">สรุปยอดรวมหน้านี้</td>
                  <td className="px-4 py-6 text-right tabular-nums text-[14px] font-semibold text-gray-600">{fmt(totals.cost)}</td>
                  <td className="px-4 py-6 text-right tabular-nums text-[12px] font-medium text-gray-400 italic">{fmt(totals.vat)}</td>
                  <td className="px-4 py-6 text-right tabular-nums text-xl font-semibold text-emerald-600 tracking-tight">{fmt(totals.total)}</td>
                  <td className="px-8 py-6"></td>
                </tr>
              </tfoot>
            )}
          </table>
        </div>
        <div className="px-8 py-6 border-t border-gray-100 bg-gray-50/20"><Pagination currentPage={currentPage} totalItems={totalItems} pageSize={pageSize} onPageChange={setCurrentPage} onPageSizeChange={setPageSize} /></div>
      </div>
      <LookupModal open={chassisModalOpen} title="ค้นหาเลขตัวถัง" lazy data={mockVehicles} columns={[{ key: 'chassis_no', label: 'เลขตัวถัง' }, { key: 'license_plate', label: 'เลขทะเบียน' }, { key: 'brand', label: 'ยี่ห้อ / รุ่น' }]} onSelect={v => { setSearchTerm(v.chassis_no); setChassisModalOpen(false); }} onClose={() => setChassisModalOpen(false)} />
    </div>
  );
};

export default RepairHistoryPage;
