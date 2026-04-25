import { useState, useMemo, useRef } from 'react';
import { FaListUl, FaRegFileExcel } from 'react-icons/fa6';
import { TbTools, TbFileCheck, TbCurrencyBaht, TbMotorbike } from 'react-icons/tb';
import * as XLSX from 'xlsx';
import Swal from 'sweetalert2';
import { useStockRepair } from '../hooks/useStockRepair';
import { PageHeader, SearchBar, Pagination, LookupModal } from '../../components';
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
    chassis_no: 'MRHGB2120NY000001', 
    brand: 'Honda', 
    model: 'PCX160', 
    sub_model: 'Standard', 
    color: 'ขาว Pearl', 
    license_plate: '1กข-1234'
  }];

  const handleFileImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const data = event.target?.result;
        const workbook = XLSX.read(data, { type: 'binary' });
        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];
        const json: any[] = XLSX.utils.sheet_to_json(worksheet);

        if (json.length === 0) {
          Swal.fire('คำเตือน', 'ไม่พบข้อมูลในไฟล์ Excel', 'warning');
          return;
        }

        const lastId = Math.max(...items.map((i: StockRepairItem) => i.id), 0);
        const importedItems: StockRepairItem[] = json.map((row: any, index: number) => {
          const vatRate = 7;
          const subtotal = Number(row['มูลค่าต้นทุน']) || Number(row['cost']) || 0;
          const vatAmount = subtotal * (vatRate / 100);

          return {
            id: lastId + index + 1,
            job_no: row['เลขที่ใบ JOB'] || row['job_no'] || `IMP-${Date.now()}-${index}`,
            record_date: row['วันที่ JOB'] || row['record_date'] || new Date().toISOString().split('T')[0],
            branch_id: row['รหัสสาขา'] || row['branch_id'] || 1,
            chassis_no: row['หมายเลขตัวถัง'] || row['chassis_no'] || '',
            brand: row['ยี่ห้อ'] || row['brand'] || '',
            model: row['รุ่นรถ'] || row['model'] || '',
            sub_model: row['แบบ'] || row['sub_model'] || '',
            color: row['สี'] || row['color'] || '',
            license_plate: row['ทะเบียน'] || row['license_plate'] || '',
            staff_id: row['รหัสพนักงาน'] || row['staff_id'] || 'SYSTEM',
            mechanic_id: row['รหัสช่างซ่อม'] || row['mechanic_id'] || 'M001',
            vat_rate: vatRate,
            current_status: 'A',
            repair_items: [
              { 
                id: Date.now() + index, 
                item_name: 'นำเข้าจาก Excel', 
                quantity: 1, 
                unit_cost: subtotal,
                vat_amount: vatAmount,
                total_inc_vat: subtotal + vatAmount
              }
            ]
          };
        });

        setItems((prev: StockRepairItem[]) => [...prev, ...importedItems]);
        Swal.fire({
          icon: 'success',
          title: 'สำเร็จ',
          text: `นำเข้าข้อมูลเรียบร้อยแล้ว ${importedItems.length} รายการ`,
          timer: 2000,
          showConfirmButton: false
        });
      } catch (error) {
        Swal.fire('ข้อผิดพลาด', 'ไม่สามารถนำเข้าไฟล์ได้ กรุณาตรวจสอบรูปแบบไฟล์', 'error');
      }
    };
    reader.readAsBinaryString(file);
    e.target.value = '';
  };

  const filteredItems = useMemo(() => {
    return items.filter(
      (item: StockRepairItem) =>
        (item.job_no || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (item.chassis_no || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (item.brand || '').toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [items, searchTerm]);

  const {
    currentPage, pageSize, paginatedItems, totalItems,
    setCurrentPage, setPageSize,
  } = usePagination(filteredItems);

  const totals = useMemo(() => {
    return filteredItems.reduce((acc: RepairTotals, item: StockRepairItem) => {
      const subtotal = item.repair_items.reduce((s: number, l: RepairLineItem) => s + (l.quantity * l.unit_cost), 0);
      const vat = subtotal * (item.vat_rate / 100);
      return {
        cost: acc.cost + subtotal,
        vat: acc.vat + vat,
        total: acc.total + subtotal + vat,
      };
    }, { cost: 0, vat: 0, total: 0 });
  }, [filteredItems]);

  const fmt = (n: number) => n.toLocaleString('th-TH', { minimumFractionDigits: 2 });

  return (
    <div className="space-y-6">
      <input type="file" ref={fileInputRef} onChange={handleFileImport} accept=".xlsx, .xls" className="hidden" />
      <PageHeader icon={TbTools} title="สอบถามรายการซ่อมแต่ละคัน"
        breadcrumbs={[{ label: 'รับสินค้าเข้าสต็อก' }, { label: 'บันทึกต้นทุนค่าซ่อมรถ' }, { label: 'สอบถามรายการซ่อมแต่ละคัน', active: true }]} />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-blue-50 flex items-center justify-center"><TbFileCheck className="w-6 h-6 text-blue-600" /></div>
          <div><p className="text-xs font-bold text-gray-400 uppercase tracking-wider">จำนวนรายการ</p><p className="text-2xl font-black text-gray-900">{totalItems}</p></div>
        </div>
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-accent-50 flex items-center justify-center"><TbCurrencyBaht className="w-6 h-6 text-accent-600" /></div>
          <div><p className="text-xs font-bold text-gray-400 uppercase tracking-wider">มูลค่าต้นทุนรวม</p><p className="text-2xl font-black text-accent-600">{fmt(totals.cost)}</p></div>
        </div>
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-green-50 flex items-center justify-center"><TbCurrencyBaht className="w-6 h-6 text-green-600" /></div>
          <div><p className="text-xs font-bold text-gray-400 uppercase tracking-wider">ยอดรวมสุทธิ</p><p className="text-2xl font-black text-green-600">{fmt(totals.total)}</p></div>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-6 border-b border-gray-50 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex flex-col gap-1"><h3 className="font-bold flex items-center gap-2 text-gray-700"><FaListUl className="text-accent-500 w-4 h-4" />รายงานสอบถามรายการซ่อม</h3><p className="text-xs text-gray-400">ค้นหาข้อมูลตามหมายเลขตัวถัง หรือ เลขที่ใบ JOB</p></div>
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2 bg-gray-50 p-1.5 rounded-xl border border-gray-200">
              <span className="text-xs font-bold text-gray-500 px-2 pl-3">หมายเลขตัวถัง:</span>
              <div className="relative group">
                <input type="text" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} placeholder="พิมพ์ VIN..." 
                  className="bg-white border border-gray-200 px-3 py-1.5 rounded-lg text-sm w-48 outline-none focus:ring-2 focus:ring-accent-100 focus:border-accent-400 transition-all font-mono" />
                <button onClick={() => setChassisModalOpen(true)} className="absolute right-1 top-1/2 -translate-y-1/2 w-7 h-7 bg-accent-50 text-accent-500 rounded-md flex items-center justify-center hover:bg-accent-500 hover:text-white transition-all shadow-sm" title="Lookup หมายเลขตัวถัง">
                  <TbMotorbike className="w-4 h-4" />
                </button>
              </div>
            </div>
            <button onClick={() => fileInputRef.current?.click()} className="bg-green-50 text-green-700 px-4 py-2 rounded-xl text-sm font-bold border border-green-200 hover:bg-green-100 transition-all flex items-center gap-2">
              <FaRegFileExcel className="w-4 h-4" /> Import Excel
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50 text-gray-500 text-[11px] uppercase tracking-wider font-bold border-b border-gray-100">
              <tr>
                <th className="px-6 py-4">เลขที่ใบ JOB</th><th className="px-6 py-4">วันที่ JOB</th><th className="px-6 py-4">รหัสสาขา</th><th className="px-6 py-4">หมายเลขตัวถัง</th><th className="px-6 py-4 text-right">มูลค่าต้นทุน</th><th className="px-6 py-4 text-right">ภาษี</th><th className="px-6 py-4 text-right">ยอดรวมภาษี</th><th className="px-6 py-4 text-center">รหัสพนักงาน</th><th className="px-6 py-4 text-center">รหัสช่างซ่อม</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredItems.length === 0 ? (
                <tr><td colSpan={9} className="px-6 py-12 text-center text-gray-400">ไม่พบข้อมูลตามเงื่อนไขที่ค้นหา</td></tr>
              ) : (
                paginatedItems.map((item: StockRepairItem) => {
                  const subtotal = item.repair_items.reduce((s: number, l: RepairLineItem) => s + (l.quantity * l.unit_cost), 0);
                  const vat = subtotal * (item.vat_rate / 100);
                  const total = subtotal + vat;
                  return (
                    <tr key={item.id} className="hover:bg-gray-50 transition-all group">
                      <td className="px-6 py-4 font-bold text-gray-900">{item.job_no}</td><td className="px-6 py-4 text-gray-600">{formatDate(item.record_date)}</td><td className="px-6 py-4 text-gray-500">{item.branch_id}</td><td className="px-6 py-4 font-mono text-gray-700">{item.chassis_no}</td><td className="px-6 py-4 text-right font-medium text-gray-900 tabular-nums">{fmt(subtotal)}</td><td className="px-6 py-4 text-right text-gray-500 tabular-nums">{fmt(vat)}</td><td className="px-6 py-4 text-right font-bold text-accent-600 tabular-nums bg-accent-50/10 transition-colors group-hover:bg-accent-50/30">{fmt(total)}</td><td className="px-6 py-4 text-center text-gray-600">{item.staff_id}</td><td className="px-6 py-4 text-center text-gray-600">{item.mechanic_id}</td>
                    </tr>
                  );
                })
              )}
            </tbody>
            {filteredItems.length > 0 && (
              <tfoot className="bg-gray-50/80 font-bold border-t-2 border-gray-100">
                <tr>
                  <td colSpan={4} className="px-6 py-5 text-right text-gray-700">รวมทั้งหมด ({filteredItems.length} รายการ)</td><td className="px-6 py-5 text-right text-gray-900 tabular-nums">{fmt(totals.cost)}</td><td className="px-6 py-5 text-right text-gray-500 tabular-nums">{fmt(totals.vat)}</td><td className="px-6 py-5 text-right text-accent-600 text-lg tabular-nums">{fmt(totals.total)}</td><td colSpan={2}></td>
                </tr>
              </tfoot>
            )}
          </table>
        </div>
        <div className="px-6 py-4 border-t border-gray-50"><Pagination currentPage={currentPage} totalItems={totalItems} pageSize={pageSize} onPageChange={setCurrentPage} onPageSizeChange={setPageSize} /></div>
      </div>

      <LookupModal open={chassisModalOpen} title="ค้นหาข้อมูลรถยนต์" lazy data={mockVehicles} columns={[{ key: 'chassis_no', label: 'เลขตัวถัง', width: '200px' }, { key: 'license_plate', label: 'เลขทะเบียน' }, { key: 'brand', label: 'ยี่ห้อ' }, { key: 'model', label: 'รุ่นรถ' }, { key: 'color', label: 'สีรถ' }]} onSelect={v => { setSearchTerm(v.chassis_no); setChassisModalOpen(false); }} onClose={() => setChassisModalOpen(false)} />
    </div>
  );
};

export default RepairHistoryPage;
