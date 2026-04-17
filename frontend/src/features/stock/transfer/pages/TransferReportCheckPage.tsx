import { useState } from 'react';
import { FaPrint } from 'react-icons/fa6';
import { TbArrowsTransferDown, TbFileDescription } from 'react-icons/tb';
import { useStockTransfer } from '../hooks/useStockTransfer';
import { useStockBranch } from '../../branch/hooks/useStockBranch';
import LookupModal from '../../components/LookupModal';
import LookupField from '../../components/LookupField';
import { formatDate } from '../../utils/formatDate';

const TransferReportCheckPage = () => {
  const { items } = useStockTransfer();
  const { items: branches } = useStockBranch();

  const [filters, setFilters] = useState({
    from_branch_id: 0, to_branch_id: 0,
    date_from: '', date_to: '',
    data_type: 'vehicle' as 'vehicle' | 'equipment',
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

  const totalVehicles = filteredItems.reduce((s, i) => s + i.vehicles.length, 0);

  const inputClass = 'w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-primary-400 focus:ring-4 focus:ring-primary-500/10 outline-none transition-all';

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <TbArrowsTransferDown className="w-6 h-6 text-primary-500" />
        <div>
          <h2 className="text-xl font-bold text-gray-800">รายงานการโอนย้ายออกจากสาขา (เพื่อตรวจสอบ)</h2>
          <nav className="flex text-xs text-gray-400 gap-2 mt-1">
            <span>จัดการสต๊อก</span><span>/</span><span>โอนย้ายรถ</span><span>/</span>
            <span className="text-primary-500 font-semibold">รายงานโอนย้ายออก (ตรวจสอบ)</span>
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
            <label className="text-sm font-semibold text-gray-600">ประเภทข้อมูล</label>
            <select value={filters.data_type} onChange={(e) => setFilters((p) => ({ ...p, data_type: e.target.value as 'vehicle' | 'equipment' }))}
              className={`${inputClass} bg-white cursor-pointer`}>
              <option value="vehicle">โอนย้ายรถ</option>
              <option value="equipment">โอนย้ายอุปกรณ์</option>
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
          <h3 className="font-bold text-gray-700">รายงานการโอนย้ายสินค้าออกจากสาขา (เพื่อตรวจสอบ)</h3>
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
                <th className="px-4 py-3 font-bold text-center">สถานะ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredItems.length === 0 ? (
                <tr><td colSpan={10} className="px-4 py-8 text-center text-gray-400">ไม่พบข้อมูล — กรุณาระบุเงื่อนไขแล้วกดดูรายงาน</td></tr>
              ) : (
                filteredItems.flatMap((item) =>
                  item.vehicles.map((v, idx) => (
                    <tr key={`${item.id}-${v.id}`} className="hover:bg-primary-50/30 transition-all">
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
                          item.status === 'completed'
                            ? <span className="px-2 py-0.5 bg-green-100 text-green-600 rounded-full text-xs font-bold">โอนแล้ว</span>
                            : <span className="px-2 py-0.5 bg-primary-100 text-primary-600 rounded-full text-xs font-bold">รอโอน</span>
                        )}
                      </td>
                    </tr>
                  ))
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

export default TransferReportCheckPage;
