import { useState } from 'react';
import { FaPrint } from 'react-icons/fa6';
import { TbArrowsTransferDown, TbFileDescription } from 'react-icons/tb';
import { useStockTransfer } from '../hooks/useStockTransfer';
import { useStockBranch } from '../../branch/hooks/useStockBranch';
import LookupModal from '../../components/LookupModal';
import LookupField from '../../components/LookupField';
import { formatDate } from '../../utils/formatDate';

// Mock cost data for accounting report
const vehicleCosts: Record<string, { cost_price: number; sell_price: number; vat: number }> = {
  TYNO000007: { cost_price: 32_940, sell_price: 24_900, vat: 2_305.80 },
  TYNO000008: { cost_price: 32_940, sell_price: 24_900, vat: 2_305.80 },
  TYNO000009: { cost_price: 32_940, sell_price: 24_900, vat: 2_305.80 },
  MH3SG31B001: { cost_price: 45_500, sell_price: 39_900, vat: 3_185.00 },
  MH3SG31B002: { cost_price: 45_500, sell_price: 39_900, vat: 3_185.00 },
};

const TransferReportAccountPage = () => {
  const { items } = useStockTransfer();
  const { items: branches } = useStockBranch();

  const [filters, setFilters] = useState({
    from_branch_id: 0, to_branch_id: 0,
    date_from: '', date_to: '',
    vehicle_status: 'all' as 'new' | 'used' | 'all',
  });
  const [fromBranchModalOpen, setFromBranchModalOpen] = useState(false);
  const [toBranchModalOpen, setToBranchModalOpen] = useState(false);

  const activeBranches = branches.filter((b) => b.is_active);

  const filteredItems = items.filter((item) => {
    if (filters.from_branch_id && item.from_branch_id !== filters.from_branch_id) return false;
    if (filters.to_branch_id && item.to_branch_id !== filters.to_branch_id) return false;
    if (filters.date_from && item.transfer_date < filters.date_from) return false;
    if (filters.date_to && item.transfer_date > filters.date_to) return false;
    return true;
  });

  // Flatten vehicles with cost info
  const reportRows = filteredItems.flatMap((item) =>
    item.vehicles.map((v, idx) => {
      const costs = vehicleCosts[v.chassis_no] ?? { cost_price: 0, sell_price: 0, vat: 0 };
      return { ...v, item, idx, ...costs };
    })
  );

  const totalCost = reportRows.reduce((s, r) => s + r.cost_price, 0);
  const totalVat = reportRows.reduce((s, r) => s + r.vat, 0);
  const totalSell = reportRows.reduce((s, r) => s + r.sell_price, 0);

  const inputClass = 'w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-primary-400 focus:ring-4 focus:ring-primary-500/10 outline-none transition-all';
  const fmt = (n: number) => n.toLocaleString('th-TH', { minimumFractionDigits: 2 });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <TbArrowsTransferDown className="w-6 h-6 text-primary-500" />
        <div>
          <h2 className="text-xl font-bold text-gray-800">รายงานการโอนย้ายออกจากสาขา (เพื่อบัญชี)</h2>
          <nav className="flex text-xs text-gray-400 gap-2 mt-1">
            <span>จัดการสต๊อก</span><span>/</span><span>โอนย้ายรถ</span><span>/</span>
            <span className="text-primary-500 font-semibold">รายงานโอนย้ายออก (บัญชี)</span>
          </nav>
        </div>
      </div>

      {/* Filter Section */}
      <section className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 space-y-6">
        <h3 className="font-bold text-gray-700 flex items-center gap-2">
          <TbFileDescription className="w-4 h-4 text-primary-500" />เงื่อนไขการออกรายงาน
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div className="space-y-2">
            <LookupField label="โอนจากสาขา" value={activeBranches.find((b) => b.id === filters.from_branch_id)?.branch_name ?? ''} placeholder="-- ทั้งหมด --" onClick={() => setFromBranchModalOpen(true)} />
          </div>
          <div className="space-y-2">
            <LookupField label="โอนไปสาขา" value={activeBranches.find((b) => b.id === filters.to_branch_id)?.branch_name ?? ''} placeholder="-- ทั้งหมด --" onClick={() => setToBranchModalOpen(true)} />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-semibold text-gray-600">สถานะรถ</label>
            <select value={filters.vehicle_status} onChange={(e) => setFilters((p) => ({ ...p, vehicle_status: e.target.value as 'new' | 'used' | 'all' }))}
              className={`${inputClass} bg-white cursor-pointer`}>
              <option value="all">ทั้งหมด</option>
              <option value="new">รถใหม่</option>
              <option value="used">รถเก่า</option>
            </select>
          </div>
          <div className="space-y-2">
            <label className="text-sm font-semibold text-gray-600">จากวันที่</label>
            <input type="date" value={filters.date_from} onChange={(e) => setFilters((p) => ({ ...p, date_from: e.target.value }))}
              className={inputClass} />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-semibold text-gray-600">ถึงวันที่</label>
            <input type="date" value={filters.date_to} onChange={(e) => setFilters((p) => ({ ...p, date_to: e.target.value }))}
              className={inputClass} />
          </div>
          <div className="flex items-end justify-end">
            <button onClick={() => window.print()}
              className="bg-gradient-to-r from-primary-400 to-primary-500 text-white px-6 py-2.5 rounded-xl text-sm font-bold shadow-md hover:opacity-90 transition-all flex items-center gap-2">
              <FaPrint className="w-3 h-3" />ดูรายงาน / พิมพ์
            </button>
          </div>
        </div>
      </section>

      {/* Report Table */}
      <section className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-6 border-b border-gray-50 flex items-center justify-between">
          <h3 className="font-bold text-gray-700">รายงานการโอนย้ายจากสาขา เพื่อ บ/ช</h3>
          <span className="text-xs text-gray-400">{reportRows.length} รายการ</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50 text-gray-500 text-xs uppercase tracking-wider">
              <tr>
                <th className="px-3 py-3 font-bold">เลขที่โอน</th>
                <th className="px-3 py-3 font-bold">วันที่</th>
                <th className="px-3 py-3 font-bold">จากสาขา</th>
                <th className="px-3 py-3 font-bold">ไปสาขา</th>
                <th className="px-3 py-3 font-bold">ยี่ห้อ</th>
                <th className="px-3 py-3 font-bold">รุ่น</th>
                <th className="px-3 py-3 font-bold">เลขตัวถัง</th>
                <th className="px-3 py-3 font-bold text-right">ราคาทุน</th>
                <th className="px-3 py-3 font-bold text-right">VAT</th>
                <th className="px-3 py-3 font-bold text-right">ราคาขาย</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {reportRows.length === 0 ? (
                <tr><td colSpan={10} className="px-4 py-8 text-center text-gray-400">ไม่พบข้อมูล — กรุณาระบุเงื่อนไขแล้วกดดูรายงาน</td></tr>
              ) : (
                reportRows.map((r) => (
                  <tr key={`${r.item.id}-${r.id}`} className="hover:bg-primary-50/30 transition-all">
                    <td className="px-3 py-3 font-medium text-gray-900">{r.idx === 0 ? r.item.transfer_code : ''}</td>
                    <td className="px-3 py-3 text-gray-600">{r.idx === 0 ? formatDate(r.item.transfer_date) : ''}</td>
                    <td className="px-3 py-3 text-gray-600">{r.idx === 0 ? r.item.from_branch_name : ''}</td>
                    <td className="px-3 py-3 text-gray-600">{r.idx === 0 ? r.item.to_branch_name : ''}</td>
                    <td className="px-3 py-3 text-gray-600">{r.brand}</td>
                    <td className="px-3 py-3 text-gray-600">{r.model}</td>
                    <td className="px-3 py-3 font-mono text-gray-900 text-xs">{r.chassis_no}</td>
                    <td className="px-3 py-3 text-right text-gray-700">{fmt(r.cost_price)}</td>
                    <td className="px-3 py-3 text-right text-gray-500">{fmt(r.vat)}</td>
                    <td className="px-3 py-3 text-right text-gray-700">{fmt(r.sell_price)}</td>
                  </tr>
                ))
              )}
            </tbody>
            {reportRows.length > 0 && (
              <tfoot className="bg-gray-50 font-bold text-sm">
                <tr>
                  <td colSpan={7} className="px-3 py-3 text-right text-gray-700">รวมทั้งหมด ({reportRows.length} คัน)</td>
                  <td className="px-3 py-3 text-right text-gray-900">{fmt(totalCost)}</td>
                  <td className="px-3 py-3 text-right text-gray-700">{fmt(totalVat)}</td>
                  <td className="px-3 py-3 text-right text-gray-900">{fmt(totalSell)}</td>
                </tr>
              </tfoot>
            )}
          </table>
        </div>
      </section>
      {/* Lookup Modals */}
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

export default TransferReportAccountPage;
