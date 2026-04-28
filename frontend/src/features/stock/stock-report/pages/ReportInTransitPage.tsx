import { useState } from 'react';
import { FaPrint, FaFileExcel } from 'react-icons/fa6';
import { TbReportAnalytics, TbFileDescription } from 'react-icons/tb';
import { useStockTransfer } from '../../stock-transfer/hooks/useStockTransfer';
import { useStockBranch } from '../../stock-branch/hooks/useStockBranch';
import { LookupModal, LookupField, PageHeader } from '../../components';

const ReportInTransitPage = () => {
  const { items } = useStockTransfer();
  const { items: branches } = useStockBranch();

  const [filters, setFilters] = useState({ from_branch_id: 0, to_branch_id: 0 });
  const [branchModalType, setBranchModalType] = useState<'from' | 'to' | null>(null);

  const activeBranches = branches.filter((b) => b.is_active);

  const inTransitItems = items.filter((item) => {
    if (item.current_status !== 'pending') return false;
    if (filters.from_branch_id && item.from_branch_id !== filters.from_branch_id) return false;
    if (filters.to_branch_id && item.to_branch_id !== filters.to_branch_id) return false;
    return true;
  });

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <PageHeader icon={TbReportAnalytics} title="รายงานสินค้าระหว่างทาง (In-Transit)" breadcrumbs={[{ label: 'Inventory' }, { label: 'Reports' }, { label: 'In-Transit', active: true }]} />

      <section className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 space-y-8">
        <h3 className="text-[11px] font-bold text-gray-400 flex items-center gap-2 uppercase tracking-widest leading-none"><TbFileDescription className="w-4 h-4 text-accent-500" />เงื่อนไขการตรวจสอบ (Transit Filters)</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div><LookupField label="จากต้นทาง" value={activeBranches.find((b) => b.id === filters.from_branch_id)?.branch_name ?? ''} placeholder="-- ทั้งหมด --" onClick={() => setBranchModalType('from')} /></div>
          <div><LookupField label="ไปปลายทาง" value={activeBranches.find((b) => b.id === filters.to_branch_id)?.branch_name ?? ''} placeholder="-- ทั้งหมด --" onClick={() => setBranchModalType('to')} /></div>
          <div className="flex items-end gap-3 pb-0.5 md:col-span-2">
            <button onClick={() => window.print()} className="bg-emerald-600 text-white px-6 py-2.5 rounded-xl text-[13px] font-semibold shadow-md hover:bg-emerald-700 transition-all flex items-center gap-2 active:scale-95 border border-emerald-500"><FaPrint className="w-3.5 h-3.5" /> พิมพ์รายงาน</button>
            <button className="px-6 py-2.5 rounded-xl text-[13px] font-semibold bg-white text-gray-400 border border-gray-200 hover:text-green-600 hover:border-green-200 hover:bg-green-50 transition-all flex items-center gap-2 active:scale-95"><FaFileExcel className="w-3.5 h-3.5" /> Excel</button>
          </div>
        </div>
      </section>

      <section className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="px-8 py-5 border-b border-gray-50 flex items-center justify-between bg-gray-50/20">
          <h3 className="text-[11px] font-bold text-gray-400 uppercase tracking-widest leading-none">รายการสินค้าระหว่างทาง</h3>
          <span className="text-[10px] font-bold text-amber-500 bg-amber-50 px-3 py-1 rounded-lg border border-amber-100 uppercase tracking-widest">{inTransitItems.length} คันอยู่ระหว่างเดินทาง</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-gray-50/30 text-gray-400 text-[10px] font-bold uppercase tracking-widest border-b">
              <tr>
                <th className="px-8 py-5">เลขที่โอน</th>
                <th className="px-4 py-5 font-bold">วันที่โอน</th>
                <th className="px-4 py-5 font-bold">ต้นทาง</th>
                <th className="px-4 py-5 font-bold">ปลายทาง</th>
                <th className="px-4 py-5 font-bold">ยี่ห้อ / รุ่น</th>
                <th className="px-4 py-5 font-bold">สี</th>
                <th className="px-4 py-5 font-bold">เลขตัวถัง</th>
                <th className="px-8 py-5 font-bold text-center">สถานะ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {inTransitItems.length === 0 ? (
                <tr><td colSpan={8} className="px-4 py-12 text-center text-gray-300 font-semibold italic">ไม่พบสินค้าระหว่างทางในขณะนี้</td></tr>
              ) : (
                inTransitItems.map((v, idx) => (
                  <tr key={`${v.transfer_no}-${idx}`} className="hover:bg-gray-50/50 transition-colors cursor-default">
                    <td className="px-8 py-4 font-mono text-xs font-semibold text-gray-900 leading-tight">{v.transfer_no}</td>
                    <td className="px-4 py-4 text-gray-700 font-medium text-sm">{v.transfer_date}</td>
                    <td className="px-4 py-4 text-gray-700 font-semibold text-sm">{v.from_branch_name}</td>
                    <td className="px-4 py-4 text-indigo-600 font-semibold text-sm">{v.to_branch_name}</td>
                    <td className="px-4 py-4"><span className="text-sm font-semibold text-gray-800">{v.brand} {v.model}</span></td>
                    <td className="px-4 py-4 text-gray-400 font-bold uppercase text-[10px] tracking-widest">{v.color}</td>
                    <td className="px-4 py-4 font-mono text-xs text-gray-400 italic">{v.chassis_no}</td>
                    <td className="px-8 py-4 text-center">
                       <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-amber-50 text-amber-600 border border-amber-100 uppercase tracking-widest">In-Transit</span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      <LookupModal open={!!branchModalType} title="เลือกสาขา" columns={[{ key: 'branch_code', label: 'รหัสสาขา' }, { key: 'branch_name', label: 'ชื่อสาขา' }]} data={activeBranches as any[]} onClose={() => setBranchModalType(null)} onSelect={(b) => { 
        if (branchModalType === 'from') setFilters((p) => ({ ...p, from_branch_id: Number(b.id) }));
        else setFilters((p) => ({ ...p, to_branch_id: Number(b.id) }));
        setBranchModalType(null); 
      }} />
    </div>
  );
};

export default ReportInTransitPage;
