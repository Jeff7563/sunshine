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

  const inputClass = 'w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none transition-all';

  const agingBadge = (days: number) => {
    if (days > 180) return <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-red-100 text-red-600">{days} วัน</span>;
    if (days > 90) return <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-yellow-100 text-yellow-600">{days} วัน</span>;
    return <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-green-100 text-green-600">{days} วัน</span>;
  };

  return (
    <div className="space-y-6">
      <PageHeader icon={TbReportAnalytics} title="รายงานสินค้าคงเหลือเพื่อเช็คสต๊อค" breadcrumbs={[{ label: 'รับสินค้าเข้าสต็อก' }, { label: 'รายงาน' }, { label: 'สินค้าคงเหลือ', active: true }]} />

      <section className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 space-y-6">
        <h3 className="font-bold text-gray-700 flex items-center gap-2"><TbFileDescription className="w-4 h-4 text-indigo-500" />เงื่อนไขการออกรายงาน</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div><LookupField label="สาขา" value={activeBranches.find((b) => b.id === filters.branch_id)?.branch_name ?? ''} placeholder="-- ทั้งหมด --" onClick={() => setBranchModalOpen(true)} /></div>
          <div><LookupField label="คลัง" value={activeWarehouses.find((w) => w.id === filters.warehouse_id)?.warehouse_name ?? ''} placeholder="-- ทั้งหมด --" onClick={() => setWarehouseModalOpen(true)} /></div>
          <div className="space-y-2">
            <label className="text-sm font-semibold text-gray-600">สถานะสต็อก</label>
            <select value={filters.stock_status} onChange={(e) => setFilters((p) => ({ ...p, stock_status: e.target.value }))} className={`${inputClass} bg-white cursor-pointer`}>
              <option value="">-- ทั้งหมด --</option>
              {stockStatusOptions.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
          <div className="flex items-end gap-2">
            <button onClick={() => window.print()} className="bg-gradient-to-r from-indigo-500 to-indigo-600 text-white px-5 py-2.5 rounded-xl text-sm font-bold shadow-md hover:opacity-90 transition-all flex items-center gap-2"><FaPrint className="w-3 h-3" />พิมพ์</button>
            <button className="px-5 py-2.5 rounded-xl text-sm font-bold bg-green-50 text-green-700 border border-green-200 hover:bg-green-100 transition-all flex items-center gap-2"><FaFileExcel className="w-3 h-3" />Excel</button>
          </div>
        </div>
      </section>

      <section className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-6 border-b border-gray-50 flex items-center justify-between">
          <h3 className="font-bold text-gray-700">รายงานสินค้าคงเหลือ</h3>
          <span className="text-xs text-gray-400">{allVehicles.length} รายการ</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50 text-gray-500 text-xs uppercase tracking-wider">
              <tr>
                <th className="px-4 py-3 font-bold">เลขตัวถัง</th>
                <th className="px-4 py-3 font-bold">ยี่ห้อ</th>
                <th className="px-4 py-3 font-bold">รุ่น</th>
                <th className="px-4 py-3 font-bold">สี</th>
                <th className="px-4 py-3 font-bold">คลัง</th>
                <th className="px-4 py-3 font-bold text-center">สถานะ</th>
                <th className="px-4 py-3 font-bold text-center">อายุ (วัน)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {allVehicles.length === 0 ? (
                <tr><td colSpan={7} className="px-4 py-8 text-center text-gray-400">ไม่พบข้อมูล</td></tr>
              ) : (
                allVehicles.map((v, idx) => (
                  <tr key={`${v.chassis_no}-${idx}`} className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-3 font-mono text-xs font-medium text-gray-900">{v.chassis_no}</td>
                    <td className="px-4 py-3 text-gray-600">{v.brand}</td>
                    <td className="px-4 py-3 text-gray-600">{v.model}</td>
                    <td className="px-4 py-3 text-gray-600">{v.color}</td>
                    <td className="px-4 py-3 text-gray-600">{v.warehouse_name}</td>
                    <td className="px-4 py-3 text-center">
                      {v.stock_status ? (
                        <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-blue-100 text-blue-700">{v.stock_status}</span>
                      ) : '-'}
                    </td>
                    <td className="px-4 py-3 text-center">{agingBadge(v.aging_days)}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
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
