import { useState } from 'react';
import { FaPrint, FaFileExcel } from 'react-icons/fa6';
import { TbReportAnalytics, TbFileDescription } from 'react-icons/tb';
import { useStockReceive } from '../../stock-receive/hooks/useStockReceive';
import { useStockBranch } from '../../stock-branch/hooks/useStockBranch';
import { LookupModal, LookupField, PageHeader } from '../../components';

const ReportReceiveSummaryPage = () => {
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

  // สรุปตามเจ้าหนี้
  const summaryMap = new Map<string, { creditor_name: string; count: number; total: number }>();
  filteredItems.forEach((item) => {
    const key = item.creditor_code || item.creditor_name;
    const existing = summaryMap.get(key) || { creditor_name: item.creditor_name, count: 0, total: 0 };
    const vehicleTotal = item.vehicles.reduce((s, v) => s + v.sell_price_vat, 0);
    summaryMap.set(key, {
      creditor_name: item.creditor_name,
      count: existing.count + item.vehicles.length,
      total: existing.total + vehicleTotal,
    });
  });
  const summaryRows = Array.from(summaryMap.entries()).map(([code, data]) => ({ creditor_code: code, ...data }));
  const grandTotal = summaryRows.reduce((s, r) => s + r.total, 0);
  const grandCount = summaryRows.reduce((s, r) => s + r.count, 0);

  const inputClass = 'w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none transition-all';

  return (
    <div className="space-y-6">
      <PageHeader icon={TbReportAnalytics} title="รายงานสรุปการรับสินค้า" breadcrumbs={[{ label: 'รับสินค้าเข้าสต็อก' }, { label: 'รายงาน' }, { label: 'สรุปการรับสินค้า', active: true }]} />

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
          <h3 className="font-bold text-gray-700">สรุปการรับสินค้า (ตามเจ้าหนี้)</h3>
          <span className="text-xs text-gray-400">{summaryRows.length} เจ้าหนี้ | {grandCount} คัน | {grandTotal.toLocaleString('th-TH', { minimumFractionDigits: 2 })} บาท</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50 text-gray-500 text-xs uppercase tracking-wider">
              <tr>
                <th className="px-4 py-3 font-bold">รหัสเจ้าหนี้</th>
                <th className="px-4 py-3 font-bold">ชื่อเจ้าหนี้</th>
                <th className="px-4 py-3 font-bold text-center">จำนวนคัน</th>
                <th className="px-4 py-3 font-bold text-right">ยอดรวม (บาท)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {summaryRows.length === 0 ? (
                <tr><td colSpan={4} className="px-4 py-8 text-center text-gray-400">ไม่พบข้อมูล</td></tr>
              ) : (
                summaryRows.map((row) => (
                  <tr key={row.creditor_code} className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-3 font-medium text-gray-900">{row.creditor_code}</td>
                    <td className="px-4 py-3 text-gray-600">{row.creditor_name}</td>
                    <td className="px-4 py-3 text-center font-bold">{row.count}</td>
                    <td className="px-4 py-3 text-right font-bold text-gray-900">{row.total.toLocaleString('th-TH', { minimumFractionDigits: 2 })}</td>
                  </tr>
                ))
              )}
            </tbody>
            {summaryRows.length > 0 && (
              <tfoot className="bg-gray-50 font-bold text-sm">
                <tr>
                  <td colSpan={2} className="px-4 py-3 text-right text-gray-700">รวมทั้งหมด</td>
                  <td className="px-4 py-3 text-center text-gray-900">{grandCount}</td>
                  <td className="px-4 py-3 text-right text-gray-900">{grandTotal.toLocaleString('th-TH', { minimumFractionDigits: 2 })}</td>
                </tr>
              </tfoot>
            )}
          </table>
        </div>
      </section>

      <LookupModal open={branchModalOpen} title="เลือกสาขา"
        columns={[{ key: 'branch_code', label: 'รหัสสาขา' }, { key: 'branch_name', label: 'ชื่อสาขา' }]}
        data={activeBranches as any[]} onClose={() => setBranchModalOpen(false)}
        onSelect={(b) => { setFilters((p) => ({ ...p, branch_id: Number(b.id) })); setBranchModalOpen(false); }} />
    </div>
  );
};

export default ReportReceiveSummaryPage;
