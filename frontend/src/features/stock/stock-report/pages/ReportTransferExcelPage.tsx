import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { exportRawToExcel } from '../../utils/excelUtils';
import { FaArrowLeft } from 'react-icons/fa6';
import { TbFilter, TbUser, TbCopy, TbTableExport } from 'react-icons/tb';
import { useStockTransfer } from '../../stock-transfer/hooks/useStockTransfer';
import { useStockBranch } from '../../stock-branch/hooks/useStockBranch';
import { useStockWarehouse } from '../../stock-warehouse/hooks/useStockWarehouse';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { LookupModal, PageHeader, ScrollToTop } from '../../components';

const ReportTransferExcelPage = () => {
  const navigate = useNavigate();
  const scrollRef = useRef<HTMLDivElement>(null);
  const { items } = useStockTransfer();
  const { items: branches } = useStockBranch();
  const { items: warehouses } = useStockWarehouse();
  const auth = useAuth();
  const userName = (auth?.account as any)?.display_name || 'แอดมินระบบ (Administrator)';

  const [filters, setFilters] = useState({
    transfer_no: '', transfer_no_name: '',
    from_branch: '', from_branch_name: '',
    to_branch: '', to_branch_name: '',
    from_warehouse: '', from_warehouse_name: '',
    to_warehouse: '', to_warehouse_name: '',
    date_from: '',
    date_to: '',
    receiver: '', receiver_name: '',
    approver: '', approver_name: '',
  });

  const [modals, setModals] = useState({
    transfer_no: false,
    from_branch: false, to_branch: false,
    from_warehouse: false, to_warehouse: false,
    receiver: false, approver: false,
  });
  const setModal = (key: keyof typeof modals, val: boolean) => setModals((p) => ({ ...p, [key]: val }));

  const filteredTransfers = items.filter((item) => {
    if (filters.date_from && item.transfer_date < filters.date_from) return false;
    if (filters.date_to && item.transfer_date > filters.date_to) return false;
    if (filters.transfer_no_name && !item.transfer_no.includes(filters.transfer_no_name)) return false;
    if (filters.from_branch_name && !item.from_branch_name.includes(filters.from_branch_name)) return false;
    if (filters.to_branch_name && !item.to_branch_name.includes(filters.to_branch_name)) return false;
    if (filters.from_warehouse_name && !item.from_warehouse_name.includes(filters.from_warehouse_name)) return false;
    if (filters.to_warehouse_name && !item.to_warehouse_name.includes(filters.to_warehouse_name)) return false;
    return true;
  });

  const inputCls = 'w-full px-4 py-3 rounded-xl border border-gray-200 text-[14px] font-bold text-gray-950 focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10 outline-none bg-white transition-all shadow-sm group-hover/field:border-orange-300';
  const labelCls = 'text-[12px] font-bold text-gray-400 uppercase tracking-wider leading-tight mb-1 ml-1';

  const LookupInput = ({ label, value, onClick }: { label: string; value: string; onClick: () => void }) => (
    <div className="flex flex-col group/field">
      <label className={labelCls}>{label}</label>
      <div className="relative">
        <input readOnly value={value} placeholder="-- ทั้งหมด --" onClick={onClick} className={`${inputCls} cursor-pointer pr-12`} />
        <div className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 bg-gray-50 text-gray-400 group-hover/field:text-orange-500 group-hover/field:bg-orange-50 rounded-lg transition-all border border-transparent group-hover/field:border-orange-100">
            <TbCopy size={16} />
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex flex-col h-full bg-white overflow-hidden">
      {/* Top Bar */}
      <div className="sticky top-0 z-50 backdrop-blur-md bg-white/95 px-8 py-4 border-b border-gray-100 flex items-center justify-between gap-4 shrink-0 relative shadow-sm">
        <div className="flex-1 flex items-center gap-3">
          <button onClick={() => navigate('/stock/report')} className="p-2.5 bg-gray-50 hover:bg-gray-200 text-gray-500 rounded-xl transition-all  border border-gray-100 shadow-inner"><FaArrowLeft size={16} /></button>
          <PageHeader icon={TbTableExport} title="รายงานโอนย้ายรถ (Excel)" breadcrumbs={[{ label: 'Stock' }, { label: 'Report' }, { label: 'Transfer Excel', active: true }]} />
        </div>

        <div className="hidden xl:flex items-center gap-6 shrink-0 mx-4 px-8 py-2 bg-gray-900 rounded-2xl border border-gray-800 shadow-lg">
          <div className="flex items-center gap-3 group/meta">
            <div className="p-1.5 bg-gray-800 rounded-lg border border-gray-700 text-orange-500 group-hover/meta:bg-orange-500 group-hover/meta:text-white transition-all">
              <TbUser size={18} />
            </div>
            <div className="flex flex-col">
              <span className="text-[10px] font-bold text-gray-500 uppercase tracking-widest leading-none mb-0.5">ผู้ออกรายงาน</span>
              <span className="text-[12px] font-bold text-white uppercase tracking-tight">{userName}</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button onClick={() => exportRawToExcel(filteredTransfers, 'TransferExcelReport.xlsx')} className="flex items-center gap-3 px-8 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-[13px] font-bold border border-emerald-500 transition-all  shadow-xl shadow-emerald-200/50">
            <TbTableExport size={18} /> ส่งออกข้อมูล Excel
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex gap-0 overflow-hidden">
        {/* Left: Form */}
        <div ref={scrollRef} className="flex-1 overflow-y-auto p-8 border-r border-gray-100 flex flex-col">
          
          <div className="bg-white rounded-[2.5rem] border border-gray-100 p-10 shadow-sm transition-all hover:shadow-xl hover:shadow-gray-200/30">
            <div className="flex items-center gap-4 mb-8">
                <div className="p-3 bg-gray-950 rounded-2xl text-orange-500 shadow-lg border border-gray-800"><TbFilter size={24} /></div>
                <div>
                    <h3 className="text-[16px] font-bold tracking-tight text-gray-950 uppercase">เงื่อนไขการส่งออกรายงาน <span className="text-gray-400 font-medium ml-2 opacity-60">Export Filters</span></h3>
                    <p className="text-[10px] font-bold text-orange-500 mt-0.5 uppercase tracking-[0.2em] leading-none">Pre-process and filter transfer data for excel output</p>
                </div>
            </div>

            <div className="grid grid-cols-2 gap-x-8 gap-y-6">
                <LookupInput label="จากเลขที่ใบโอนย้าย" value={filters.transfer_no_name} onClick={() => setModal('transfer_no', true)} />
                <div />

                <LookupInput label="สาขาที่โอนย้าย" value={filters.from_branch_name} onClick={() => setModal('from_branch', true)} />
                <LookupInput label="สาขาที่รับโอนย้าย" value={filters.to_branch_name} onClick={() => setModal('to_branch', true)} />

                <LookupInput label="คลังที่โอนออก" value={filters.from_warehouse_name} onClick={() => setModal('from_warehouse', true)} />
                <LookupInput label="คลังที่รับโอน" value={filters.to_warehouse_name} onClick={() => setModal('to_warehouse', true)} />

                <div className="flex flex-col"><label className={labelCls}>จากวันที่โอน</label><input type="date" value={filters.date_from} onChange={(e) => setFilters(p => ({ ...p, date_from: e.target.value }))} className={inputCls} /></div>
                <div className="flex flex-col"><label className={labelCls}>ถึงวันที่โอน</label><input type="date" value={filters.date_to} onChange={(e) => setFilters(p => ({ ...p, date_to: e.target.value }))} className={inputCls} /></div>

                <LookupInput label="ผู้รับสินค้า" value={filters.receiver_name} onClick={() => setModal('receiver', true)} />
                <LookupInput label="ผู้อนุมัติ" value={filters.approver_name} onClick={() => setModal('approver', true)} />
            </div>
          </div>

          {/* Alert Panel */}
          <div className="mt-8 p-6 bg-amber-50 rounded-2xl border border-amber-100 flex items-start gap-4">
            <div className="p-2 bg-amber-500 text-white rounded-lg"><TbFilter size={20} /></div>
            <div>
              <h4 className="text-[14px] font-bold text-amber-900">คำแนะนำการออกรายงาน</h4>
              <p className="text-[13px] font-medium text-amber-700/80 mt-0.5 leading-relaxed">ระบุเงื่อนไขที่ต้องการเพื่อคัดกรองข้อมูลก่อนส่งออกไฟล์ Excel ระบบจะทำการประมวลผลข้อมูลตามค่าที่เลือกไว้ในขณะนั้น</p>
            </div>
          </div>
        </div>

        {/* Right: Filter Panel */}
        <div className="w-[280px] shrink-0 overflow-y-auto p-6 space-y-6 bg-white border-l border-gray-100">
          <div className="flex items-center gap-2"><TbFilter size={18} className="text-gray-400" /><h3 className="text-[14px] font-bold text-gray-700">ตัวกรองข้อมูล</h3></div>
          
          <div className="bg-emerald-50/60 rounded-2xl border border-emerald-100 p-4 space-y-1">
            <div className="flex items-center gap-2 text-emerald-600"><TbUser size={16} /><span className="text-[11px] font-bold uppercase tracking-widest">เจ้าหน้าที่ผู้ออกรายงาน</span></div>
            <p className="text-[13px] font-bold text-emerald-800">{userName}</p>
          </div>
          
          <div className="space-y-3">
            <label className="text-[10px] font-bold text-gray-400 uppercase tracking-[0.2em] ml-1">คาดการณ์ผลลัพธ์</label>
            <div className="bg-gray-950 rounded-2xl border border-gray-800 p-5 space-y-4 shadow-xl">
              <div className="flex justify-between items-center">
                <span className="text-[11px] font-bold text-gray-500 uppercase tracking-widest">Transfer Orders</span>
                <div className="flex items-baseline gap-1">
                    <span className="text-[24px] font-bold text-white tracking-tighter">{filteredTransfers.length}</span>
                    <span className="text-[10px] font-bold text-orange-500 uppercase">Docs</span>
                </div>
              </div>
              <div className="w-full h-px bg-gray-800" />
              <p className="text-[10px] font-medium text-gray-400 italic text-center">ตัวเลขจริงอาจเปลี่ยนแปลงตามระบบ</p>
            </div>
          </div>
        </div>
      </div>

      {/* Lookup Modals */}
      <LookupModal open={modals.transfer_no} title="เลือกใบโอนย้าย" columns={[{ key: 'transfer_code', label: 'รหัส' }, { key: 'transfer_date', label: 'วันที่โอน' }]} data={items} onClose={() => setModal('transfer_no', false)} onSelect={(s) => { setFilters(p => ({ ...p, transfer_no: String(s.transfer_id), transfer_no_name: String(s.transfer_code) })); setModal('transfer_no', false); }} />
      <LookupModal open={modals.from_branch} title="เลือกสาขาต้นทาง" columns={[{ key: 'branch_code', label: 'รหัส' }, { key: 'branch_name', label: 'ชื่อสาขา' }]} data={branches} onClose={() => setModal('from_branch', false)} onSelect={(b) => { setFilters(p => ({ ...p, from_branch: String(b.branch_id), from_branch_name: String(b.branch_name) })); setModal('from_branch', false); }} />
      <LookupModal open={modals.to_branch} title="เลือกสาขาปลายทาง" columns={[{ key: 'branch_code', label: 'รหัส' }, { key: 'branch_name', label: 'ชื่อสาขา' }]} data={branches} onClose={() => setModal('to_branch', false)} onSelect={(b) => { setFilters(p => ({ ...p, to_branch: String(b.branch_id), to_branch_name: String(b.branch_name) })); setModal('to_branch', false); }} />
      <LookupModal open={modals.from_warehouse} title="เลือกคลังต้นทาง" columns={[{ key: 'warehouse_code', label: 'รหัส' }, { key: 'warehouse_name', label: 'ชื่อคลัง' }]} data={warehouses} onClose={() => setModal('from_warehouse', false)} onSelect={(w) => { setFilters(p => ({ ...p, from_warehouse: String(w.warehouse_id), from_warehouse_name: String(w.warehouse_name) })); setModal('from_warehouse', false); }} />
      <LookupModal open={modals.to_warehouse} title="เลือกคลังปลายทาง" columns={[{ key: 'warehouse_code', label: 'รหัส' }, { key: 'warehouse_name', label: 'ชื่อคลัง' }]} data={warehouses} onClose={() => setModal('to_warehouse', false)} onSelect={(w) => { setFilters(p => ({ ...p, to_warehouse: String(w.warehouse_id), to_warehouse_name: String(w.warehouse_name) })); setModal('to_warehouse', false); }} />
      <LookupModal open={modals.receiver} title="เลือกผู้รับสินค้า" columns={[{ key: 'code', label: 'รหัส' }, { key: 'name', label: 'ชื่อพนักงาน' }]} data={[]} onClose={() => setModal('receiver', false)} onSelect={(u) => { setFilters(p => ({ ...p, receiver: String(u.code), receiver_name: String(u.name) })); setModal('receiver', false); }} />
      <LookupModal open={modals.approver} title="เลือกผู้อนุมัติ" columns={[{ key: 'code', label: 'รหัส' }, { key: 'name', label: 'ชื่อพนักงาน' }]} data={[]} onClose={() => setModal('approver', false)} onSelect={(u) => { setFilters(p => ({ ...p, approver: String(u.code), approver_name: String(u.name) })); setModal('approver', false); }} />
      <ScrollToTop containerRef={scrollRef} />
    </div>
  );
};

export default ReportTransferExcelPage;
