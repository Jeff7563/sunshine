import { useState } from 'react';
import { FaPrint } from 'react-icons/fa6';
import { TbFileDescription, TbReportAnalytics } from 'react-icons/tb';
import { useStockTransfer } from '../../stock-transfer/hooks/useStockTransfer';
import { useStockBranch } from '../../stock-branch/hooks/useStockBranch';
import { LookupModal, LookupField, PageHeader } from '../../components';
import { formatDate } from '../../utils/formatDate';

const ReportInTransitPage = () => {
  const { items } = useStockTransfer();
  const { items: branches } = useStockBranch();

  const [filters, setFilters] = useState({
    from_branch_id: 0, to_branch_id: 0,
    date_from: '', date_to: '',
  });
  const [fromBranchModalOpen, setFromBranchModalOpen] = useState(false);
  const [toBranchModalOpen, setToBranchModalOpen] = useState(false);

  const activeBranches = branches.filter((b) => b.is_active);

  // Only show items that are still in-transit (not completed)
  const filteredItems = items.filter((item) => {
    if (item.status === 'completed') return false;
    if (filters.from_branch_id && item.from_branch_id !== filters.from_branch_id) return false;
    if (filters.to_branch_id && item.to_branch_id !== filters.to_branch_id) return false;
    if (filters.date_from && item.transfer_date < filters.date_from) return false;
    if (filters.date_to && item.transfer_date > filters.date_to) return false;
    return true;
  });

  const totalVehicles = filteredItems.reduce((s, i) => s + i.vehicles.length, 0);

  const inputClass = 'w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-accent-400 focus:ring-4 focus:ring-accent-500/10 outline-none transition-all';

  return (
    <div className="space-y-6">
      <PageHeader
        icon={TbReportAnalytics}
        title="รายงานสินค้าระหว่างทาง"
        breadcrumbs={[
          { label: 'รับสินค้าเข้าสต็อก' },
          { label: 'รายงาน' },
          { label: 'รายงานสินค้าระหว่างทาง', active: true },
        ]}
      />

      {/* Filter Section */}
      <section className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 space-y-6">
        <h3 className="font-bold text-gray-700 flex items-center gap-2">
          <TbFileDescription className="w-4 h-4 text-accent-500" />เงื่อนไขการออกรายงาน
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div className="space-y-2">
            <LookupField label="โอนจากสาขา" value={activeBranches.find((b) => b.id === filters.from_branch_id)?.branch_name ?? ''} placeholder="-- ทั้งหมด --" onClick={() => setFromBranchModalOpen(true)} />
          </div>
          <div className="space-y-2">
            <LookupField label="โอนไปสาขา" value={activeBranches.find((b) => b.id === filters.to_branch_id)?.branch_name ?? ''} placeholder="-- ทั้งหมด --" onClick={() => setToBranchModalOpen(true)} />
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
          <h3 className="font-bold text-gray-700">รายงานสินค้าระหว่างทาง</h3>
          <span className="text-xs text-gray-400">จำนวน {filteredItems.length} เอกสาร / {totalVehicles} คัน</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50 text-gray-500 text-xs uppercase tracking-wider">
              <tr>
                <th className="px-4 py-3 font-bold">เลขที่โอน</th>
                <th className="px-4 py-3 font-bold">วันที่โอน</th>
                <th className="px-4 py-3 font-bold">จากสาขา</th>
                <th className="px-4 py-3 font-bold">ไปสาขา</th>
                <th className="px-4 py-3 font-bold">ยี่ห้อ</th>
                <th className="px-4 py-3 font-bold">รุ่น</th>
                <th className="px-4 py-3 font-bold">สี</th>
                <th className="px-4 py-3 font-bold">เลขตัวถัง</th>
                <th className="px-4 py-3 font-bold">เลขเครื่อง</th>
                <th className="px-4 py-3 font-bold text-center">จำนวนวัน</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredItems.length === 0 ? (
                <tr><td colSpan={10} className="px-4 py-8 text-center text-gray-400">ไม่พบข้อมูล — ไม่มีสินค้าระหว่างทาง</td></tr>
              ) : (
                filteredItems.flatMap((item) =>
                  item.vehicles.map((v, idx) => {
                    const daysInTransit = Math.floor((Date.now() - new Date(item.transfer_date).getTime()) / (1000 * 60 * 60 * 24));
                    return (
                      <tr key={`${item.id}-${v.id}`} className="hover:bg-accent-50/30 transition-all">
                        <td className="px-4 py-3 font-medium text-gray-900">{idx === 0 ? item.transfer_code : ''}</td>
                        <td className="px-4 py-3 text-gray-600">{idx === 0 ? formatDate(item.transfer_date) : ''}</td>
                        <td className="px-4 py-3 text-gray-600">{idx === 0 ? item.from_branch_name : ''}</td>
                        <td className="px-4 py-3 text-gray-600">{idx === 0 ? item.to_branch_name : ''}</td>
                        <td className="px-4 py-3 text-gray-600">{v.brand}</td>
                        <td className="px-4 py-3 text-gray-600">{v.model}</td>
                        <td className="px-4 py-3 text-gray-600">{v.color}</td>
                        <td className="px-4 py-3 font-mono text-gray-900 text-xs">{v.chassis_no}</td>
                        <td className="px-4 py-3 font-mono text-gray-500 text-xs">{v.engine_no}</td>
                        <td className="px-4 py-3 text-center">
                          {idx === 0 && (
                            <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${daysInTransit > 7 ? 'bg-red-100 text-red-600' : 'bg-yellow-100 text-yellow-600'}`}>
                              {daysInTransit} วัน
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })
                )
              )}
            </tbody>
            {filteredItems.length > 0 && (
              <tfoot className="bg-gray-50 font-bold text-sm">
                <tr>
                  <td colSpan={4} className="px-4 py-3 text-right text-gray-700">รวมทั้งหมด</td>
                  <td colSpan={6} className="px-4 py-3 text-gray-900">{filteredItems.length} เอกสาร / {totalVehicles} คัน</td>
                </tr>
              </tfoot>
            )}
          </table>
        </div>
      </section>

      <LookupModal open={fromBranchModalOpen} title="เลือกสาขาต้นทาง"
        columns={[{ key: 'branch_code', label: 'รหัสสาขา' }, { key: 'branch_name', label: 'ชื่อสาขา' }, { key: 'address', label: 'ที่อยู่' }]}
        data={activeBranches as any[]} onClose={() => setFromBranchModalOpen(false)}
        onSelect={(b) => { setFilters((p) => ({ ...p, from_branch_id: Number(b.id) })); setFromBranchModalOpen(false); }} />
      <LookupModal open={toBranchModalOpen} title="เลือกสาขาปลายทาง"
        columns={[{ key: 'branch_code', label: 'รหัสสาขา' }, { key: 'branch_name', label: 'ชื่อสาขา' }, { key: 'address', label: 'ที่อยู่' }]}
        data={activeBranches as any[]} onClose={() => setToBranchModalOpen(false)}
        onSelect={(b) => { setFilters((p) => ({ ...p, to_branch_id: Number(b.id) })); setToBranchModalOpen(false); }} />
    </div>
  );
};

export default ReportInTransitPage;
