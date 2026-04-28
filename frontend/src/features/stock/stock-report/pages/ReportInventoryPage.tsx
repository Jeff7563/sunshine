import { useState } from 'react';
import { FaPrint, FaFileExcel } from 'react-icons/fa6';
import { TbReportAnalytics, TbFileDescription } from 'react-icons/tb';
import { useStockReceive } from '../../stock-receive/hooks/useStockReceive';
import { useStockBranch } from '../../stock-branch/hooks/useStockBranch';
import { useStockWarehouse } from '../../stock-warehouse/hooks/useStockWarehouse';
import { LookupModal, LookupField, PageHeader } from '../../components';
import type { StockStatus } from '../../types';

const stockStatusOptions: StockStatus[] = ['พร้อมขาย', 'รับเทิร์น', 'ประมูล', 'รับซื้อ', 'รถคืน'];

const ReportInventoryPage = () => {
  const { items } = useStockReceive();
  const { items: branches } = useStockBranch();
  const { items: warehouses } = useStockWarehouse();

  const [filters, setFilters] = useState({ branch_id: 0, warehouse_id: 0, stock_status: '' as string });
  const [branchModalOpen, setBranchModalOpen] = useState(false);
  const [warehouseModalOpen, setWarehouseModalOpen] = useState(false);

  const activeBranches = branches.filter((b) => b.is_active);
  const activeWarehouses = warehouses.filter((w) => w.is_active && (filters.branch_id === 0 || w.branch_id === filters.branch_id));

  const allVehicles = items
    .filter((item) => {
      if (filters.branch_id && item.branch_id !== filters.branch_id) return false;
      return true;
    })
    .flatMap((item) =>
      item.vehicles.map((v) => ({
        ...v,
        receive_code: item.receive_code,
        warehouse_name: item.warehouse_name,
        receive_date: item.receive_date,
        aging_days: Math.floor((Date.now() - new Date(item.receive_date).getTime()) / (1000 * 60 * 60 * 24)),
      }))
    )
    .filter((v) => {
      if (filters.stock_status && v.stock_status !== filters.stock_status) return false;
      return true;
    });

  const inputClass = 'w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-accent-500 focus:ring-4 focus:ring-accent-500/10 outline-none transition-all';

  const agingBadge = (days: number) => {
    if (days > 180) return <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-red-50 text-red-600 border border-red-100">{days} วัน</span>;
    if (days > 90) return <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-600 border border-amber-100">{days} วัน</span>;
    return <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-600 border border-emerald-100">{days} วัน</span>;
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <PageHeader icon={TbReportAnalytics} title="รายงานสินค้าคงเหลือเพื่อเช็คสต๊อค" breadcrumbs={[{ label: 'Inventory' }, { label: 'Reports' }, { label: 'Onhand', active: true }]} />

      <section className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 space-y-8">
        <h3 className="text-[11px] font-bold text-gray-400 flex items-center gap-2 uppercase tracking-widest leading-none"><TbFileDescription className="w-4 h-4 text-accent-500" />เงื่อนไขการออกรายงาน (Report Filters)</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div><LookupField label="สาขา" value={activeBranches.find((b) => b.id === filters.branch_id)?.branch_name ?? ''} placeholder="-- ทั้งหมด --" onClick={() => setBranchModalOpen(true)} /></div>
          <div><LookupField label="คลัง" value={activeWarehouses.find((w) => w.id === filters.warehouse_id)?.warehouse_name ?? ''} placeholder="-- ทั้งหมด --" onClick={() => setWarehouseModalOpen(true)} /></div>
          <div className="space-y-2">
            <label className="text-[12px] font-bold text-gray-400 uppercase tracking-widest leading-relaxed">สถานะสต็อก</label>
            <select value={filters.stock_status} onChange={(e) => setFilters((p) => ({ ...p, stock_status: e.target.value }))} className={`${inputClass} bg-white cursor-pointer text-sm font-semibold text-gray-700`}>
              <option value="">-- ทั้งหมด --</option>
              {stockStatusOptions.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
          <div className="flex items-end gap-3 pb-0.5">
            <button onClick={() => window.print()} className="bg-emerald-600 text-white px-6 py-2.5 rounded-xl text-[13px] font-semibold shadow-md hover:bg-emerald-700 transition-all flex items-center gap-2 active:scale-95 border border-emerald-500"><FaPrint className="w-3.5 h-3.5" /> พิมพ์รายงาน</button>
            <button className="px-6 py-2.5 rounded-xl text-[13px] font-semibold bg-white text-gray-400 border border-gray-200 hover:text-green-600 hover:border-green-200 hover:bg-green-50 transition-all flex items-center gap-2 active:scale-95"><FaFileExcel className="w-3.5 h-3.5" /> ส่งออก Excel</button>
          </div>
        </div>
      </section>

      <section className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="px-8 py-5 border-b border-gray-50 flex items-center justify-between bg-gray-50/20">
          <h3 className="text-[11px] font-bold text-gray-400 uppercase tracking-widest leading-none">รายละเอียดสินค้าคงเหลือ</h3>
          <span className="text-[10px] font-bold text-indigo-400 tracking-wider bg-indigo-50 px-3 py-1 rounded-lg border border-indigo-100">{allVehicles.length} รายการที่ประมวลผล</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-gray-50/30 text-gray-400 text-[10px] font-bold uppercase tracking-widest border-b">
              <tr>
                <th className="px-8 py-5">เลขตัวถัง</th>
                <th className="px-4 py-5 font-bold">ยี่ห้อ</th>
                <th className="px-4 py-5 font-bold">รุ่นสินค้า</th>
                <th className="px-4 py-5 font-bold">สี</th>
                <th className="px-4 py-5 font-bold">คลังสินค้า</th>
                <th className="px-4 py-5 font-bold text-center">สถานะ</th>
                <th className="px-8 py-5 font-bold text-center tracking-normal">อายุสต็อก (วัน)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {allVehicles.length === 0 ? (
                <tr><td colSpan={7} className="px-4 py-12 text-center text-gray-300 font-semibold italic">ไม่พบข้อมูลตามเงื่อนไขที่ระบุ</td></tr>
              ) : (
                allVehicles.map((v, idx) => (
                  <tr key={`${v.chassis_no}-${idx}`} className="hover:bg-gray-50/50 transition-colors cursor-default">
                    <td className="px-8 py-4 font-mono text-xs font-semibold text-gray-900 leading-tight">{v.chassis_no}</td>
                    <td className="px-4 py-4 text-gray-700 font-medium text-sm">{v.brand}</td>
                    <td className="px-4 py-4 text-gray-700 font-medium text-sm">{v.model}</td>
                    <td className="px-4 py-4 text-gray-400 font-bold uppercase text-[10px] tracking-widest">{v.color}</td>
                    <td className="px-4 py-4 text-gray-700 font-semibold text-sm">{v.warehouse_name}</td>
                    <td className="px-4 py-4 text-center">
                      {v.stock_status ? (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-50 text-blue-600 border border-blue-100 uppercase tracking-widest">{v.stock_status}</span>
                      ) : '-'}
                    </td>
                    <td className="px-8 py-4 text-center">{agingBadge(v.aging_days)}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        <div className="bg-gray-50/50 px-8 py-4 border-t border-gray-100 flex items-center justify-between">
           <span className="text-[11px] font-bold text-gray-400 uppercase tracking-widest">สรุปยอดรวมทั้งสิ้น {allVehicles.length} รายการ</span>
        </div>
      </section>

      <LookupModal open={branchModalOpen} title="เลือกสาขา" 
        columns={[{ key: 'branch_code', label: 'รหัสสาขา' }, { key: 'branch_name', label: 'ชื่อสาขา' }]} 
        data={activeBranches as any[]} onClose={() => setBranchModalOpen(false)} 
        onSelect={(b) => { setFilters((p) => ({ ...p, branch_id: Number(b.id), warehouse_id: 0 })); setBranchModalOpen(false); }} />
      <LookupModal open={warehouseModalOpen} title="เลือกคลัง" 
        columns={[{ key: 'warehouse_code', label: 'รหัสคลัง' }, { key: 'warehouse_name', label: 'ชื่อคลัง' }]} 
        data={activeWarehouses as any[]} onClose={() => setWarehouseModalOpen(false)} 
        onSelect={(w) => { setFilters((p) => ({ ...p, warehouse_id: Number(w.id) })); setWarehouseModalOpen(false); }} />
    </div>
  );
};

export default ReportInventoryPage;
