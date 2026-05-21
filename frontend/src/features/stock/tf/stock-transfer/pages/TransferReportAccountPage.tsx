import { useState } from 'react';
import { FaPrint } from 'react-icons/fa6';
import { TbArrowsTransferDown, TbFileDescription } from 'react-icons/tb';
import { useStockTransfer } from '../hooks/useStockTransfer';
import { useSetupBranch } from '@/features/parameters/setup-organization/branch/hooks/useSetupBranch';
import type { BranchItem } from '@/features/stock/types';
import { LookupModal, LookupField, PageHeader, ActionSpeedDial, ScrollToTop } from '@/features/stock/components';
import { Alert } from '@/utils/sweetalert';
import { formatDate } from '@/features/stock/utils/formatDate';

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

  const activeBranches = (branches || []).filter((b: BranchItem) => b.is_active);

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
          if (filters.vehicle_status === 'new') return v.condition === 'เธฃเธ–เนเธซเธกเน';
          if (filters.vehicle_status === 'used') return v.condition === 'เธฃเธ–เธกเธทเธญเธชเธญเธ';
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
        title="เธฃเธฒเธขเธเธฒเธเธเธฒเธฃเนเธญเธเธขเนเธฒเธขเธชเธดเธเธเนเธฒเธฃเธฐเธซเธงเนเธฒเธเธชเธฒเธเธฒ (เธชเธฃเธธเธเธ—เธฒเธเธเธฑเธเธเธต)"
        breadcrumbs={[
          { label: 'เธฃเธฒเธขเธเธฒเธเธชเธ•เนเธญเธเธชเธดเธเธเนเธฒ' },
          { label: 'เธเธฒเธฃเนเธญเธเธขเนเธฒเธขเธฃเธ–' },
          { label: 'เธฃเธฒเธขเธเธฒเธเธเธฒเธฃเนเธญเธเธขเนเธฒเธขเธชเธดเธเธเนเธฒเธฃเธฐเธซเธงเนเธฒเธเธชเธฒเธเธฒ (เธชเธฃเธธเธเธ—เธฒเธเธเธฑเธเธเธต)', active: true },
        ]}
      />

      {/* Filter Section - Premium V4 Style */}
      <section className="bg-white rounded-[2.5rem] shadow-xl shadow-gray-200/30 border border-gray-100 p-10 relative overflow-hidden group/filter">
        <div className="absolute top-0 right-0 w-64 h-64 bg-orange-50/50 rounded-full blur-[100px] opacity-40 -translate-y-1/2 translate-x-1/2 pointer-events-none" />
        
        <div className="flex items-center gap-4 mb-10 border-b border-gray-50 pb-8 relative z-10">
          <div className="p-3.5 bg-orange-50 text-orange-500 rounded-2xl border border-orange-100 shadow-sm transition-transform group-hover/filter:rotate-3">
             <TbFileDescription size={26} />
          </div>
          <div>
            <h3 className="text-xl font-bold text-gray-900 tracking-tight leading-none">เน€เธเธทเนเธญเธเนเธเธเธฒเธฃเธญเธญเธเธฃเธฒเธขเธเธฒเธ (Account Filter)</h3>
            <p className="text-[11px] font-bold text-gray-400 mt-1.5 uppercase tracking-[0.2em] opacity-80">Financial Report Parameters & Criteria</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 relative z-10">
          <div className="space-y-2">
            <LookupField label="เธชเธฒเธเธฒเธ•เนเธเธ—เธฒเธ (Source Branch)" value={activeBranches.find((b) => b.id === filters.from_branch_id)?.branch_name ?? ''} placeholder="-- เธ—เธธเธเธชเธฒเธเธฒ --" onClick={() => setFromBranchModalOpen(true)} />
          </div>
          <div className="space-y-2">
            <LookupField label="เธชเธฒเธเธฒเธเธฅเธฒเธขเธ—เธฒเธ (Destination Branch)" value={activeBranches.find((b) => b.id === filters.to_branch_id)?.branch_name ?? ''} placeholder="-- เธ—เธธเธเธชเธฒเธเธฒ --" onClick={() => setToBranchModalOpen(true)} />
          </div>
          <div className="space-y-2">
            <label className="text-[13px] font-bold text-gray-600 ml-1 uppercase tracking-wide">เธชเธ–เธฒเธเธฐเธฃเธ– (Vehicle Condition)</label>
            <select value={filters.vehicle_status} onChange={(e) => setFilters((p) => ({ ...p, vehicle_status: e.target.value as 'new' | 'used' | 'all' }))}
              className={`${inputClass} bg-white cursor-pointer font-bold text-gray-700`}>
              <option value="all">เธ—เธฑเนเธเธซเธกเธ” (All Vehicles)</option>
              <option value="new">เธฃเธ–เนเธซเธกเน (New)</option>
              <option value="used">เธฃเธ–เน€เธเนเธฒ (Used)</option>
            </select>
          </div>
          <div className="space-y-2">
            <label className="text-[13px] font-bold text-gray-600 ml-1 uppercase tracking-wide">เน€เธฃเธดเนเธกเธ•เนเธเธงเธฑเธเธ—เธตเน (From Date)</label>
            <input type="date" value={filters.date_from} onChange={(e) => setFilters((p) => ({ ...p, date_from: e.target.value }))}
              className={`${inputClass} font-bold text-gray-700`} />
          </div>
          <div className="space-y-2">
            <label className="text-[13px] font-bold text-gray-600 ml-1 uppercase tracking-wide">เธชเธดเนเธเธชเธธเธ”เธงเธฑเธเธ—เธตเน (To Date)</label>
            <input type="date" value={filters.date_to} onChange={(e) => setFilters((p) => ({ ...p, date_to: e.target.value }))}
              className={`${inputClass} font-bold text-gray-700`} />
          </div>
          <div className="flex items-end justify-end">
            <button onClick={() => window.print()}
              className="w-full lg:w-auto bg-orange-500 text-white px-10 py-3.5 rounded-2xl text-sm font-bold shadow-xl shadow-orange-500/20 hover:bg-orange-600 transition-all flex items-center justify-center gap-3 active:scale-95 border border-orange-400">
              <FaPrint size={18} /> เธเธดเธกเธเนเธฃเธฒเธขเธเธฒเธ / เธเธฑเธเธ—เธถเธ (Print Report)
            </button>
          </div>
        </div>
      </section>

      {/* Report Table - Premium V4 Style */}
      <section className="bg-white rounded-[2.5rem] shadow-xl shadow-gray-200/30 border border-gray-100 overflow-hidden mb-12">
        <div className="bg-gray-950 px-10 py-6 flex flex-col md:flex-row md:items-center justify-between gap-6 border-b-2 border-orange-500">
          <div className="flex items-center gap-4 text-white">
             <div className="p-2.5 bg-gray-900 border border-gray-800 rounded-xl text-orange-500 shadow-inner">
                <TbArrowsTransferDown size={24} />
             </div>
             <div>
                <h3 className="font-bold text-xl tracking-tight leading-none">เธฃเธฒเธขเธเธฒเธเธชเธฃเธธเธเธเธฒเธฃเนเธญเธเธขเนเธฒเธขเธฃเธ– (เนเธขเธเธ•เธฒเธกเธเธฑเธเธเธต)</h3>
                <p className="text-[10px] font-bold text-gray-400 mt-1.5 uppercase tracking-[0.2em] opacity-80">Inter-Branch Transfer Financial Audit Summary</p>
             </div>
          </div>
          <span className="px-5 py-2.5 bg-orange-500/10 rounded-full border border-orange-500/20 text-[10px] text-orange-500 font-bold uppercase tracking-[0.2em] shadow-inner">{reportRows.length} RECORDS FOUND</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm border-collapse min-w-[1400px]">
            <thead>
              <tr className="bg-gray-50 text-[10px] font-bold text-gray-400 uppercase tracking-[0.2em] border-b border-gray-100">
                <th className="px-10 py-5">เน€เธฅเธเธ—เธตเนเนเธเนเธญเธ</th>
                <th className="px-3 py-5 text-center">เธงเธฑเธเธ—เธตเนเนเธญเธ</th>
                <th className="px-3 py-5 text-center">เธเธฒเธเธชเธฒเธเธฒ</th>
                <th className="px-3 py-5 text-center">เนเธเธชเธฒเธเธฒ</th>
                <th className="px-3 py-5">เธขเธตเนเธซเนเธญ / เธฃเธธเนเธ</th>
                <th className="px-3 py-5">เน€เธฅเธเธ•เธฑเธงเธ–เธฑเธเธฃเธ– (VIN)</th>
                <th className="px-3 py-5 text-right">เธฃเธฒเธเธฒเธ—เธธเธ (Cost)</th>
                <th className="px-3 py-5 text-right">VAT (7%)</th>
                <th className="px-10 py-5 text-right">เธขเธญเธ”เธฃเธงเธก (Total)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50 bg-white">
              {reportRows.length === 0 ? (
                <tr>
                  <td colSpan={9} className="px-10 py-32 text-center">
                     <div className="flex flex-col items-center gap-4 text-gray-200">
                        <TbFileDescription size={64} />
                        <p className="text-lg font-bold italic text-gray-300 uppercase tracking-widest leading-none">เนเธกเนเธเธเธเนเธญเธกเธนเธฅเธเธฒเธฃเนเธญเธเธขเนเธฒเธขเธ—เธฒเธเธเธฑเธเธเธต</p>
                        <p className="text-xs font-bold text-gray-300 uppercase tracking-widest opacity-50">Please adjust your financial filters</p>
                     </div>
                  </td>
                </tr>
              ) : (
                reportRows.map((r) => (
                  <tr key={`${r.item.id}-${r.id}`} className="hover:bg-orange-50/20 transition-all border-b border-gray-50 last:border-0 group">
                    <td className="px-10 py-5 font-bold text-orange-600 tracking-tight text-[15px]">{r.idx === 0 ? r.item.transfer_code || r.item.transfer_no : ''}</td>
                    <td className="px-3 py-5 font-bold text-gray-400 text-xs text-center tabular-nums">{r.idx === 0 ? formatDate(r.item.transfer_date) : ''}</td>
                    <td className="px-3 py-5 text-center">
                       {r.idx === 0 && (
                          <div className="flex flex-col items-center">
                             <span className="text-[13px] font-bold text-gray-700">{r.item.from_branch_name}</span>
                             <span className="text-[9px] font-bold text-gray-400 uppercase tracking-widest leading-none mt-0.5">Origin</span>
                          </div>
                       )}
                    </td>
                    <td className="px-3 py-5 text-center">
                       {r.idx === 0 && (
                          <div className="flex flex-col items-center">
                             <span className="text-[13px] font-bold text-gray-700">{r.item.to_branch_name}</span>
                             <span className="text-[9px] font-bold text-gray-400 uppercase tracking-widest leading-none mt-0.5">Destination</span>
                          </div>
                       )}
                    </td>
                    <td className="px-3 py-5">
                       <div className="flex flex-col leading-tight">
                          <span className="font-bold text-gray-900 uppercase tracking-tight">{r.brand}</span>
                          <span className="text-[11px] font-bold text-gray-500">{r.model || r.model_name}</span>
                       </div>
                    </td>
                    <td className="px-3 py-5 font-bold text-gray-800 text-[14px] tracking-tight group-hover:text-orange-600 transition-colors uppercase">{r.chassis_no}</td>
                    <td className="px-3 py-5 text-right font-bold text-gray-600 tabular-nums">{fmt(r.cost_price)}</td>
                    <td className="px-3 py-5 text-right font-bold text-gray-400 tabular-nums text-xs">{fmt(r.vat)}</td>
                    <td className="px-10 py-5 text-right font-bold text-indigo-600 tabular-nums text-[15px] bg-indigo-50/20 group-hover:bg-indigo-50/50 transition-colors">{fmt(r.sell_price)}</td>
                  </tr>
                ))
              )}
            </tbody>
            {reportRows.length > 0 && (
              <tfoot className="bg-gray-50 font-bold text-sm border-t-2 border-gray-100">
                <tr>
                  <td colSpan={6} className="px-10 py-8 text-right text-gray-400 uppercase tracking-[0.2em] text-[10px] font-bold border-r border-gray-100">Financial Summary Total ({reportRows.length} Units)</td>
                  <td className="px-3 py-8 text-right">
                     <div className="flex flex-col items-end gap-1">
                        <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest leading-none">Net Cost</span>
                        <span className="text-xl font-black text-gray-700 tracking-tight">{fmt(totalCost)}</span>
                     </div>
                  </td>
                  <td className="px-3 py-8 text-right">
                     <div className="flex flex-col items-end gap-1 border-l border-gray-200/50 pl-4">
                        <span className="text-[10px] font-bold text-indigo-400 uppercase tracking-widest leading-none">VAT Total</span>
                        <span className="text-xl font-bold text-indigo-600 tracking-tight">{fmt(totalVat)}</span>
                     </div>
                  </td>
                  <td className="px-10 py-8 text-right">
                     <div className="flex flex-col items-end gap-1 border-l border-gray-200/50 pl-4">
                        <span className="text-[10px] font-bold text-orange-500 uppercase tracking-widest leading-none">Grand Total</span>
                        <div className="flex items-baseline gap-2">
                           <span className="text-sm font-bold text-gray-400">THB</span>
                           <span className="text-3xl font-black text-gray-950 tracking-tighter">{fmt(totalSell)}</span>
                        </div>
                     </div>
                  </td>
                </tr>
              </tfoot>
            )}
          </table>
        </div>
      </section>
      {/* Lookup Modals */}
      <LookupModal open={fromBranchModalOpen} title="เน€เธฅเธทเธญเธเธชเธฒเธเธฒเธ•เนเธเธ—เธฒเธ"
        columns={[{ key: 'branch_code', label: 'เธฃเธซเธฑเธชเธชเธฒเธเธฒ' }, { key: 'branch_name', label: 'เธเธทเนเธญเธชเธฒเธเธฒ' }, { key: 'address', label: 'เธ—เธตเนเธญเธขเธนเน' }]}
        data={activeBranches as any[]} onClose={() => setFromBranchModalOpen(false)}
        onSelect={(b) => { setFilters((p) => ({ ...p, from_branch_id: Number(b.id) })); setFromBranchModalOpen(false); }} />
      <LookupModal open={toBranchModalOpen} title="เน€เธฅเธทเธญเธเธชเธฒเธเธฒเธเธฅเธฒเธขเธ—เธฒเธ"
        columns={[{ key: 'branch_code', label: 'เธฃเธซเธฑเธชเธชเธฒเธเธฒ' }, { key: 'branch_name', label: 'เธเธทเนเธญเธชเธฒเธเธฒ' }, { key: 'address', label: 'เธ—เธตเนเธญเธขเธนเน' }]}
        data={activeBranches as any[]} onClose={() => setToBranchModalOpen(false)}
        onSelect={(b) => { setFilters((p) => ({ ...p, to_branch_id: Number(b.id) })); setToBranchModalOpen(false); }} />
      <ScrollToTop />
      <ActionSpeedDial 
        onAction={(action) => {
          Alert.info(`เธเธณเธฅเธฑเธเธ”เธณเน€เธเธดเธเธเธฒเธฃ: ${action}`, 'เธฃเธฐเธเธเธเธณเธฅเธฑเธเน€เธ•เธฃเธตเธขเธกเธเนเธญเธกเธนเธฅเนเธฅเธฐเธ”เธฒเธงเธเนเนเธซเธฅเธ”เนเธเธฅเน');
        }} 
      />
    </div>
  );
};

export default TransferReportAccountPage;
