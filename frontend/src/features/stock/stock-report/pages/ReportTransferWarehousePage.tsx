import { useState } from 'react';
import { FaPrint, FaFileExcel } from 'react-icons/fa6';
import { TbReportAnalytics, TbFileDescription } from 'react-icons/tb';
import { useStockTransfer } from '../../stock-transfer/hooks/useStockTransfer';
import { useStockBranch } from '../../stock-branch/hooks/useStockBranch';
import { LookupModal, LookupField, PageHeader } from '../../components';

const ReportTransferWarehousePage = () => {
  const { items } = useStockTransfer();
  const { items: branches } = useStockBranch();

  const [filters, setFilters] = useState({ branch_id: 0, status: '' });
  const [branchModalOpen, setBranchModalOpen] = useState(false);

  const activeBranches = branches.filter((b) => b.is_active);

  const filteredTransfers = items.filter((item) => {
    if (filters.branch_id && item.from_branch_id !== filters.branch_id) return false;
    if (filters.status && item.current_status !== filters.status) return false;
    return true;
  });

  const inputClass = 'w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-accent-500 focus:ring-4 focus:ring-accent-500/10 outline-none transition-all';

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <PageHeader icon={TbReportAnalytics} title="รายงานการโอนย้ายระหว่างคลัง" breadcrumbs={[{ label: 'Inventory' }, { label: 'Reports' }, { label: 'Warehouse Transfer', active: true }]} />

      <section className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 space-y-8">
        <h3 className="text-[11px] font-bold text-gray-400 flex items-center gap-2 uppercase tracking-widest leading-none"><TbFileDescription className="w-4 h-4 text-accent-500" />เงื่อนไขการออกรายงาน (Transfer Filters)</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div><LookupField label="สาขาที่โอน" value={activeBranches.find((b) => b.id === filters.branch_id)?.branch_name ?? ''} placeholder="-- ทั้งหมด --" onClick={() => setBranchModalOpen(true)} /></div>
          <div className="space-y-2">
            <label className="text-[12px] font-bold text-gray-400 uppercase tracking-widest leading-relaxed">สถานะการโอน</label>
            <select value={filters.status} onChange={(e) => setFilters((p) => ({ ...p, status: e.target.value }))} className={`${inputClass} bg-white cursor-pointer text-sm font-semibold text-gray-700`}>
              <option value="">-- ทั้งหมด --</option>
              <option value="transferred">โอนแล้ว</option>
              <option value="pending">รอโอน</option>
            </select>
          </div>
          <div className="flex items-end gap-3 pb-0.5 md:col-span-2">
            <button onClick={() => window.print()} className="bg-emerald-600 text-white px-6 py-2.5 rounded-xl text-[13px] font-semibold shadow-md hover:bg-emerald-700 transition-all flex items-center gap-2 active:scale-95 border border-emerald-500"><FaPrint className="w-3.5 h-3.5" /> พิมพ์รายงาน</button>
            <button className="px-6 py-2.5 rounded-xl text-[13px] font-semibold bg-white text-gray-400 border border-gray-200 hover:text-green-600 hover:border-green-200 hover:bg-green-50 transition-all flex items-center gap-2 active:scale-95"><FaFileExcel className="w-3.5 h-3.5" /> ส่งออก Excel</button>
          </div>
        </div>
      </section>

      <section className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="px-8 py-5 border-b border-gray-50 flex items-center justify-between bg-gray-50/20">
          <h3 className="text-[11px] font-bold text-gray-400 uppercase tracking-widest leading-none">รายการโอนย้ายระหว่างคลัง</h3>
          <span className="text-[10px] font-bold text-indigo-400 tracking-wider bg-indigo-50 px-3 py-1 rounded-lg border border-indigo-100">{filteredTransfers.length} รายการที่ประมวลผล</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-gray-50/30 text-gray-400 text-[10px] font-bold uppercase tracking-widest border-b">
              <tr>
                <th className="px-8 py-5">เลขที่โอน</th>
                <th className="px-4 py-5 font-bold">วันที่โอน</th>
                <th className="px-4 py-5 font-bold">จากคลัง</th>
                <th className="px-4 py-5 font-bold">ไปคลัง</th>
                <th className="px-4 py-5 font-bold">ยี่ห้อ / รุ่น</th>
                <th className="px-4 py-5 font-bold">สี</th>
                <th className="px-4 py-5 font-bold">เลขตัวถัง</th>
                <th className="px-8 py-5 font-bold text-center">สถานะ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filteredTransfers.length === 0 ? (
                <tr><td colSpan={8} className="px-4 py-12 text-center text-gray-300 font-semibold italic">ไม่พบข้อมูลตามเงื่อนไขที่ระบุ</td></tr>
              ) : (
                filteredTransfers.map((v, idx) => (
                  <tr key={`${v.chassis_no}-${idx}`} className="hover:bg-gray-50/50 transition-colors cursor-default">
                    <td className="px-8 py-4 font-mono text-xs font-semibold text-gray-900 leading-tight">{v.transfer_no}</td>
                    <td className="px-4 py-4 text-gray-700 font-medium text-sm">{v.transfer_date}</td>
                    <td className="px-4 py-4 text-gray-700 font-semibold text-sm">{v.from_warehouse_name}</td>
                    <td className="px-4 py-4 text-gray-700 font-semibold text-sm">{v.to_warehouse_name}</td>
                    <td className="px-4 py-4"><span className="text-sm font-semibold text-gray-800">{v.brand} {v.model}</span></td>
                    <td className="px-4 py-4 text-gray-400 font-bold uppercase text-[10px] tracking-widest">{v.color}</td>
                    <td className="px-4 py-4 font-mono text-xs text-gray-400 italic">{v.chassis_no}</td>
                    <td className="px-8 py-4 text-center">
                        {v.current_status === 'transferred'
                            ? <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-600 border border-emerald-100">โอนแล้ว</span>
                            : <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-amber-50 text-amber-600 border border-amber-100">รอโอน</span>
                        }
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        <div className="bg-gray-50/50 px-8 py-4 border-t border-gray-100 flex items-center justify-between">
           <span className="text-[11px] font-bold text-gray-400 uppercase tracking-widest">สรุปยอดรวม {filteredTransfers.length} รายการโอนย้าย</span>
        </div>
      </section>

      <LookupModal open={branchModalOpen} title="เลือกสาขา" columns={[{ key: 'branch_code', label: 'รหัสสาขา' }, { key: 'branch_name', label: 'ชื่อสาขา' }]} data={activeBranches as any[]} onClose={() => setBranchModalOpen(false)} onSelect={(b) => { setFilters((p) => ({ ...p, branch_id: Number(b.id) })); setBranchModalOpen(false); }} />
    </div>
  );
};

export default ReportTransferWarehousePage;
