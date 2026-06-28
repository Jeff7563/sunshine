import { usePresence } from '@/regionAPI/presence/hook';
import { 
  LookupModal, PageHeader, ScrollToTop,
  Button, DatePicker, LookupField,
  BodyText, SectionTitle,
  FormSection,
} from '@/components';
import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { exportRawToExcel } from '@/features/stock/utils/excelUtils';
import { FaArrowLeft } from 'react-icons/fa6';
import { TbFilter, TbUser, TbTableExport, TbRefresh, TbDownload } from 'react-icons/tb';
import { useStockTransfer } from '../../../tf/stock-transfer/hooks/useStockTransfer';
import { useSetupBranch as useStockBranch } from '@/features/parameters/setup-organization/branch/hooks/useSetupBranch';
import { useSetupWarehouse as useStockWarehouse } from '@/features/parameters/setup-organization/warehouse/hooks/useSetupWarehouse';
import { useAuth } from '@/features/auth/hooks/useAuth';

import type { Account } from '@/features/auth/types';
import { StockTransferItem } from '../../../tf/stock-transfer/types';

const ReportTransferExcelPage = () => {

  const _presenceAuth = useAuth();
  const _presenceAccount = _presenceAuth?.account;
  const _presenceUserName = _presenceAccount ? `${_presenceAccount.acc_fname || ''} ${_presenceAccount.acc_lname || ''}`.trim() || _presenceAccount.acc_user || 'User' : 'User';
  const { users: activeUsers, myId: presenceMyId } = usePresence(
    _presenceUserName,
    'report-page',
    _presenceAccount?.branch_name || 'Sunshine',
    _presenceAccount?.department || 'ไม่ระบุแผนก'
  );
  const navigate = useNavigate();
  const scrollRef = useRef<HTMLDivElement>(null);
  const { items } = useStockTransfer();
  const { items: branches } = useStockBranch();
  const { items: warehouses } = useStockWarehouse();
  const auth = useAuth();
  const account = auth?.account as Account | null;
  const userName = account ? `${account.acc_fname} ${account.acc_lname}` : 'แอดมินระบบ';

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

  const filteredTransfers: StockTransferItem[] = items.filter((item: StockTransferItem) => {
    if (filters.date_from && item.transfer_date < filters.date_from) return false;
    if (filters.date_to && item.transfer_date > filters.date_to) return false;
    if (filters.transfer_no_name && !item.transfer_no.includes(filters.transfer_no_name)) return false;
    if (filters.from_branch_name && !(item.from_branch_name || '').includes(filters.from_branch_name)) return false;
    if (filters.to_branch_name && !(item.to_branch_name || '').includes(filters.to_branch_name)) return false;
    if (filters.from_warehouse_name && !(item.from_warehouse_name || '').includes(filters.from_warehouse_name)) return false;
    if (filters.to_warehouse_name && !(item.to_warehouse_name || '').includes(filters.to_warehouse_name)) return false;
    return true;
  });

  const handleResetFilters = () => {
    setFilters({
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
  };

  return (
    <div className="flex flex-col h-full bg-slate-50/50 overflow-hidden">
      {/* Top Bar */}
      <div className="sticky top-0 z-50 backdrop-blur-md bg-white/95 px-8 py-4 border-b border-zinc-200 flex items-center justify-between gap-4 shrink-0 shadow-sm">
        <div className="flex-1 flex items-center gap-3">
          <button onClick={() => navigate('/stock/report')} className="p-2.5 bg-zinc-50 hover:bg-slate-100 text-slate-500 rounded-xl transition-all border border-zinc-200 active:scale-95"><FaArrowLeft size={16} /></button>
          <div className="flex items-baseline gap-4">
            <PageHeader
              icon={TbTableExport}
              title="รายงานการโอนย้ายรถ (Excel)"
              breadcrumbs={[
                { label: 'สต็อกสินค้า', onClick: () => navigate('/stock') },
                { label: 'รายงาน', onClick: () => navigate('/stock/report') },
                { label: 'ส่งออกข้อมูลการโอนย้ายรถ', active: true }
              ]}
            />
          </div>
        </div>

        <div className="flex items-center gap-3">
          <Button 
            variant="primary" 
            size="md" 
            icon={TbDownload} 
            onClick={() => exportRawToExcel(filteredTransfers, 'TransferExcelReport.xlsx')}
          >
            ส่งออกข้อมูล Excel
          </Button>
        </div>
      </div>

      {/* Main Content */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto custom-scrollbar p-8 space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
          {/* Left/Middle Column: Form Filters */}
          <div className="lg:col-span-2 bg-white rounded-xl border border-zinc-200 p-6 space-y-6 shadow-sm">
            <div className="flex items-center gap-2 pb-4 border-b border-zinc-100">
              <TbFilter className="text-primary-500" size={20} />
              <SectionTitle as="h3" className="text-sm font-bold m-0 uppercase tracking-wider">เงื่อนไขการส่งออกข้อมูลการโอนรถ</SectionTitle>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <LookupField label="เลขที่ใบโอนย้าย" value={filters.transfer_no_name} onClick={() => setModal('transfer_no', true)} />
              <div />

              <LookupField label="สาขาที่โอนย้าย" value={filters.from_branch_name} onClick={() => setModal('from_branch', true)} />
              <LookupField label="สาขาที่รับโอนย้าย" value={filters.to_branch_name} onClick={() => setModal('to_branch', true)} />

              <LookupField label="คลังที่โอนออก" value={filters.from_warehouse_name} onClick={() => setModal('from_warehouse', true)} />
              <LookupField label="คลังที่รับโอน" value={filters.to_warehouse_name} onClick={() => setModal('to_warehouse', true)} />

              <div className="grid grid-cols-2 gap-3">
                <DatePicker label="จากวันที่โอน" value={filters.date_from} onChange={(val) => setFilters(p => ({ ...p, date_from: val }))} />
                <DatePicker label="ถึงวันที่โอน" value={filters.date_to} onChange={(val) => setFilters(p => ({ ...p, date_to: val }))} />
              </div>
              <div />

              <LookupField label="ผู้รับสินค้า" value={filters.receiver_name} onClick={() => setModal('receiver', true)} />
              <LookupField label="ผู้อนุมัติ" value={filters.approver_name} onClick={() => setModal('approver', true)} />
            </div>

            <div className="pt-4 border-t border-zinc-100 flex justify-end">
              <Button
                variant="outline"
                size="sm"
                icon={TbRefresh}
                onClick={handleResetFilters}
              >
                ล้างเงื่อนไข
              </Button>
            </div>
          </div>

          {/* Right Column: Information & Forecast */}
          <div className="space-y-6">
            {/* Forecast Card */}
            <div className="bg-slate-900 rounded-xl border border-slate-800 p-6 text-white shadow-xl relative overflow-hidden">
              <div className="absolute right-0 bottom-0 translate-x-4 translate-y-4 opacity-5 pointer-events-none">
                <TbTableExport size={160} />
              </div>
              <div className="flex justify-between items-center">
                <div className="text-[11px] font-bold text-slate-400 tracking-wider uppercase">จำนวนรายการที่จะส่งออก</div>
                <TbTableExport className="text-primary-500" size={24} />
              </div>
              <div className="text-3xl font-black tracking-tight mt-3 mb-1 flex items-baseline gap-1">
                {filteredTransfers.length.toLocaleString()} <span className="text-sm font-semibold text-slate-400 uppercase">ใบ</span>
              </div>
              <div className="text-xs text-slate-400">ระบบจะดึงข้อมูลการโอนย้ายตามเวลาจริงและฟิลเตอร์ที่ท่านเลือกด้านซ้าย</div>
            </div>

            {/* Instruction Box */}
            <div className="bg-amber-50 p-5 rounded-xl border border-amber-100 flex items-start gap-3">
              <div className="p-2 bg-amber-500 text-white rounded-lg shrink-0"><TbFilter size={20} /></div>
              <div>
                <SectionTitle as="h4" className="!text-sm font-bold text-amber-900">คำแนะนำการออกรายงาน</SectionTitle>
                <BodyText as="p" className="text-xs text-amber-700/90 mt-1 leading-relaxed">
                  ระบุเงื่อนไขเลขที่ใบโอน สาขา คลัง หรือผู้ทำรายการ จากนั้นตรวจสอบยอดคาดการณ์ในกล่องด้านบน แล้วคลิกปุ่ม <span className="font-bold text-amber-900">"ส่งออกข้อมูล Excel"</span> เพื่อบันทึกไฟล์รายงาน
                </BodyText>
              </div>
            </div>

            {/* User Info */}
            <div className="bg-white p-5 rounded-xl border border-zinc-200 shadow-sm flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-zinc-50 border border-zinc-100 text-slate-500 flex items-center justify-center shrink-0">
                <TbUser size={20} />
              </div>
              <div>
                <div className="text-[10px] font-bold text-slate-400 tracking-wider uppercase">เจ้าหน้าที่ผู้ออกรายงาน</div>
                <div className="text-sm font-bold text-slate-800 mt-0.5">{userName}</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Lookup Modals */}
      <LookupModal open={modals.transfer_no} title="เลือกใบโอนย้าย" columns={[{ key: 'transfer_no', label: 'รหัส' }, { key: 'transfer_date', label: 'วันที่โอน' }]} data={items} onClose={() => setModal('transfer_no', false)} onSelect={(s: any) => { setFilters(p => ({ ...p, transfer_no: String(s.id), transfer_no_name: String(s.transfer_no) })); setModal('transfer_no', false); }} />
      <LookupModal open={modals.from_branch} title="เลือกสาขาต้นทาง" columns={[{ key: 'branch_code', label: 'รหัส' }, { key: 'branch_name', label: 'ชื่อสาขา' }]} data={branches} onClose={() => setModal('from_branch', false)} onSelect={(b: any) => { setFilters(p => ({ ...p, from_branch: String(b.branch_id), from_branch_name: String(b.branch_name) })); setModal('from_branch', false); }} />
      <LookupModal open={modals.to_branch} title="เลือกสาขาปลายทาง" columns={[{ key: 'branch_code', label: 'รหัส' }, { key: 'branch_name', label: 'ชื่อสาขา' }]} data={branches} onClose={() => setModal('to_branch', false)} onSelect={(b: any) => { setFilters(p => ({ ...p, to_branch: String(b.branch_id), to_branch_name: String(b.branch_name) })); setModal('to_branch', false); }} />
      <LookupModal open={modals.from_warehouse} title="เลือกคลังต้นทาง" columns={[{ key: 'warehouse_code', label: 'รหัส' }, { key: 'warehouse_name', label: 'ชื่อคลัง' }]} data={warehouses} onClose={() => setModal('from_warehouse', false)} onSelect={(w: any) => { setFilters(p => ({ ...p, from_warehouse: String(w.warehouse_id), from_warehouse_name: String(w.warehouse_name) })); setModal('from_warehouse', false); }} />
      <LookupModal open={modals.to_warehouse} title="เลือกคลังปลายทาง" columns={[{ key: 'warehouse_code', label: 'รหัส' }, { key: 'warehouse_name', label: 'ชื่อคลัง' }]} data={warehouses} onClose={() => setModal('to_warehouse', false)} onSelect={(w: any) => { setFilters(p => ({ ...p, to_warehouse: String(w.warehouse_id), to_warehouse_name: String(w.warehouse_name) })); setModal('to_warehouse', false); }} />
      <LookupModal open={modals.receiver} title="เลือกผู้รับสินค้า" columns={[{ key: 'code', label: 'รหัส' }, { key: 'name', label: 'ชื่อพนักงาน' }]} data={[]} onClose={() => setModal('receiver', false)} onSelect={(u: any) => { setFilters(p => ({ ...p, receiver: String(u.code), receiver_name: String(u.name) })); setModal('receiver', false); }} />
      <LookupModal open={modals.approver} title="เลือกผู้อนุมัติ" columns={[{ key: 'code', label: 'รหัส' }, { key: 'name', label: 'ชื่อพนักงาน' }]} data={[]} onClose={() => setModal('approver', false)} onSelect={(u: any) => { setFilters(p => ({ ...p, approver: String(u.code), approver_name: String(u.name) })); setModal('approver', false); }} />
      <ScrollToTop containerRef={scrollRef} />
    </div>
  );
};

export default ReportTransferExcelPage;
