import { useState } from 'react';
import { FaPrint, FaFileExcel } from 'react-icons/fa6';
import { TbReportAnalytics, TbFileDescription } from 'react-icons/tb';
import { useStockReceive } from '../../stock-receive/hooks/useStockReceive';
import { useStockBranch } from '../../stock-branch/hooks/useStockBranch';
import { LookupModal, LookupField, PageHeader } from '../../components';
import { formatDate } from '../../utils/formatDate';

const ReportReceiveCostPage = () => {
  const { items } = useStockReceive();
  const { items: branches } = useStockBranch();

  const [filters, setFilters] = useState({ branch_id: 0, date_from: '', date_to: '' });
  const [branchModalOpen, setBranchModalOpen] = useState(false);

  const activeBranches = branches.filter((b) => b.is_active);

  const filteredItems = items.filter((item) => {
    if (filters.branch_id && item.branch_id !== filters.branch_id) return false;
    if (filters.date_from && item.receive_date < filters.date_from) return false;
    if (filters.date_to && item.receive_date > filters.date_to) return false;
    return true;
  });

  const allVehicles = filteredItems.flatMap((item) =>
    item.vehicles.map((v) => ({ ...v, receive_code: item.receive_code, receive_date: item.receive_date, creditor_name: item.creditor_name }))
  );

  const totalCost = allVehicles.reduce((sum, v) => sum + v.sell_price_vat, 0);

  const inputClass = 'w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none transition-all';

  return (
    <div className="space-y-6">
      <PageHeader icon={TbReportAnalytics} title="รายงานการรับสินค้าเพื่อดูราคาทุน" breadcrumbs={[{ label: 'รับสินค้าเข้าสต็อก' }, { label: 'รายงาน' }, { label: 'ราคาทุน', active: true }]} />

      <section className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 space-y-6">
        <h3 className="font-bold text-gray-700 flex items-center gap-2"><TbFileDescription className="w-4 h-4 text-indigo-500" />เงื่อนไขการออกรายงาน</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div><LookupField label="สาขา" value={activeBranches.find((b) => b.id === filters.branch_id)?.branch_name ?? ''} placeholder="-- ทั้งหมด --" onClick={() => setBranchModalOpen(true)} /></div>
          <div className="space-y-2"><label className="text-sm font-semibold text-gray-600">จากวันที่</label><input type="date" value={filters.date_from} onChange={(e) => setFilters((p) => ({ ...p, date_from: e.target.value }))} className={inputClass} /></div>
          <div className="space-y-2"><label className="text-sm font-semibold text-gray-600">ถึงวันที่</label><input type="date" value={filters.date_to} onChange={(e) => setFilters((p) => ({ ...p, date_to: e.target.value }))} className={inputClass} /></div>
          <div className="flex items-end gap-2">
            <button onClick={() => window.print()} className="bg-gradient-to-r from-indigo-500 to-indigo-600 text-white px-5 py-2.5 rounded-xl text-sm font-bold shadow-md hover:opacity-90 transition-all flex items-center gap-2"><FaPrint className="w-3 h-3" />พิมพ์</button>
            <button className="px-5 py-2.5 rounded-xl text-sm font-bold bg-green-50 text-green-700 border border-green-200 hover:bg-green-100 transition-all flex items-center gap-2"><FaFileExcel className="w-3 h-3" />Excel</button>
          </div>
        </div>
      </section>

      <section className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-6 border-b border-gray-50 flex items-center justify-between">
          <h3 className="font-bold text-gray-700">รายงานราคาทุน</h3>
          <span className="text-xs text-gray-400">{allVehicles.length} รายการ | รวม {totalCost.toLocaleString('th-TH', { minimumFractionDigits: 2 })} บาท</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50 text-gray-500 text-xs uppercase tracking-wider">
              <tr>
                <th className="px-4 py-3 font-bold">เลขที่รับ</th>
                <th className="px-4 py-3 font-bold">วันที่รับ</th>
                <th className="px-4 py-3 font-bold">เจ้าหนี้</th>
                <th className="px-4 py-3 font-bold">เลขตัวถัง</th>
                <th className="px-4 py-3 font-bold">ยี่ห้อ</th>
                <th className="px-4 py-3 font-bold">รุ่น</th>
                <th className="px-4 py-3 font-bold">สี</th>
                <th className="px-4 py-3 font-bold text-right">ราคาทุน</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {allVehicles.length === 0 ? (
                <tr><td colSpan={8} className="px-4 py-8 text-center text-gray-400">ไม่พบข้อมูล</td></tr>
              ) : (
                allVehicles.map((v, idx) => (
                  <tr key={`${v.chassis_no}-${idx}`} className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-3 font-medium text-gray-900">{v.receive_code}</td>
                    <td className="px-4 py-3 text-gray-600">{formatDate(v.receive_date)}</td>
                    <td className="px-4 py-3 text-gray-600">{v.creditor_name}</td>
                    <td className="px-4 py-3 font-mono text-xs text-gray-900">{v.chassis_no}</td>
                    <td className="px-4 py-3 text-gray-600">{v.brand}</td>
                    <td className="px-4 py-3 text-gray-600">{v.model}</td>
                    <td className="px-4 py-3 text-gray-600">{v.color}</td>
                    <td className="px-4 py-3 text-right font-bold text-gray-900">{v.sell_price_vat.toLocaleString('th-TH', { minimumFractionDigits: 2 })}</td>
                  </tr>
                ))
              )}
            </tbody>
            {allVehicles.length > 0 && (
              <tfoot className="bg-gray-50 font-bold text-sm">
                <tr>
                  <td colSpan={7} className="px-4 py-3 text-right text-gray-700">รวมทั้งหมด {allVehicles.length} คัน</td>
                  <td className="px-4 py-3 text-right text-gray-900">{totalCost.toLocaleString('th-TH', { minimumFractionDigits: 2 })}</td>
                </tr>
              </tfoot>
            )}
          </table>
        </div>
      </section>

      <LookupModal open={branchModalOpen} title="เลือกสาขา"
        columns={[{ key: 'branch_code', label: 'รหัสสาขา' }, { key: 'branch_name', label: 'ชื่อสาขา' }, { key: 'address', label: 'ที่อยู่' }]}
        data={activeBranches as any[]} onClose={() => setBranchModalOpen(false)}
        onSelect={(b) => { setFilters((p) => ({ ...p, branch_id: Number(b.id) })); setBranchModalOpen(false); }} />
    </div>
  );
};

export default ReportReceiveCostPage;
