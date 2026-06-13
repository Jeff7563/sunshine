import { LookupModal, LookupField, PageHeader, ScrollToTop, DatePicker } from '@/components';
import { useState } from 'react';
import { FaPrint } from 'react-icons/fa6';
import { TbArrowsTransferDown, TbFileDescription } from 'react-icons/tb';
import { useStockTransfer } from '../hooks/useStockTransfer';
import { useSetupBranch } from '@/features/parameters/setup-organization/branch/hooks/useSetupBranch';
import type { BranchItem } from '@/features/stock/types';

import { Alert } from '@/utils/sweetalert';
import { formatDate } from '@/utils/format';
import { BodyText, SectionTitle } from '@/components/data-display/Typography';

const TransferReportCheckPage = () => {
  const { items } = useStockTransfer();
  const { items: branches } = useSetupBranch();

  const [filters, setFilters] = useState({
    from_branch_id: 0, to_branch_id: 0,
    date_from: '', date_to: '',
    data_type: 'vehicle' as 'vehicle' | 'equipment',
  });
  const [fromBranchModalOpen, setFromBranchModalOpen] = useState(false);
  const [toBranchModalOpen, setToBranchModalOpen] = useState(false);

  const activeBranches = (branches || []).filter((b: BranchItem) => b.is_active);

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

      {/* Filter Section - Premium V4 Style */}
      <section className="bg-white rounded-[2.5rem] shadow-xl shadow-gray-200/30 border border-gray-100 p-10 relative overflow-hidden group/filter">
        <div className="absolute top-0 right-0 w-64 h-64 bg-primary-50/50 rounded-full blur-[100px] opacity-40 -translate-y-1/2 translate-x-1/2 pointer-events-none" />

        <div className="flex items-center gap-4 mb-10 border-b border-gray-50 pb-8 relative z-10">
          <div className="p-3.5 bg-primary-50 text-primary-500 rounded-2xl border border-primary-100 shadow-sm transition-transform group-hover/filter:rotate-3">
             <TbFileDescription size={26} />
          </div>
          <div>
            <SectionTitle as="h3" className="text-xl font-bold text-gray-900 tracking-tight leading-none">เงื่อนไขการออกรายงาน (Filter)</SectionTitle>
            <BodyText as="p" className="text-[11px] font-medium text-gray-400 mt-1.5 uppercase tracking-[0.2em] opacity-80">Report Generation Criteria & Parameters</BodyText>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 relative z-10">
          <div className="space-y-2">
            <LookupField label="สาขาต้นทาง (Source Branch)" value={activeBranches.find((b: BranchItem) => b.id === filters.from_branch_id)?.branch_name ?? ''} placeholder="-- ทุกสาขา --" onClick={() => setFromBranchModalOpen(true)} />
          </div>
          <div className="space-y-2">
            <LookupField label="สาขาปลายทาง (Destination Branch)" value={activeBranches.find((b: BranchItem) => b.id === filters.to_branch_id)?.branch_name ?? ''} placeholder="-- ทุกสาขา --" onClick={() => setToBranchModalOpen(true)} />
          </div>
          <div className="space-y-2">
            <BodyText as="label" className="text-[13px] font-medium text-gray-600 ml-1 uppercase tracking-wide">ประเภทข้อมูล (Data Type)</BodyText>
            <select value={filters.data_type} onChange={(e) => setFilters((p) => ({ ...p, data_type: e.target.value as 'vehicle' | 'equipment' }))}
              className={`${inputClass} bg-white cursor-pointer font-normal text-gray-700`}>
              <option value="vehicle">รถจักรยานยนต์ / Motorcycles</option>
              <option value="equipment">อุปกรณ์/ของแถม / Accessories</option>
            </select>
          </div>
          <div className="space-y-2">
            <BodyText as="label" className="text-[13px] font-medium text-gray-600 ml-1 uppercase tracking-wide">เริ่มต้นวันที่ (From Date)</BodyText>
            <DatePicker value={filters.date_from} onChange={(val: string) => setFilters((p) => ({ ...p, date_from: val }))} />
          </div>
          <div className="space-y-2">
            <BodyText as="label" className="text-[13px] font-medium text-gray-600 ml-1 uppercase tracking-wide">สิ้นสุดวันที่ (To Date)</BodyText>
            <DatePicker value={filters.date_to} onChange={(val: string) => setFilters((p) => ({ ...p, date_to: val }))} />
          </div>
          <div className="flex items-end justify-end">
            <button onClick={() => globalThis.print()}
              className="w-full lg:w-auto bg-primary-500 text-white px-10 py-3.5 rounded-2xl text-sm font-bold shadow-xl shadow-primary-500/20 hover:bg-primary-600 transition-all flex items-center justify-center gap-3 active:scale-95 border border-primary-400">
              <FaPrint size={18} /> พิมพ์รายงาน / บันทึก (Print Report)
            </button>
          </div>
        </div>
      </section>

      {/* Report Table - Premium V4 Style */}
      <section className="bg-white rounded-[2.5rem] shadow-xl shadow-gray-200/30 border border-gray-100 overflow-hidden mb-12">
        <div className="bg-gray-950 px-10 py-6 flex flex-col md:flex-row md:items-center justify-between gap-6 border-b-2 border-primary-500">
          <div className="flex items-center gap-4 text-white">
             <div className="p-2.5 bg-gray-900 border border-gray-800 rounded-xl text-primary-500 shadow-inner">
                <TbArrowsTransferDown size={24} />
             </div>
             <div>
                <SectionTitle as="h3" className="font-bold text-xl tracking-tight leading-none">รายละเอียดการโอนย้ายสินค้าระหว่างสาขา</SectionTitle>
                <BodyText as="p" className="text-[10px] font-medium text-gray-400 mt-1.5 uppercase tracking-[0.2em] opacity-80">Inter-Branch Transfer Detailed Audit Report</BodyText>
             </div>
          </div>
          <BodyText as="span" className="px-5 py-2.5 bg-primary-500/10 rounded-full border border-primary-500/20 text-[10px] text-primary-500 font-medium uppercase tracking-[0.2em] shadow-inner">รวมทั้งสิ้น {totalVehicles} คัน จาก {filteredItems.length} รายการ</BodyText>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm border-collapse min-w-[1200px]">
            <thead>
              <tr className="bg-gray-50 text-[10px] font-bold text-gray-400 uppercase tracking-[0.2em] border-b border-gray-100">
                <th className="px-10 py-5">เลขที่ใบโอน</th>
                <th className="px-4 py-5 text-center">วันที่โอน</th>
                <th className="px-4 py-5 text-center">จากสาขา</th>
                <th className="px-4 py-5 text-center">ไปสาขา</th>
                <th className="px-4 py-5">ยี่ห้อ / รุ่น</th>
                <th className="px-4 py-5">สีรถ</th>
                <th className="px-4 py-5">เลขตัวถัง (VIN)</th>
                <th className="px-4 py-5">เลขเครื่องยนต์</th>
                <th className="px-10 py-5 text-center">สถานะ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filteredItems.length === 0 ? (
                <tr>
                  <td colSpan={10} className="px-10 py-32 text-center">
                     <div className="flex flex-col items-center gap-4 text-gray-200">
                        <TbFileDescription size={64} />
                        <BodyText as="p" className="text-lg font-medium italic text-gray-300 uppercase tracking-widest leading-none">ไม่พบข้อมูลการโอนย้ายที่ระบุ</BodyText>
                        <BodyText as="p" className="text-xs font-medium text-gray-300 uppercase tracking-widest opacity-50">Please adjust your search criteria</BodyText>
                     </div>
                  </td>
                </tr>
              ) : (
                filteredItems.flatMap((item) =>
                  item.vehicles.map((v, idx) => (
                    <tr key={`${item.id}-${v.id}`} className="hover:bg-primary-50/20 transition-all border-b border-gray-50 last:border-0 group">
                      <td className="px-10 py-5 font-bold text-primary-600 tracking-tight text-[15px]">{idx === 0 ? item.transfer_no : ''}</td>
                      <td className="px-4 py-5 font-bold text-gray-400 text-xs text-center tabular-nums">{idx === 0 ? formatDate(item.transfer_date) : ''}</td>
                      <td className="px-4 py-5 text-center">
                         {idx === 0 && (
                            <div className="flex flex-col items-center">
                               <BodyText as="span" className="text-[13px] font-medium text-gray-700">{item.from_branch_name}</BodyText>
                               <BodyText as="span" className="text-[9px] font-medium text-gray-400 uppercase tracking-widest leading-none mt-0.5">Origin</BodyText>
                            </div>
                         )}
                      </td>
                      <td className="px-4 py-5 text-center">
                         {idx === 0 && (
                            <div className="flex flex-col items-center">
                               <BodyText as="span" className="text-[13px] font-medium text-gray-700">{item.to_branch_name}</BodyText>
                               <BodyText as="span" className="text-[9px] font-medium text-gray-400 uppercase tracking-widest leading-none mt-0.5">Destination</BodyText>
                            </div>
                         )}
                      </td>
                      <td className="px-4 py-5">
                         <div className="flex flex-col leading-tight">
                            <BodyText as="span" className="font-medium text-gray-900 uppercase tracking-tight">{v.brand}</BodyText>
                            <BodyText as="span" className="text-[11px] font-medium text-gray-500">{v.model || v.model_name}</BodyText>
                         </div>
                      </td>
                      <td className="px-4 py-5 font-bold text-gray-600 text-xs">{v.color}</td>
                      <td className="px-4 py-5 font-bold text-gray-800 text-[14px] tracking-tight group-hover:text-primary-600 transition-colors uppercase">{v.chassis_no}</td>
                      <td className="px-4 py-5 text-gray-400 font-bold text-[11px] tabular-nums uppercase">{v.engine_no}</td>
                      <td className="px-10 py-5 text-center">
                        {idx === 0 && (
                          item.status === 'completed'
                            ? <BodyText as="span" className="px-3 py-1 bg-primary-50 text-primary-600 rounded-full text-[10px] font-medium border border-primary-100 uppercase tracking-widest shadow-sm">✓ สำเร็จ</BodyText>
                            : <BodyText as="span" className="px-3 py-1 bg-primary-50 text-primary-600 rounded-full text-[10px] font-medium border border-primary-100 uppercase tracking-widest shadow-sm">◷ ค้างส่ง</BodyText>
                        )}
                      </td>
                    </tr>
                  ))
                )
              )}
            </tbody>
            {filteredItems.length > 0 && (
              <tfoot className="bg-gray-50 font-bold text-sm border-t-2 border-gray-100">
                <tr>
                  <td colSpan={4} className="px-10 py-6 text-right text-gray-400 uppercase tracking-[0.2em] text-[10px] font-bold border-r border-gray-100">Summary Totals</td>
                  <td colSpan={6} className="px-10 py-6">
                     <div className="flex items-center gap-10">
                        <div className="flex items-baseline gap-2">
                           <BodyText as="span" className="text-xl font-medium text-gray-900">{filteredItems.length}</BodyText>
                           <BodyText as="span" className="text-[10px] font-medium text-gray-400 uppercase tracking-widest">รายการโอนย้าย (Docs)</BodyText>
                        </div>
                        <div className="w-px h-6 bg-gray-200" />
                        <div className="flex items-baseline gap-2">
                           <BodyText as="span" className="text-xl font-medium text-primary-600">{totalVehicles}</BodyText>
                           <BodyText as="span" className="text-[10px] font-medium text-gray-400 uppercase tracking-widest">คัน (Units)</BodyText>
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
      <LookupModal open={fromBranchModalOpen} title="เลือกสาขาต้นทาง"
        columns={[{ key: 'branch_code', label: 'รหัสสาขา' }, { key: 'branch_name', label: 'ชื่อสาขา' }, { key: 'address', label: 'ที่อยู่' }]}
        data={activeBranches as any[]} onClose={() => setFromBranchModalOpen(false)}
        onSelect={(b) => { setFilters((p) => ({ ...p, from_branch_id: Number(b.id) })); setFromBranchModalOpen(false); }} />
      <LookupModal open={toBranchModalOpen} title="เลือกสาขาปลายทาง"
        columns={[{ key: 'branch_code', label: 'รหัสสาขา' }, { key: 'branch_name', label: 'ชื่อสาขา' }, { key: 'address', label: 'ที่อยู่' }]}
        data={activeBranches as any[]} onClose={() => setToBranchModalOpen(false)}
        onSelect={(b) => { setFilters((p) => ({ ...p, to_branch_id: Number(b.id) })); setToBranchModalOpen(false); }} />
      <ScrollToTop />
    </div>
  );
};

export default TransferReportCheckPage;
