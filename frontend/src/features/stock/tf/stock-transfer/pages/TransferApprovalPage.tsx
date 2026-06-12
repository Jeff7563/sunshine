import { StickyFormHeader, ScrollToTop, PageHeader, Button, StepFormLayout } from '@/components';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { TbShieldCheck, TbX, TbFolder, TbArrowLeft, TbClipboardList, TbPrinter, TbRefresh, TbBuildingWarehouse, TbCalendarSearch, TbBan } from 'react-icons/tb';
import { Alert } from '@/utils/sweetalert';

import { DashboardMainTable } from '@/components/data-display';
import { MetricCard } from '@/components/dashboard/DashboardMetrics';
import { FilterPanel } from '@/components/dashboard/FilterPanel';

import type { ColumnDefinition  } from '@/components';
import { VoidModal } from '@/features/stock/components';
import { useStockTransfer } from '../hooks/useStockTransfer';
import { useSetupBranch } from '@/features/parameters/setup-organization/branch/hooks/useSetupBranch';
import { useSetupWarehouse } from '@/features/parameters/setup-organization/warehouse/hooks/useSetupWarehouse';
import type { TransferApprovalItem, TransferVehicle } from '../types';

import ApprovalReviewHeader from '../components/ApprovalReviewHeader';
import { BodyText, SectionTitle } from '@/components/data-display/Typography';

const today = new Date().toISOString().split('T')[0] ?? '';

const emptyForm = {
  id: 0,
  approval_no: '', transfer_date: '', receive_date: '', transfer_no: '',
  from_branch_id: 0, to_branch_id: 0, to_warehouse_id: 0,
  sender_staff_id: '', from_warehouse_id: 0,
  vehicles: [], created_by: '', created_date: today
} as unknown as TransferApprovalItem;

const formatMetaDate = (dateStr?: string) => {
  if (!dateStr) return '-';
  try {
    const date = new Date(dateStr);
    return date.toLocaleString('th-TH', {
      year: 'numeric', month: 'short', day: 'numeric',
      hour: '2-digit', minute: '2-digit'
    });
  } catch { return dateStr; }
};
const getColumns = (branches: any[], warehouses: any[], activeTab: string): ColumnDefinition<any>[] => [
  {
    header: 'เลขที่ใบโอนย้าย',
    render: (item) => <BodyText as="span" className="font-semibold text-orange-600 tracking-tight text-sm">{item.transfer_no}</BodyText>
  },
  {
    header: 'วันที่โอน',
    align: 'center',
    render: (item) => <BodyText as="span" className="text-sm font-semibold text-gray-500 tabular-nums">{item.transfer_date}</BodyText>
  },
  {
    header: 'จากสาขา/คลัง',
    render: (item) => {
      const fromBranch = branches.find(b => b.branch_id === item.from_branch_id || b.id === item.from_branch_id);
      const fromWH = warehouses.find(w => w.id === item.from_warehouse_id);
      return (
        <div className="flex flex-col">
          <BodyText as="span" className="text-[14px] font-bold text-gray-800">{fromBranch?.branch_name || '-'}</BodyText>
          <BodyText as="span" className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">{fromWH?.warehouse_name || '-'}</BodyText>
        </div>
      );
    }
  },
  {
    header: 'ไปสาขา/คลัง',
    render: (item) => {
      const toBranch = branches.find(b => b.branch_id === item.to_branch_id || b.id === item.to_branch_id);
      const toWH = warehouses.find(w => w.id === item.to_warehouse_id);
      return (
        <div className="flex flex-col">
          <BodyText as="span" className="text-[14px] font-bold text-gray-800">{toBranch?.branch_name || '-'}</BodyText>
          <BodyText as="span" className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">{toWH?.warehouse_name || '-'}</BodyText>
        </div>
      );
    }
  },
  {
    header: 'จำนวนรถ',
    align: 'center',
    render: (item) => <BodyText as="span" className="font-semibold text-gray-950 text-sm bg-gray-50/50 px-3 py-1.5 rounded-lg">{item.vehicles?.length || 0} คัน</BodyText>
  },
  {
    header: 'จัดการ',
    align: 'center',
    render: (item) => (
      <div className="flex items-center justify-center gap-2">
        <div className={`p-2.5 rounded-xl border shadow-sm transition-all ${item.status === 'cancelled' ? 'bg-red-50 border-red-100 text-red-500' : 'bg-emerald-50 border-emerald-100 text-emerald-500'}`}>
          {item.status === 'cancelled' ? <TbX size={20} /> : <TbShieldCheck size={20} />}
        </div>
        {item.status !== 'pending' && (
          <BodyText as="span" className={`text-[10px] font-black uppercase tracking-widest ${item.status === 'cancelled' ? 'text-red-600' : 'text-emerald-600'}`}>
            {item.status === 'cancelled' ? 'ปฏิเสธ' : 'อนุมัติแล้ว'}
          </BodyText>
        )}
      </div>
    )
  }
];

const getVehiclesColumns = (
  formData: any,
  vehicles: any[],
  setVehicles: React.Dispatch<React.SetStateAction<any[]>>
): ColumnDefinition<TransferVehicle>[] => [
  {
    header: '#',
    align: 'center',
    width: '60px',
    render: (_, i) => <BodyText as="span" className="text-sm font-semibold text-gray-300">{i + 1}</BodyText>
  },
  {
    header: 'ยี่ห้อ',
    render: (v) => <BodyText as="span" className="text-sm font-semibold text-gray-800">{v.brand}</BodyText>
  },
  {
    header: 'รุ่นรถ / สี',
    render: (v) => (
      <div>
        <div className="font-semibold text-gray-700 leading-none mb-1 text-sm">{v.model_desc}</div>
        <div className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">{v.color}</div>
      </div>
    )
  },
  {
    header: 'ขนาด CC',
    align: 'center',
    render: (v) => <BodyText as="span" className="text-sm font-semibold text-gray-800 tracking-tighter">{v.engine_size ? `${v.engine_size} CC` : '-'}</BodyText>
  },
  {
    header: 'เลขตัวถัง (VIN)',
    render: (v) => <BodyText as="span" className="text-sm font-semibold text-orange-600 tracking-tight">{v.chassis_no}</BodyText>
  },
  {
    header: 'เลขเครื่องยนต์',
    render: (v) => <BodyText as="span" className="text-sm font-semibold text-gray-700 tracking-tight">{v.engine_no || '-'}</BodyText>
  },
  {
    header: 'สถานะสต็อก',
    align: 'center',
    render: (v) => (
      (v.transfer_status === 'รอโอนย้าย' || v.transfer_status === 'Pending') ? (
        <BodyText as="span" className="px-3 py-1 rounded-lg text-[10px] font-bold uppercase tracking-[0.15em] shadow-sm bg-gray-50 text-gray-500 border border-gray-200">รอโอนย้าย</BodyText>
      ) : (
        <BodyText as="span" className="px-3 py-1 rounded-lg text-[10px] font-bold uppercase tracking-[0.15em] shadow-sm bg-orange-50 text-orange-600 border border-orange-100">พร้อมขาย</BodyText>
      )
    )
  },
  {
    header: 'ผลการอนุมัติ',
    align: 'center',
    width: '160px',
    render: (v, i) => (
      formData.status === 'pending' ? (
        <div className="flex items-center justify-center gap-2" onClickCapture={(e) => e.stopPropagation()}>
          <button
            title="อนุมัติ"
            onClick={() => {
              const newVehicles = [...vehicles];
              newVehicles[i].approved_status = 'Approved';
              setVehicles(newVehicles);
            }}
            className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all border ${v.approved_status === 'Approved' ? 'bg-orange-500 border-orange-600 text-white shadow-lg shadow-orange-200' : 'bg-white border-gray-200 text-gray-300 hover:border-orange-300 hover:text-orange-500'}`}
          >
            <TbShieldCheck size={20} />
          </button>
          <button
            title="ปฏิเสธ"
            onClick={() => {
              const newVehicles = [...vehicles];
              newVehicles[i].approved_status = 'Rejected';
              setVehicles(newVehicles);
            }}
            className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all border ${v.approved_status === 'Rejected' ? 'bg-gray-900 border-gray-950 text-white shadow-lg shadow-gray-200' : 'bg-white border-gray-200 text-gray-300 hover:border-red-300 hover:text-red-500'}`}
          >
            <TbX size={20} />
          </button>
        </div>
      ) : (
        <div className="flex items-center justify-center">
          <div className={`flex items-center gap-2 px-4 py-2 rounded-xl border ${v.approved_status === 'Rejected' ? 'bg-red-50 border-red-100 text-red-600' : 'bg-emerald-50 border-emerald-100 text-emerald-600'}`}>
            {v.approved_status === 'Rejected' ? <TbX size={16} /> : <TbShieldCheck size={16} />}
            <BodyText as="span" className="text-[11px] font-bold uppercase tracking-widest">{v.approved_status === 'Rejected' ? 'ปฏิเสธ' : 'อนุมัติแล้ว'}</BodyText>
          </div>
        </div>
      )
    )
  }
];

const StatusBadge = ({ status }: { status: string }) => {
  if (['approved', 'completed', 'received'].includes(status)) {
    return (
      <BodyText as="span" className="px-5 py-2 bg-emerald-50 text-emerald-600 border border-emerald-200 rounded-xl text-sm font-bold shadow-sm">
        อนุมัติแล้ว
      </BodyText>
    );
  }
  if (status === 'cancelled') {
    return (
      <BodyText as="span" className="px-5 py-2 bg-red-50 text-red-600 border border-red-200 rounded-xl text-sm font-bold shadow-sm">
        ปฏิเสธรายการ
      </BodyText>
    );
  }
  return (
    <BodyText as="span" className="px-5 py-2 bg-amber-50 text-amber-600 border border-amber-200 rounded-xl text-sm font-bold shadow-sm">
      รออนุมัติ
    </BodyText>
  );
};

const SummaryCardsGroup = ({ pendingCount, approvedCount, rejectedCount, activeTab, setActiveTab }: any) => (
  <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
    <SummaryCard 
      icon={TbShieldCheck} color="orange" label="รายการรออนุมัติ" 
      value={pendingCount} unit="รายการ"
      isActive={activeTab === 'pending'} onClick={() => setActiveTab('pending')} 
    />
    <SummaryCard 
      icon={TbShieldCheck} color="emerald" label="อนุมัติแล้ว" 
      value={approvedCount} unit="รายการ"
      isActive={activeTab === 'history'} onClick={() => setActiveTab('history')} 
    />
    <SummaryCard 
      icon={TbX} color="red" label="ปฏิเสธ/ยกเลิก" 
      value={rejectedCount} unit="รายการ"
      isActive={activeTab === 'history'} onClick={() => setActiveTab('history')} 
    />
  </div>
);

const HeaderActions = ({ activeTab, setActiveTab }: any) => (
  <div className="flex gap-2 bg-gray-900 p-1.5 rounded-xl border border-gray-800">
    <button onClick={() => setActiveTab('pending')} className={`px-5 py-2 rounded-lg text-sm font-bold transition-all ${activeTab === 'pending' ? 'bg-orange-500 text-white shadow-sm' : 'text-gray-400 hover:text-white'}`}>คิวรอ</button>
    <button onClick={() => setActiveTab('history')} className={`px-5 py-2 rounded-lg text-sm font-bold transition-all ${activeTab === 'history' ? 'bg-orange-500 text-white shadow-sm' : 'text-gray-400 hover:text-white'}`}>ประวัติ</button>
  </div>
);

const TransferApprovalPage = () => {
  const navigate = useNavigate();
  const auth = useAuth();
  const account = auth?.account;
  const userName = account
    ? `${account.acc_fname || ''} ${account.acc_lname || ''}`.trim() || account.acc_user || 'User'
    : 'User';

  const { items: branches } = useSetupBranch();
  const { items: warehouses } = useSetupWarehouse();
  const { items: savedItems, updateItem, approveItem } = useStockTransfer();
  const [formData, setFormData] = useState<any>({ ...emptyForm });
  const [vehicles, setVehicles] = useState<any[]>([]);
  const [viewMode, setViewMode] = useState<'list' | 'form'>('list');
  const [voidModalOpen, setVoidModalOpen] = useState(false);

  const [activeTab, setActiveTab] = useState<'pending' | 'history'>('pending');
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const mockPendingItem = {
    id: 9999,
    transfer_no: 'TR-20260612-001',
    transfer_date: today,
    from_branch_id: 1,
    to_branch_id: 2,
    from_warehouse_id: 1,
    to_warehouse_id: 2,
    status: 'pending',
    vehicles: [
      { id: 1, brand: 'HONDA', model_desc: 'WAVE 110i', color: 'RED/BLK', engine_size: '110', chassis_no: 'MLHJA141414', engine_no: 'JA14E-141414', transfer_status: 'รอโอนย้าย', approved_status: 'Pending' },
      { id: 2, brand: 'YAMAHA', model_desc: 'FINO', color: 'BLUE', engine_size: '125', chassis_no: 'MLHJB151515', engine_no: 'JB15E-151515', transfer_status: 'รอโอนย้าย', approved_status: 'Pending' }
    ],
    created_by: 'Mock User',
    created_date: new Date().toISOString(),
    approval_no: ''
  };

  const pendingApprovals = [...savedItems.filter(i => i.status === 'pending'), mockPendingItem];
  const historyApprovals = savedItems.filter(i => i.status === 'approved' || i.status === 'cancelled' || i.status === 'received' || i.status === 'completed');
  const approvedToday = historyApprovals.filter(i => i.status !== 'cancelled').length;
  const rejectedToday = historyApprovals.filter(i => i.status === 'cancelled').length;

  const handleSelect = (item: any) => {
    setFormData({ ...item, approval_no: item.approval_no || `APP-${today.replace(/-/g, '').slice(2)}-${item.id}` });
    setVehicles(item.vehicles || []);
    setViewMode('form');
  };

  const isPending = formData.status?.toLowerCase() === 'pending';

  const handleApprove = async () => {
    // 1. ตรวจสอบว่าเลือกผลการอนุมัติครบทุกคันหรือยัง
    const unselectedVehicles = vehicles.filter(v => v.approved_status !== 'Approved' && v.approved_status !== 'Rejected');
    if (unselectedVehicles.length > 0) {
      Alert.warning('ข้อมูลไม่ครบถ้วน', 'กรุณาระบุผลการอนุมัติ (อนุมัติ/ปฏิเสธ) ให้ครบทุกคันก่อนบันทึก');
      return;
    }

    const result = await Alert.confirm('ยืนยันการอนุมัติ', `คุณต้องการอนุมัติเอกสารเลขที่ ${formData.transfer_no} หรือไม่?`, 'question');
    if (result.isConfirmed) {
      try {
        Alert.info('กำลังดำเนินการ...', 'กรุณารอสักครู่ขณะระบบกำลังบันทึกข้อมูล');
        await approveItem(formData.id, userName, vehicles);
        Alert.success('ดำเนินการอนุมัติสำเร็จ');
        setViewMode('list');
      } catch (err: any) {
        Alert.error('เกิดข้อผิดพลาด', err.message || 'ไม่สามารถบันทึกข้อมูลได้');
      }
    }
  };

  const handleReject = () => {
    setVoidModalOpen(true);
  };


  const steps = [
    {
      id: 'select',
      title: 'เลือกรายการโอนย้าย',
      subtitle: activeTab === 'pending' ? 'รออนุมัติ' : 'ประวัติการอนุมัติ',
      isActive: viewMode === 'list',
      onClick: () => setViewMode('list')
    },
    {
      id: 'approve',
      title: 'ตรวจสอบและอนุมัติ',
      subtitle: formData.transfer_no || 'กรุณาเลือกรายการก่อน',
      isActive: viewMode === 'form',
      disabled: !formData.id,
      onClick: () => { if (formData.id) setViewMode('form') }
    }
  ];

  return (
    <StepFormLayout
      header={
        <StickyFormHeader
          title={viewMode === 'list' ? "รายการรออนุมัติโอนย้าย" : "อนุมัติการโอนย้ายรถ"} 
          icon={TbShieldCheck}
          onBack={viewMode === 'list' ? (
        <div className="flex flex-col gap-6 pb-10 min-h-0 w-full relative z-10 p-4 bg-gray-50/50 rounded-2xl">
          
          <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between mb-2 px-2">
            <div>
              <div className="flex items-center gap-2">
                <SectionTitle as="h1" className="text-2xl font-bold text-gray-900">เลือกรายการอนุมัติโอนย้าย</SectionTitle>
                <BodyText as="span" className="px-2.5 py-0.5 rounded-full bg-orange-100 text-orange-700 text-xs font-bold">Transfer Approval</BodyText>
              </div>
              <BodyText as="p" className="mt-1 text-sm text-gray-500">ตรวจสอบและกรองเอกสารโอนย้ายทั้งหมดเพื่อดำเนินการอนุมัติ</BodyText>
            </div>
            <div className="flex items-center">
              <button
                type="button"
                className="inline-flex items-center gap-2 rounded-xl bg-white px-3 py-2 text-sm font-semibold text-gray-700 shadow-sm border border-gray-200 hover:bg-gray-50 transition"
              >
                <TbRefresh className="h-4 w-4" />
                รีเฟรชข้อมูล
              </button>
            </div>
          </header>

          <section aria-labelledby="approval-summary-heading" className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
              <div onClick={() => setStatusFilter('all')} className={`cursor-pointer transition-all ${statusFilter === 'all' ? 'ring-2 ring-gray-900 rounded-2xl shadow-sm' : 'opacity-80 hover:opacity-100'}`}>
                <MetricCard icon={<TbBuildingWarehouse size={20} />} title="รายการโอนย้ายทั้งหมด" value={`${savedItems.length + 1} รายการ`} trend="รวมประวัติและคิวรอ" trendUp={true} />
              </div>
              <div onClick={() => setStatusFilter('pending')} className={`cursor-pointer transition-all ${statusFilter === 'pending' ? 'ring-2 ring-orange-500 rounded-2xl shadow-sm' : 'opacity-80 hover:opacity-100'}`}>
                <MetricCard icon={<TbShieldCheck size={20} />} title="รายการรออนุมัติ" value={`${pendingApprovals.length} รายการ`} trend="รอตรวจสอบการโอนย้าย" trendUp={false} />
              </div>
              <div onClick={() => setStatusFilter('approved')} className={`cursor-pointer transition-all ${statusFilter === 'approved' ? 'ring-2 ring-emerald-500 rounded-2xl shadow-sm' : 'opacity-80 hover:opacity-100'}`}>
                <MetricCard icon={<TbCalendarSearch size={20} />} title="อนุมัติแล้ว" value={`${approvedToday} รายการ`} trend="โอนย้ายสำเร็จ" trendUp={true} />
              </div>
              <div onClick={() => setStatusFilter('cancelled')} className={`cursor-pointer transition-all ${statusFilter === 'cancelled' ? 'ring-2 ring-red-500 rounded-2xl shadow-sm' : 'opacity-80 hover:opacity-100'}`}>
                <MetricCard icon={<TbBan size={20} />} title="ปฏิเสธ/ยกเลิก" value={`${rejectedToday} รายการ`} trend="รายการที่ไม่ผ่านอนุมัติ" trendUp={false} />
              </div>
            </div>
          </section>

          <div className="flex flex-col gap-4">
            <FilterPanel
              filters={{ searchTerm, dateFrom: '', dateTo: '', branch: 'all', documentType: 'all', vehicleType: 'all', vehicleCondition: 'all', source: 'all', status: statusFilter, openForSale: 'all' }}
              onChange={(c) => { if (c.searchTerm !== undefined) setSearchTerm(c.searchTerm); if (c.status !== undefined) setStatusFilter(c.status); }}
              onReset={() => { setSearchTerm(''); setStatusFilter('all'); }}
              hideSource={true}
              hideOpenForSale={true}
              customDocumentOptions={['ใบโอนย้าย', 'อื่นๆ']}
            />

            <div className="w-full">
              <DashboardMainTable<any>
                title="รายการประวัติโอนย้ายสต็อก"
                subtitle={`Total: ${statusFilter === 'all' ? savedItems.length + 1 : statusFilter === 'pending' ? pendingApprovals.length : historyApprovals.length} Documents`}
                icon={TbClipboardList}
                isWhiteHeader={true}
                columns={getColumns(branches, warehouses, 'all')}
                data={(statusFilter === 'all' ? [...pendingApprovals, ...historyApprovals] : statusFilter === 'pending' ? pendingApprovals : historyApprovals.filter(i => statusFilter === 'approved' ? i.status === 'approved' : i.status === 'cancelled')).filter(i => i.transfer_no.toLowerCase().includes(searchTerm.toLowerCase()))}
                emptyMessage="ไม่มีรายการในขณะนี้"
                onRowClick={handleSelect}
                rowClassName={() => 'hover:bg-gray-50 cursor-pointer'}
              />
            </div>
          </div>

        </div>) : () => setViewMode('list')}
          onSave={viewMode === 'form' && isPending ? () => handleApprove() : undefined}
          recorderName={viewMode === 'form' ? (formData.created_by || userName || '-') : undefined}
          recordDate={viewMode === 'form' ? (formatMetaDate(formData.created_date) || '-') : undefined}
          docNo={viewMode === 'form' ? (formData.approval_no || '--') : undefined} 
          docLabel={viewMode === 'form' ? "เลขที่อนุมัติ" : undefined}
          saveLabel={viewMode === 'form' && isPending ? "ยืนยันอนุมัติทั้งหมด" : undefined}
          extraActions={
            viewMode === 'form' && isPending ? (
              <Button
                variant="danger"
                icon={TbX}
                onClick={handleReject}
                className="!bg-red-500 !text-white !border-red-500 hover:!bg-red-600 shadow-lg shadow-red-200/50 rounded-xl px-6 py-2.5"
              >
                ปฏิเสธรายการนี้
              </Button>
            ) : undefined
          }
        />
      }
      steps={steps}
      tools={
        viewMode === 'form' ? (
          <button 
            type="button"
            onClick={() => Alert.info('กำลังพิมพ์ใบอนุมัติ...', 'ระบบกำลังเตรียมไฟล์เพื่อดาวน์โหลด')}
            className="w-full flex items-center gap-3 p-3 text-left bg-zinc-50 hover:bg-purple-50 border border-zinc-100 hover:border-purple-200 text-zinc-700 hover:text-purple-700 rounded-xl transition-all"
          >
            <TbPrinter className="w-5 h-5 text-purple-500" />
            <BodyText as="span" className="text-[13px] font-semibold">พิมพ์ใบอนุมัติ</BodyText>
          </button>
        ) : undefined
      }
    >
      {viewMode === 'list' ? (
        <div className="flex flex-col gap-6 pb-10 min-h-0 w-full relative z-10 p-2">
          
          <section aria-labelledby="approval-summary-heading" className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div onClick={() => setActiveTab('pending')} className={`cursor-pointer transition-all ${activeTab === 'pending' ? 'ring-2 ring-orange-500 rounded-2xl shadow-sm' : 'opacity-80 hover:opacity-100'}`}>
                <MetricCard icon={<TbShieldCheck size={20} />} title="รายการรออนุมัติ" value={`${pendingApprovals.length} รายการ`} trend="รอตรวจสอบการโอนย้าย" trendUp={false} />
              </div>
              <div onClick={() => setActiveTab('history')} className={`cursor-pointer transition-all ${activeTab === 'history' ? 'ring-2 ring-emerald-500 rounded-2xl shadow-sm' : 'opacity-80 hover:opacity-100'}`}>
                <MetricCard icon={<TbShieldCheck size={20} />} title="อนุมัติแล้ว (วันนี้)" value={`${approvedToday} รายการ`} trend="โอนย้ายสำเร็จ" trendUp={true} />
              </div>
              <div onClick={() => setActiveTab('history')} className={`cursor-pointer transition-all ${activeTab === 'history' ? 'ring-2 ring-red-500 rounded-2xl shadow-sm' : 'opacity-80 hover:opacity-100'}`}>
                <MetricCard icon={<TbX size={20} />} title="ปฏิเสธ/ยกเลิก (วันนี้)" value={`${rejectedToday} รายการ`} trend="รายการที่ไม่ผ่านอนุมัติ" trendUp={false} />
              </div>
            </div>
          </section>

          <div className="w-full">
            <DashboardMainTable<any>
              title={activeTab === 'pending' ? 'รายการคิวรออนุมัติ' : 'ประวัติการอนุมัติโอนย้าย'}
              subtitle={`รวมทั้งหมด ${activeTab === 'pending' ? pendingApprovals.length : historyApprovals.length} รายการ`}
              icon={TbClipboardList}
              isWhiteHeader={true}
              headerActions={
                <div className="flex items-center">
                  <button onClick={() => setActiveTab('pending')} className={`px-4 py-1.5 text-sm font-semibold rounded-l-lg border transition-colors ${activeTab === 'pending' ? 'bg-orange-50 text-orange-600 border-orange-200 z-10' : 'bg-white text-gray-500 border-gray-200 hover:bg-gray-50'}`}>คิวรอ</button>
                  <button onClick={() => setActiveTab('history')} className={`px-4 py-1.5 text-sm font-semibold rounded-r-lg border -ml-px transition-colors ${activeTab === 'history' ? 'bg-orange-50 text-orange-600 border-orange-200 z-10' : 'bg-white text-gray-500 border-gray-200 hover:bg-gray-50'}`}>ประวัติ</button>
                </div>
              }
              columns={getColumns(branches, warehouses, activeTab)}
              data={activeTab === 'pending' ? pendingApprovals : historyApprovals}
              emptyMessage={activeTab === 'pending' ? 'ไม่มีรายการคอยอนุมัติในขณะนี้' : 'ยังไม่มีประวัติการอนุมัติ'}
              onRowClick={handleSelect}
              rowClassName={() => 'hover:bg-gray-50 cursor-pointer'}
            />
          </div>

        </div>
      ) : (
        <div className="flex-1 min-h-0 bg-white rounded-2xl shadow-sm border border-gray-200 flex flex-col min-w-0 p-8 space-y-10">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 mb-2">
            <div>
              <SectionTitle as="h2" className="text-xl font-bold text-gray-900">ตรวจสอบรายละเอียด</SectionTitle>
              <BodyText className="text-sm text-gray-500 mt-1">ข้อมูลเอกสารขออนุมัติโอนย้ายสต็อก</BodyText>
            </div>
            <div className="flex items-center gap-4 shrink-0">
              <StatusBadge status={formData.status} />
            </div>
          </div>

          <ApprovalReviewHeader formData={formData} branches={branches} warehouses={warehouses} />

          <div className="mt-8 border-t border-gray-100 pt-8">
            <DashboardMainTable
              title="รายการรถที่โอนย้ายในเอกสารฉบับนี้"
              icon={TbFolder}
              isWhiteHeader={true}
              columns={getVehiclesColumns(formData, vehicles, setVehicles)}
              data={vehicles}
              emptyMessage="-- ไม่พบข้อมูลรถในเอกสาร --"
              footer={
                <div className="bg-gray-50 px-8 py-5 border-t border-gray-200 flex items-center justify-between rounded-b-2xl">
                  <div className="flex items-center gap-6">
                    <div className="flex items-center gap-2 text-sm text-gray-600 font-medium">
                      <span>บันทึกโดย:</span>
                      <span className="text-gray-900 font-bold">{formData.created_by || 'ADMIN'}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-gray-500">
                      <TbFolder size={16} />
                      <span>เมื่อ {formatMetaDate(formData.created_date)}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <BodyText as="span" className="text-sm font-semibold text-gray-500">รวมจำนวนรถทั้งหมด:</BodyText>
                    <BodyText as="span" className="px-4 py-1.5 bg-gray-900 text-white rounded-lg text-sm font-bold">
                      {vehicles.length} คัน
                    </BodyText>
                  </div>
                </div>
              }
            />
          </div>
        </div>
      )}
      
      <ScrollToTop />

      <VoidModal
        open={voidModalOpen}
        onClose={() => setVoidModalOpen(false)}
        onConfirm={(reason) => {
          updateItem(formData.id, { status: 'cancelled', remark: reason });
          Alert.info('ปฏิเสธรายการแล้ว');
          setViewMode('list');
          setVoidModalOpen(false);
        }}
        docNo={formData.transfer_no || '-'}
        docType="เอกสารโอนย้ายสต็อก"
        title="แน่ใจหรือไม่ที่จะปฏิเสธ?"
        requestedBy={userName}
        voidDate={formatMetaDate(new Date().toISOString())}
      />
    </StepFormLayout>
  );
};

export default TransferApprovalPage;
