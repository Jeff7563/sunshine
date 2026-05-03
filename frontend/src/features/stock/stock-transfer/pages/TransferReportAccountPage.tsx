import { useState } from 'react';
import { FaPrint } from 'react-icons/fa6';
import { TbArrowsTransferDown, TbFileDescription } from 'react-icons/tb';
import { useStockTransfer } from '../hooks/useStockTransfer';
import { useStockBranch } from '../../stock-branch/hooks/useStockBranch';
import { LookupModal, LookupField, PageHeader } from '../../components';
import { formatDate } from '../../utils/formatDate';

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

  const reportRows = items
    .filter((item) => {
      if (filters.from_branch_id && item.from_branch_id !== filters.from_branch_id) return false;
      if (filters.to_branch_id && item.to_branch_id !== filters.to_branch_id) return false;
      if (filters.date_from && item.transfer_date < filters.date_from) return false;
      if (filters.date_to && item.transfer_date > filters.date_to) return false;
      return true;
    })
    .flatMap((item) =>
      item.vehicles
        .filter((v) => {
          if (filters.vehicle_status === 'new') return v.condition === 'รถใหม่';
          if (filters.vehicle_status === 'used') return v.condition === 'รถมือสอง';
          return true;
        })
        .map((v, idx) => ({
          ...v,
          item,
          idx,
          cost_price: (v as any).cost_price || 0,
          vat: ((v as any).cost_price || 0) * 0.07,
          sell_price: ((v as any).cost_price || 0) * 1.07,
        }))
    );

  const totalCost = reportRows.reduce((s, r) => s + r.cost_price, 0);
  const totalVat = reportRows.reduce((s, r) => s + r.vat, 0);
  const totalSell = reportRows.reduce((s, r) => s + r.sell_price, 0);

  const inputClass = 'w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-accent-400 focus:ring-4 focus:ring-accent-500/10 outline-none transition-all';
  const fmt = (n: number) => n.toLocaleString('th-TH', { minimumFractionDigits: 2 });

  return (
    <div className="space-y-6">
      {/* Header */}
      <PageHeader
        icon={TbArrowsTransferDown}
        title="รายงานการโอนย้ายสินค้าระหว่างสาขา (สรุปทางบัญชี)"
        breadcrumbs={[
          { label: 'รายงานสต็อกสินค้า' },
          { label: 'การโอนย้ายรถ' },
          { label: 'รายงานการโอนย้ายสินค้าระหว่างสาขา (สรุปทางบัญชี)', active: true },
        ]}
      />

      {/* Filter Section */}
      <section className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 space-y-6">
        <h3 className="font-semibold text-gray-800 flex items-center gap-2">
          <TbFileDescription className="w-5 h-5 text-accent-500" /> เงื่อนไขการออกรายงาน
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div className="space-y-2">
            <LookupField label="สาขาต้นทาง" value={activeBranches.find((b) => b.id === filters.from_branch_id)?.branch_name ?? ''} placeholder="-- ทุกสาขา --" onClick={() => setFromBranchModalOpen(true)} />
          </div>
          <div className="space-y-2">
            <LookupField label="สาขาปลายทาง" value={activeBranches.find((b) => b.id === filters.to_branch_id)?.branch_name ?? ''} placeholder="-- ทุกสาขา --" onClick={() => setToBranchModalOpen(true)} />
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
            <label className="text-sm font-semibold text-gray-600">เริ่มต้นวันที่</label>
            <input type="date" value={filters.date_from} onChange={(e) => setFilters((p) => ({ ...p, date_from: e.target.value }))}
              className={inputClass} />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-semibold text-gray-600">สิ้นสุดวันที่</label>
            <input type="date" value={filters.date_to} onChange={(e) => setFilters((p) => ({ ...p, date_to: e.target.value }))}
              className={inputClass} />
          </div>
          <div className="flex items-end justify-end">
            <button onClick={() => window.print()}
              className="bg-accent-600 text-white px-8 py-2.5 rounded-xl text-sm font-semibold shadow-md hover:bg-accent-700 transition-all flex items-center gap-2  border border-accent-500">
              <FaPrint className="w-3.5 h-3.5" /> พิมพ์รายงาน / บันทึก
            </button>
          </div>
        </div>
      </section>

      {/* Report Table */}
      <section className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-6 border-b border-gray-50 flex items-center justify-between bg-gray-50/10">
          <h3 className="font-semibold text-gray-800">รายงานสรุปการโอนย้ายรถ (แยกตามบัญชี)</h3>
          <span className="text-[10px] font-semibold text-gray-400 uppercase tracking-widest">{reportRows.length} รายการ</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50 text-gray-400 text-[11px] uppercase tracking-widest">
              <tr>
                <th className="px-3 py-3 font-semibold">เลขที่ใบโอน</th>
                <th className="px-3 py-3 font-semibold">วันที่โอน</th>
                <th className="px-3 py-3 font-semibold">จากสาขา</th>
                <th className="px-3 py-3 font-semibold">ไปสาขา</th>
                <th className="px-3 py-3 font-semibold">ยี่ห้อ</th>
                <th className="px-3 py-3 font-semibold">รุ่น</th>
                <th className="px-3 py-3 font-semibold">เลขตัวถังรถ</th>
                <th className="px-3 py-3 font-semibold text-right">ราคาทุน</th>
                <th className="px-3 py-3 font-semibold text-right">VAT</th>
                <th className="px-3 py-3 font-semibold text-right">ยอดรวม</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {reportRows.length === 0 ? (
                <tr><td colSpan={10} className="px-4 py-8 text-center text-gray-400">ไม่พบข้อมูล — กรุณาเลือกเงื่อนไขเพื่อออกรายงาน</td></tr>
              ) : (
                reportRows.map((r) => (
                  <tr key={`${r.item.id}-${r.id}`} className="hover:bg-gray-50 transition-all border-b border-gray-50 last:border-0">
                    <td className="px-3 py-3 font-semibold text-accent-700">{r.idx === 0 ? r.item.transfer_code : ''}</td>
                    <td className="px-3 py-3 font-medium text-gray-500">{r.idx === 0 ? formatDate(r.item.transfer_date) : ''}</td>
                    <td className="px-3 py-3 font-medium text-gray-500">{r.idx === 0 ? r.item.from_branch_name : ''}</td>
                    <td className="px-3 py-3 font-medium text-gray-500">{r.idx === 0 ? r.item.to_branch_name : ''}</td>
                    <td className="px-3 py-3 font-semibold text-gray-900">{r.brand}</td>
                    <td className="px-3 py-3 font-medium text-gray-700">{r.model}</td>
                    <td className="px-3 py-3  font-semibold text-gray-900 text-xs">{r.chassis_no}</td>
                    <td className="px-3 py-3 text-right font-semibold text-gray-800">{fmt(r.cost_price)}</td>
                    <td className="px-3 py-3 text-right font-medium text-gray-400">{fmt(r.vat)}</td>
                    <td className="px-3 py-3 text-right font-semibold text-gray-800">{fmt(r.sell_price)}</td>
                  </tr>
                ))
              )}
            </tbody>
            {reportRows.length > 0 && (
              <tfoot className="bg-gray-50 font-semibold text-sm border-t-2 border-gray-100">
                <tr>
                  <td colSpan={7} className="px-3 py-4 text-right text-gray-400 uppercase tracking-widest text-[11px] font-semibold">สรุปยอดรวม ({reportRows.length} คัน)</td>
                  <td className="px-3 py-4 text-right text-accent-700 font-semibold">{fmt(totalCost)}</td>
                  <td className="px-3 py-4 text-right text-gray-500">{fmt(totalVat)}</td>
                  <td className="px-3 py-4 text-right text-emerald-700 font-semibold">{fmt(totalSell)}</td>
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
