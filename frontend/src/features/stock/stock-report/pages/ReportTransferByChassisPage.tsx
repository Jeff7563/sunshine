import { useState } from 'react';
import { FaPrint } from 'react-icons/fa6';
import { TbFileDescription, TbReportAnalytics } from 'react-icons/tb';
import { useStockTransfer } from '../../stock-transfer/hooks/useStockTransfer';
import { useStockBranch } from '../../stock-branch/hooks/useStockBranch';
import { LookupModal, LookupField, PageHeader } from '../../components';
import { formatDate } from '../../utils/formatDate';

const ReportTransferByChassisPage = () => {
  const { items } = useStockTransfer();
  const { items: branches } = useStockBranch();

  const [filters, setFilters] = useState({
    chassis_no: '',
    from_branch_id: 0,
    date_from: '', date_to: '',
  });
  const [fromBranchModalOpen, setFromBranchModalOpen] = useState(false);

  const activeBranches = branches.filter((b) => b.is_active);

  const filteredRows = items.flatMap((item) =>
    item.vehicles
      .filter((v) => {
        if (filters.chassis_no && !v.chassis_no.toLowerCase().includes(filters.chassis_no.toLowerCase())) return false;
        return true;
      })
      .map((v) => ({ ...v, item }))
  ).filter((r) => {
    if (filters.from_branch_id && r.item.from_branch_id !== filters.from_branch_id) return false;
    if (filters.date_from && r.item.transfer_date < filters.date_from) return false;
    if (filters.date_to && r.item.transfer_date > filters.date_to) return false;
    return true;
  });

  const inputClass = 'w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-accent-400 focus:ring-4 focus:ring-accent-500/10 outline-none transition-all';

  return (
    <div className="space-y-6">
      <PageHeader
        icon={TbReportAnalytics}
        title="รายงานการโอนย้ายตามเลขตัวถัง"
        breadcrumbs={[
          { label: 'รับสินค้าเข้าสต็อก' },
          { label: 'รายงาน' },
          { label: 'รายงานการโอนย้ายตามเลขตัวถัง', active: true },
        ]}
      />

      {/* Filter Section */}
      <section className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 space-y-6">
        <h3 className="font-bold text-gray-700 flex items-center gap-2">
          <TbFileDescription className="w-4 h-4 text-accent-500" />เงื่อนไขการออกรายงาน
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div className="space-y-2">
            <label className="text-sm font-semibold text-gray-600">เลขตัวถัง</label>
            <input type="text" value={filters.chassis_no} onChange={(e) => setFilters((p) => ({ ...p, chassis_no: e.target.value }))}
              placeholder="ค้นหาเลขตัวถัง..." className={inputClass} />
          </div>
          <div className="space-y-2">
            <LookupField label="จากสาขา" value={activeBranches.find((b) => b.id === filters.from_branch_id)?.branch_name ?? ''} placeholder="-- ทั้งหมด --" onClick={() => setFromBranchModalOpen(true)} />
          </div>
          <div />
          <div className="space-y-2">
            <label className="text-sm font-semibold text-gray-600">จากวันที่</label>
            <input type="date" value={filters.date_from} onChange={(e) => setFilters((p) => ({ ...p, date_from: e.target.value }))} className={inputClass} />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-semibold text-gray-600">ถึงวันที่</label>
            <input type="date" value={filters.date_to} onChange={(e) => setFilters((p) => ({ ...p, date_to: e.target.value }))} className={inputClass} />
          </div>
          <div className="flex items-end justify-end">
            <button onClick={() => window.print()}
              className="bg-gradient-to-r from-accent-400 to-accent-500 text-white px-6 py-2.5 rounded-xl text-sm font-bold shadow-md hover:opacity-90 transition-all flex items-center gap-2">
              <FaPrint className="w-3 h-3" />ดูรายงาน / พิมพ์
            </button>
          </div>
        </div>
      </section>

      {/* Report Table */}
      <section className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-6 border-b border-gray-50 flex items-center justify-between">
          <h3 className="font-bold text-gray-700">รายงานการโอนย้ายตามเลขตัวถัง</h3>
          <span className="text-xs text-gray-400">{filteredRows.length} รายการ</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50 text-gray-500 text-xs uppercase tracking-wider">
              <tr>
                <th className="px-4 py-3 font-bold">เลขตัวถัง</th>
                <th className="px-4 py-3 font-bold">เลขเครื่อง</th>
                <th className="px-4 py-3 font-bold">ยี่ห้อ</th>
                <th className="px-4 py-3 font-bold">รุ่น</th>
                <th className="px-4 py-3 font-bold">สี</th>
                <th className="px-4 py-3 font-bold">เลขที่โอน</th>
                <th className="px-4 py-3 font-bold">วันที่โอน</th>
                <th className="px-4 py-3 font-bold">จากสาขา</th>
                <th className="px-4 py-3 font-bold">ไปสาขา</th>
                <th className="px-4 py-3 font-bold text-center">สถานะ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredRows.length === 0 ? (
                <tr><td colSpan={10} className="px-4 py-8 text-center text-gray-400">ไม่พบข้อมูล — กรุณาระบุเงื่อนไขแล้วกดดูรายงาน</td></tr>
              ) : (
                filteredRows.map((r) => (
                  <tr key={`${r.item.id}-${r.id}`} className="hover:bg-accent-50/30 transition-all">
                    <td className="px-4 py-3 font-mono text-gray-900 text-xs">{r.chassis_no}</td>
                    <td className="px-4 py-3 font-mono text-gray-500 text-xs">{r.engine_no}</td>
                    <td className="px-4 py-3 text-gray-600">{r.brand}</td>
                    <td className="px-4 py-3 text-gray-600">{r.model}</td>
                    <td className="px-4 py-3 text-gray-600">{r.color}</td>
                    <td className="px-4 py-3 font-medium text-gray-900">{r.item.transfer_code}</td>
                    <td className="px-4 py-3 text-gray-600">{formatDate(r.item.transfer_date)}</td>
                    <td className="px-4 py-3 text-gray-600">{r.item.from_branch_name}</td>
                    <td className="px-4 py-3 text-gray-600">{r.item.to_branch_name}</td>
                    <td className="px-4 py-3 text-center">
                      {r.item.status === 'completed'
                        ? <span className="px-2 py-0.5 bg-green-100 text-green-600 rounded-full text-xs font-bold">โอนแล้ว</span>
                        : <span className="px-2 py-0.5 bg-accent-100 text-accent-600 rounded-full text-xs font-bold">รอโอน</span>
                      }
                    </td>
                  </tr>
                ))
              )}
            </tbody>
            {filteredRows.length > 0 && (
              <tfoot className="bg-gray-50 font-bold text-sm">
                <tr>
                  <td colSpan={5} className="px-4 py-3 text-right text-gray-700">รวมทั้งหมด</td>
                  <td colSpan={5} className="px-4 py-3 text-gray-900">{filteredRows.length} คัน</td>
                </tr>
              </tfoot>
            )}
          </table>
        </div>
      </section>

      <LookupModal open={fromBranchModalOpen} title="เลือกสาขา"
        columns={[{ key: 'branch_code', label: 'รหัสสาขา' }, { key: 'branch_name', label: 'ชื่อสาขา' }, { key: 'address', label: 'ที่อยู่' }]}
        data={activeBranches as any[]} onClose={() => setFromBranchModalOpen(false)}
        onSelect={(b) => { setFilters((p) => ({ ...p, from_branch_id: Number(b.id) })); setFromBranchModalOpen(false); }} />
    </div>
  );
};

export default ReportTransferByChassisPage;
