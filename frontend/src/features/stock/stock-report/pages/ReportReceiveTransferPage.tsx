import { useState } from 'react';
import { FaPrint, FaFileExcel } from 'react-icons/fa6';
import { TbReportAnalytics, TbFileDescription } from 'react-icons/tb';
import { useStockReceive } from '../../stock-receive/hooks/useStockReceive';
import { useStockBranch } from '../../stock-branch/hooks/useStockBranch';
import { LookupModal, LookupField, PageHeader } from '../../components';

const ReportReceiveTransferPage = () => {
  const { items } = useStockReceive();
  const { items: branches } = useStockBranch();

  const [filters, setFilters] = useState({ branch_id: 0 });
  const [branchModalOpen, setBranchModalOpen] = useState(false);

  const activeBranches = branches.filter((b) => b.is_active);

  const transferReceives = items.filter((item) => {
    if (filters.branch_id && item.branch_id !== filters.branch_id) return false;
    return item.receive_type === 'transfer';
  });

  const inputClass = 'w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-accent-500 focus:ring-4 focus:ring-accent-500/10 outline-none transition-all';

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <PageHeader icon={TbReportAnalytics} title="รายงานการรับสินค้าจากการโอนย้าย" breadcrumbs={[{ label: 'Inventory' }, { label: 'Reports' }, { label: 'Receive Transfer', active: true }]} />

      <section className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 space-y-8">
        <h3 className="text-[11px] font-bold text-gray-400 flex items-center gap-2 uppercase tracking-widest leading-none"><TbFileDescription className="w-4 h-4 text-accent-500" />เงื่อนไขการออกรายงาน (Receive Filters)</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div><LookupField label="รับที่สาขา" value={activeBranches.find((b) => b.id === filters.branch_id)?.branch_name ?? ''} placeholder="-- ทั้งหมด --" onClick={() => setBranchModalOpen(true)} /></div>
          <div className="flex items-end gap-3 pb-0.5 md:col-span-3">
            <button onClick={() => window.print()} className="bg-emerald-600 text-white px-6 py-2.5 rounded-xl text-[13px] font-semibold shadow-md hover:bg-emerald-700 transition-all flex items-center gap-2 active:scale-95 border border-emerald-500"><FaPrint className="w-3.5 h-3.5" /> พิมพ์รายงาน</button>
            <button className="px-6 py-2.5 rounded-xl text-[13px] font-semibold bg-white text-gray-400 border border-gray-200 hover:text-green-600 hover:border-green-200 hover:bg-green-50 transition-all flex items-center gap-2 active:scale-95"><FaFileExcel className="w-3.5 h-3.5" /> ส่งออก Excel</button>
          </div>
        </div>
      </section>

      <section className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="px-8 py-5 border-b border-gray-50 flex items-center justify-between bg-gray-50/20">
          <h3 className="text-[11px] font-bold text-gray-400 uppercase tracking-widest leading-none">รายการรับสินค้าจากการโอนย้าย</h3>
          <span className="text-[10px] font-bold text-indigo-400 bg-indigo-50/50 px-3 py-1 rounded-lg border border-indigo-100 uppercase tracking-widest">{transferReceives.length} รายการ</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-gray-50/30 text-gray-400 text-[10px] font-bold uppercase tracking-widest border-b">
              <tr>
                <th className="px-8 py-5">เลขที่รับ/โอน</th>
                <th className="px-4 py-5 font-bold">วันที่รับ</th>
                <th className="px-4 py-5 font-bold">รับที่สาขา</th>
                <th className="px-4 py-5 font-bold">ยี่ห้อ / รุ่น</th>
                <th className="px-4 py-5 font-bold">สี</th>
                <th className="px-4 py-5 font-bold">เลขตัวถัง</th>
                <th className="px-4 py-5 font-bold">เลขเครื่อง</th>
                <th className="px-8 py-5 font-bold text-center">สถานะ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {transferReceives.length === 0 ? (
                <tr><td colSpan={8} className="px-4 py-12 text-center text-gray-300 font-semibold italic">ไม่พบข้อมูลการรับจากการโอนย้าย</td></tr>
              ) : (
                transferReceives.map((v, idx) => (
                  <tr key={`${v.receive_code}-${idx}`} className="hover:bg-gray-50/50 transition-colors cursor-default">
                    <td className="px-8 py-4 font-mono text-xs font-semibold text-gray-900 leading-tight">{v.receive_code}</td>
                    <td className="px-4 py-4 text-gray-700 font-medium text-sm">{v.receive_date}</td>
                    <td className="px-4 py-4 text-gray-700 font-semibold text-sm">{v.branch_name}</td>
                    <td className="px-4 py-4"><span className="text-sm font-semibold text-gray-800">{v.vehicles[0]?.brand} {v.vehicles[0]?.model}</span></td>
                    <td className="px-4 py-4 text-gray-400 font-bold uppercase text-[10px] tracking-widest">{v.vehicles[0]?.color}</td>
                    <td className="px-4 py-4 font-mono text-xs font-medium text-gray-600">{v.vehicles[0]?.chassis_no}</td>
                    <td className="px-4 py-4 font-mono text-[10px] text-gray-400">{v.vehicles[0]?.engine_no}</td>
                    <td className="px-8 py-4 text-center">
                       <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-600 border border-emerald-100 uppercase tracking-widest">รับแล้ว</span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      <LookupModal open={branchModalOpen} title="เลือกสาขา" columns={[{ key: 'branch_code', label: 'รหัสสาขา' }, { key: 'branch_name', label: 'ชื่อสาขา' }]} data={activeBranches as any[]} onClose={() => setBranchModalOpen(false)} onSelect={(b) => { setFilters((p) => ({ ...p, branch_id: Number(b.id) })); setBranchModalOpen(false); }} />
    </div>
  );
};

export default ReportReceiveTransferPage;
