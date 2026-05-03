import { useState } from 'react';
import { FaPrint } from 'react-icons/fa6';
import { TbArrowsTransferDown, TbFileDescription } from 'react-icons/tb';
import { useStockTransfer } from '../hooks/useStockTransfer';
import { useStockBranch } from '../../stock-branch/hooks/useStockBranch';
import { LookupModal, LookupField, PageHeader } from '../../components';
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

  const inputClass = 'w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-accent-400 focus:ring-4 focus:ring-accent-500/10 outline-none transition-all';

  return (
    <div className="space-y-6">
      {/* Header */}
      <PageHeader
        icon={TbArrowsTransferDown}
        title="รายงานการโอนย้ายสินค้าระหว่างสาขา (สรุปรายการโอน)"
        breadcrumbs={[
          { label: 'รายงานสต็อกสินค้า' },
          { label: 'การโอนย้ายรถ' },
          { label: 'รายงานการโอนย้ายสินค้าระหว่างสาขา (สรุปรายการโอน)', active: true },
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
            <label className="text-sm font-semibold text-gray-600">ประเภทข้อมูล</label>
            <select value={filters.data_type} onChange={(e) => setFilters((p) => ({ ...p, data_type: e.target.value as 'vehicle' | 'equipment' }))}
              className={`${inputClass} bg-white cursor-pointer`}>
              <option value="vehicle">รถจักรยานยนต์</option>
              <option value="equipment">อุปกรณ์/ของแถม</option>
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
          <h3 className="font-semibold text-gray-800">รายละเอียดการโอนย้ายสินค้าระหว่างสาขา (ตรวจสอบรายการ)</h3>
          <span className="text-[10px] font-semibold text-gray-400 uppercase tracking-widest">ทั้งหมด {filteredItems.length} รายการ / {totalVehicles} คัน</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50 text-gray-400 text-[11px] uppercase tracking-widest">
              <tr>
                <th className="px-4 py-3 font-semibold">เลขที่ใบโอน</th>
                <th className="px-4 py-3 font-semibold">วันที่โอน</th>
                <th className="px-4 py-3 font-semibold text-center">จากสาขา</th>
                <th className="px-4 py-3 font-semibold text-center">ไปสาขา</th>
                <th className="px-4 py-3 font-semibold">ยี่ห้อ</th>
                <th className="px-4 py-3 font-semibold">รุ่น</th>
                <th className="px-4 py-3 font-semibold">สี</th>
                <th className="px-4 py-3 font-semibold">เลขตัวถัง</th>
                <th className="px-4 py-3 font-semibold">เลขเครื่องยนต์</th>
                <th className="px-4 py-3 font-semibold text-center">สถานะ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredItems.length === 0 ? (
                <tr><td colSpan={10} className="px-4 py-8 text-center text-gray-400">ไม่พบข้อมูล — กรุณาเลือกเงื่อนไขเพื่อออกรายงาน</td></tr>
              ) : (
                filteredItems.flatMap((item) =>
                  item.vehicles.map((v, idx) => (
                    <tr key={`${item.id}-${v.id}`} className="hover:bg-gray-50 transition-all border-b border-gray-50 last:border-0">
                      <td className="px-4 py-3 font-semibold text-accent-700">{idx === 0 ? item.transfer_code : ''}</td>
                      <td className="px-4 py-3 font-medium text-gray-500">{idx === 0 ? formatDate(item.transfer_date) : ''}</td>
                      <td className="px-4 py-3 font-medium text-gray-500 text-center">{idx === 0 ? item.from_branch_name : ''}</td>
                      <td className="px-4 py-3 font-medium text-gray-500 text-center">{idx === 0 ? item.to_branch_name : ''}</td>
                      <td className="px-4 py-3 font-semibold text-gray-900">{v.brand}</td>
                      <td className="px-4 py-3 font-medium text-gray-700">{v.model}</td>
                      <td className="px-4 py-3 font-medium text-gray-700">{v.color}</td>
                      <td className="px-4 py-3  font-semibold text-gray-900 text-xs">{v.chassis_no}</td>
                      <td className="px-4 py-3  text-gray-400 text-xs">{v.engine_no}</td>
                      <td className="px-4 py-3 text-center">
                        {idx === 0 && (
                          item.status === 'completed'
                            ? <span className="px-2.5 py-0.5 bg-green-100 text-green-600 rounded-full text-[11px] font-semibold border border-green-200">สำเร็จ</span>
                            : <span className="px-2.5 py-0.5 bg-accent-100 text-accent-600 rounded-full text-[11px] font-semibold border border-accent-200">ค้างส่ง</span>
                        )}
                      </td>
                    </tr>
                  ))
                )
              )}
            </tbody>
            {filteredItems.length > 0 && (
              <tfoot className="bg-gray-50 font-semibold text-sm border-t-2 border-gray-100">
                <tr>
                  <td colSpan={4} className="px-4 py-4 text-right text-gray-400 uppercase tracking-widest text-[11px] font-semibold">สรุปยอดรวมรายการ</td>
                  <td colSpan={6} className="px-4 py-4 text-gray-900 font-semibold">{filteredItems.length} รายการ / {totalVehicles} คัน</td>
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
