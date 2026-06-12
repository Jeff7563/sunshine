import { StickyFormHeader, ScrollToTop, PageHeader, Button, StepFormLayout } from '@/components';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { TbShieldCheck, TbX, TbFolder, TbArrowLeft, TbClipboardList, TbPrinter } from 'react-icons/tb';
import { Alert } from '@/utils/sweetalert';

import { SummaryCard, DashboardMainTable } from '@/components/data-display';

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
        {activeTab === 'history' && (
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
  const pendingApprovals = savedItems.filter(i => i.status === 'pending');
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

  if (viewMode === 'list') {
    return (
      <div className="p-8 space-y-8 h-full bg-gray-50/20 overflow-auto">
        <div className="w-full mx-auto min-h-[600px] relative z-10 flex flex-col gap-8">

          {/* Header */}
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => navigate('/stock/transfer')}
              className="w-8 h-8 flex items-center justify-center border border-gray-200 rounded-lg hover:bg-gray-100 text-gray-500 hover:text-gray-700 transition-all shrink-0 cursor-pointer"
              title="กลับ"
            >
              <TbArrowLeft size={16} />
            </button>
            <div className="h-5 w-px bg-gray-200 shrink-0" />
            <PageHeader icon={TbShieldCheck} title="รายการรออนุมัติโอนย้าย" />
          </div>

          {/* Cards */}
          <SummaryCardsGroup 
            pendingCount={pendingApprovals.length} 
            approvedCount={approvedToday} 
            rejectedCount={rejectedToday} 
            activeTab={activeTab} 
            setActiveTab={setActiveTab} 
          />

          {/* Table Container */}
          <div className="flex-1 min-h-0 bg-white rounded-[2rem] border border-gray-100 shadow-sm overflow-hidden flex flex-col">
            <DashboardMainTable<any>
              title={activeTab === 'pending' ? 'รายการคิวรอ' : 'ประวัติการอนุมัติ'}
              icon={TbClipboardList}
              headerActions={<HeaderActions activeTab={activeTab} setActiveTab={setActiveTab} />}
              columns={getColumns(branches, warehouses, activeTab)}
              data={activeTab === 'pending' ? pendingApprovals : historyApprovals}
              emptyMessage={activeTab === 'pending' ? 'ไม่มีรายการคอยอนุมัติในขณะนี้' : 'ยังไม่มีประวัติการอนุมัติ'}
              onRowClick={handleSelect}
              rowClassName={() => 'hover:bg-orange-50/30 cursor-pointer'}
            />
          </div>

        </div>
        <ScrollToTop />
      </div>
    );
  }

  return (
    <StepFormLayout
      header={
        <StickyFormHeader
          title="อนุมัติการโอนย้ายรถ" icon={TbShieldCheck}
          onBack={() => setViewMode('list')}
          onSave={isPending ? () => handleApprove() : undefined}
          recorderName={formData.created_by || userName || '-'}
          recordDate={formatMetaDate(formData.created_date) || '-'}
          docNo={formData.approval_no || '--'} docLabel="เลขที่อนุมัติ"
          saveLabel={isPending ? "ยืนยันอนุมัติทั้งหมด" : undefined}
          extraActions={
            isPending ? (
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
      steps={[]} // Single page view for approval
      tools={
        <button 
          type="button"
          onClick={() => Alert.info('กำลังพิมพ์ใบอนุมัติ...', 'ระบบกำลังเตรียมไฟล์เพื่อดาวน์โหลด')}
          className="w-full flex items-center gap-3 p-3 text-left bg-zinc-50 hover:bg-purple-50 border border-zinc-100 hover:border-purple-200 text-zinc-700 hover:text-purple-700 rounded-xl transition-all"
        >
          <TbPrinter className="w-5 h-5 text-purple-500" />
          <BodyText as="span" className="text-[13px] font-semibold">พิมพ์ใบอนุมัติ</BodyText>
        </button>
      }
    >
      <div className="flex-1 min-h-0 bg-white rounded-xl shadow-sm border border-zinc-200 flex flex-col min-w-0 p-8 space-y-10">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 mb-2">
          <BodyText className="text-xs font-bold text-gray-400 uppercase tracking-widest mt-2">
            ตรวจสอบรายละเอียดเอกสารขออนุมัติ
          </BodyText>
          <div className="flex items-center gap-4 shrink-0">
            <StatusBadge status={formData.status} />
          </div>
        </div>

        <ApprovalReviewHeader formData={formData} branches={branches} warehouses={warehouses} />

        <div className="mt-8">
          <DashboardMainTable<TransferVehicle>
            title="รายการรถที่โอนย้ายในเอกสารฉบับนี้"
            icon={TbFolder}
            columns={getVehiclesColumns(formData, vehicles, setVehicles)}
            data={vehicles}
            emptyMessage="-- ไม่พบข้อมูลรถในเอกสาร --"
            footer={
              <div className="bg-orange-50/50 px-10 py-8 border-t border-orange-100/50 flex items-center justify-between rounded-b-[2rem]">
                <div className="flex items-center gap-6">
                  <div className="flex items-center gap-3 px-4 py-2 bg-white rounded-xl border border-orange-100 shadow-sm">
                    <div className="w-2 h-2 rounded-full bg-orange-500 animate-pulse" />
                    <BodyText as="span" className="text-[12px] font-bold text-gray-500 uppercase tracking-wider">
                      บันทึกโดย <BodyText as="span" className="text-gray-900">{formData.created_by || 'ADMIN'}</BodyText>
                    </BodyText>
                  </div>
                  <div className="flex items-center gap-2 text-gray-400">
                    <TbFolder size={16} />
                    <BodyText as="span" className="text-sm font-semibold italic">
                      เมื่อ {formatMetaDate(formData.created_date)}
                    </BodyText>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <BodyText as="span" className="text-sm font-bold text-gray-400 uppercase tracking-[0.1em]">สถานะปัจจุบัน:</BodyText>
                  <BodyText as="span" className="px-5 py-2 bg-gray-950 text-white rounded-xl text-[13px] font-bold shadow-lg shadow-gray-200">
                    {vehicles.length} รายการที่รอการตรวจสอบ
                  </BodyText>
                </div>
              </div>
            }
          />
        </div>
      </div>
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
