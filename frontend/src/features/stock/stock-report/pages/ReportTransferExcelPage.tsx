import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { exportRawToExcel } from '../../utils/excelUtils';
import { FaArrowLeft } from 'react-icons/fa6';
import { TbFilter, TbUser, TbCopy, TbTableExport } from 'react-icons/tb';
import { useStockTransfer } from '../../stock-transfer/hooks/useStockTransfer';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { LookupModal, ScrollToTop } from '../../components';
import { useRef } from 'react';

const ReportTransferExcelPage = () => {
  const navigate = useNavigate();
  const scrollRef = useRef<HTMLDivElement>(null);
  const { items } = useStockTransfer();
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

  const inputCls = 'w-full px-4 py-3 rounded-xl border border-slate-200 text-[14px] font-semibold text-slate-900 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 outline-none bg-white transition-all';
  const labelCls = 'text-[13px] font-semibold text-slate-700 leading-tight';

  const LookupInput = ({ label, value, onClick }: { label: string; value: string; onClick: () => void }) => (
    <div className="space-y-2">
      <label className={labelCls}>{label}</label>
      <div className="relative">
        <input readOnly value={value} placeholder="-- ทั้งหมด --" onClick={onClick} className={`${inputCls} cursor-pointer pr-10`} />
        <TbCopy size={18} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-300" />
      </div>
    </div>
  );

  return (
    <div className="animate-in fade-in duration-500 flex flex-col h-full bg-white overflow-hidden">
      {/* Top Bar */}
      <div className="shrink-0 px-8 py-4 border-b border-slate-100 flex items-center justify-between gap-4 bg-white">
        <div className="flex items-center gap-3">
          <button onClick={() => navigate('/stock/report')} className="p-2 rounded-xl bg-slate-50 hover:bg-slate-100 text-slate-500 border border-slate-100 transition-all active:scale-95"><FaArrowLeft size={15} /></button>
          <div className="flex items-center gap-3">
            <div className="p-2 bg-emerald-600 text-white rounded-xl"><TbTableExport size={20} /></div>
            <h1 className="text-[18px] font-bold text-slate-900 tracking-tight">รายงานโอนย้ายรถ (Excel)</h1>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex gap-0 overflow-hidden">
        {/* Left: Form */}
        <div ref={scrollRef} className="flex-1 overflow-y-auto p-8 border-r border-slate-100 flex flex-col">
          
          <div className="grid grid-cols-2 gap-5 flex-1 content-start">
            <LookupInput label="จากเลขที่ใบโอนย้าย" value={filters.transfer_no_name} onClick={() => setModal('transfer_no', true)} />
            <div />

            <LookupInput label="สาขาที่โอนย้าย" value={filters.from_branch_name} onClick={() => setModal('from_branch', true)} />
            <LookupInput label="สาขาที่รับโอนย้าย" value={filters.to_branch_name} onClick={() => setModal('to_branch', true)} />

            <LookupInput label="คลังที่โอนออก" value={filters.from_warehouse_name} onClick={() => setModal('from_warehouse', true)} />
            <LookupInput label="คลังที่รับโอน" value={filters.to_warehouse_name} onClick={() => setModal('to_warehouse', true)} />

            <div className="space-y-2"><label className={labelCls}>จากวันที่โอน</label><input type="date" value={filters.date_from} onChange={(e) => setFilters(p => ({ ...p, date_from: e.target.value }))} className={inputCls} /></div>
            <div className="space-y-2"><label className={labelCls}>ถึงวันที่โอน</label><input type="date" value={filters.date_to} onChange={(e) => setFilters(p => ({ ...p, date_to: e.target.value }))} className={inputCls} /></div>

            <LookupInput label="ผู้รับสินค้า" value={filters.receiver_name} onClick={() => setModal('receiver', true)} />
            <LookupInput label="ผู้อนุมัติ" value={filters.approver_name} onClick={() => setModal('approver', true)} />
          </div>

          {/* Options Row / Buttons */}
          <div className="flex gap-4 justify-center items-center pt-8 mt-8 border-t border-slate-50">
            <button onClick={() => exportRawToExcel(filteredTransfers, 'TransferExcelReport.xlsx')} className="flex items-center justify-center gap-2 px-10 py-3.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-[14px] font-bold border border-emerald-700 transition-all active:scale-95 shadow-sm shadow-emerald-600/20"><TbTableExport size={18} /> Export Excel</button>
            <button onClick={() => navigate('/stock/report')} className="flex items-center justify-center gap-2 px-10 py-3.5 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded-xl text-[14px] font-bold border border-rose-200 transition-all active:scale-95">Close</button>
          </div>
        </div>

        {/* Right: Filter Panel */}
        <div className="w-[280px] shrink-0 overflow-y-auto p-6 space-y-6 bg-white border-l border-slate-100">
          <div className="flex items-center gap-2"><TbFilter size={18} className="text-slate-400" /><h3 className="text-[14px] font-bold text-slate-700">ตัวกรองข้อมูล</h3></div>
          
          <div className="bg-emerald-50/60 rounded-2xl border border-emerald-100 p-4 space-y-1">
            <div className="flex items-center gap-2 text-emerald-600"><TbUser size={16} /><span className="text-[11px] font-bold uppercase tracking-widest">เจ้าหน้าที่ผู้ออกรายงาน</span></div>
            <p className="text-[13px] font-bold text-emerald-800">{userName}</p>
          </div>
          
          <div className="space-y-2">
            <label className="text-[11px] font-bold text-slate-400 uppercase tracking-widest">คาดการณ์ผลลัพธ์</label>
            <div className="bg-slate-50 rounded-2xl border border-slate-100 p-4 space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-[12px] font-bold text-slate-400">รายการโอนย้าย</span>
                <span className="text-[14px] font-bold text-emerald-600">{filteredTransfers.length} ใบโอน</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Lookup Modals */}
      <LookupModal open={modals.transfer_no} title="เลือกใบโอนย้าย" columns={[{ key: 'code', label: 'รหัส' }, { key: 'name', label: 'เลขที่ใบโอน' }]} data={[]} onClose={() => setModal('transfer_no', false)} onSelect={(s) => { setFilters(p => ({ ...p, transfer_no: String(s.code), transfer_no_name: String(s.name) })); setModal('transfer_no', false); }} />
      <LookupModal open={modals.from_branch} title="เลือกสาขาต้นทาง" columns={[{ key: 'code', label: 'รหัส' }, { key: 'name', label: 'ชื่อสาขา' }]} data={[]} onClose={() => setModal('from_branch', false)} onSelect={(b) => { setFilters(p => ({ ...p, from_branch: String(b.code), from_branch_name: String(b.name) })); setModal('from_branch', false); }} />
      <LookupModal open={modals.to_branch} title="เลือกสาขาปลายทาง" columns={[{ key: 'code', label: 'รหัส' }, { key: 'name', label: 'ชื่อสาขา' }]} data={[]} onClose={() => setModal('to_branch', false)} onSelect={(b) => { setFilters(p => ({ ...p, to_branch: String(b.code), to_branch_name: String(b.name) })); setModal('to_branch', false); }} />
      <LookupModal open={modals.from_warehouse} title="เลือกคลังต้นทาง" columns={[{ key: 'code', label: 'รหัส' }, { key: 'name', label: 'ชื่อคลัง' }]} data={[]} onClose={() => setModal('from_warehouse', false)} onSelect={(w) => { setFilters(p => ({ ...p, from_warehouse: String(w.code), from_warehouse_name: String(w.name) })); setModal('from_warehouse', false); }} />
      <LookupModal open={modals.to_warehouse} title="เลือกคลังปลายทาง" columns={[{ key: 'code', label: 'รหัส' }, { key: 'name', label: 'ชื่อคลัง' }]} data={[]} onClose={() => setModal('to_warehouse', false)} onSelect={(w) => { setFilters(p => ({ ...p, to_warehouse: String(w.code), to_warehouse_name: String(w.name) })); setModal('to_warehouse', false); }} />
      <LookupModal open={modals.receiver} title="เลือกผู้รับสินค้า" columns={[{ key: 'code', label: 'รหัส' }, { key: 'name', label: 'ชื่อพนักงาน' }]} data={[]} onClose={() => setModal('receiver', false)} onSelect={(u) => { setFilters(p => ({ ...p, receiver: String(u.code), receiver_name: String(u.name) })); setModal('receiver', false); }} />
      <LookupModal open={modals.approver} title="เลือกผู้อนุมัติ" columns={[{ key: 'code', label: 'รหัส' }, { key: 'name', label: 'ชื่อพนักงาน' }]} data={[]} onClose={() => setModal('approver', false)} onSelect={(u) => { setFilters(p => ({ ...p, approver: String(u.code), approver_name: String(u.name) })); setModal('approver', false); }} />
      <ScrollToTop containerRef={scrollRef} />
    </div>
  );
};

export default ReportTransferExcelPage;
