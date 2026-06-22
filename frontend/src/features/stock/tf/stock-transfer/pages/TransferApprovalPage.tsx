import DataGrid from '../../../../../components/data-display/DataGrid';
import { StickyFormHeader, ScrollToTop, Button, StepFormLayout } from '@/components';
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { TbTruckDelivery, TbShieldCheck, TbX, TbFolder, TbClipboardList, TbPrinter, TbRefresh, TbBuildingWarehouse, TbCalendarSearch, TbBan } from 'react-icons/tb';
import { Alert } from '@/utils/sweetalert';
import { showVehicleConfirmAlert } from '@/utils/vehicleConfirmAlert.tsx';

import { DashboardMainTable } from '@/components/data-display';
import { MetricCard } from '@/components/dashboard/DashboardMetrics';
import { FilterPanel } from '@/components/dashboard/FilterPanel';
import type { SalesDashboardFilters } from '@/features/sales/sales-dashboard/types';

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

const getColumns = (branches: any[], warehouses: any[]): ColumnDefinition<any>[] => [
  {
    header: 'เลขที่ใบโอนย้าย',
    render: (item) => <BodyText as="span" className="font-medium text-primary-600 tracking-tight text-sm">{item.transfer_no}</BodyText>
  },
  {
    header: 'วันที่โอน',
    align: 'center',
    render: (item) => <BodyText as="span" className="text-sm font-medium text-gray-500 tabular-nums">{item.transfer_date}</BodyText>
  },
  {
    header: 'จากสาขา/คลัง',
    render: (item) => {
      const fromBranch = branches.find(b => b.branch_id === item.from_branch_id || b.id === item.from_branch_id);
      const fromWH = warehouses.find(w => w.id === item.from_warehouse_id);
      return (
        <div className="flex flex-col">
          <BodyText as="div" className="text-sm font-medium text-gray-800">สาขา: <BodyText as="span" className="font-medium">{fromBranch?.branch_name || '-'}</BodyText></BodyText>
          <BodyText as="div" className="text-xs font-medium text-gray-500 mt-1">คลัง: <BodyText as="span" className="font-medium">{fromWH?.warehouse_name || '-'}</BodyText></BodyText>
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
          <BodyText as="div" className="text-sm font-medium text-gray-800">สาขา: <BodyText as="span" className="font-medium">{toBranch?.branch_name || '-'}</BodyText></BodyText>
          <BodyText as="div" className="text-xs font-medium text-gray-500 mt-1">คลัง: <BodyText as="span" className="font-medium">{toWH?.warehouse_name || '-'}</BodyText></BodyText>
        </div>
      );
    }
  },
  {
    header: 'จำนวนรถ',
    align: 'center',
    render: (item) => <BodyText as="span" className="font-medium text-gray-950 text-sm bg-gray-50/50 px-3 py-1.5 rounded-lg">{item.vehicles?.length || 0} คัน</BodyText>
  },
  {
    header: 'จัดการ',
    align: 'center',
    render: (item) => (
      <div className="flex items-center justify-center gap-2">
        <div className={`p-2.5 rounded-xl border shadow-sm transition-all ${item.status === 'cancelled' ? 'bg-red-50 border-red-100 text-red-500' : 'bg-primary-50 border-primary-100 text-primary-500'}`}>
          {item.status === 'cancelled' ? <TbX size={20} /> : <TbShieldCheck size={20} />}
        </div>
        {item.status !== 'pending' && (
          <BodyText as="span" className={`text-xs font-medium uppercase tracking-widest ${item.status === 'cancelled' ? 'text-red-600' : 'text-primary-600'}`}>
            {item.status === 'cancelled' ? 'ปฏิเสธ' : 'อนุมัติแล้ว'}
          </BodyText>
        )}
      </div>
    )
  },
  {
    header: 'ปริ้น',
    align: 'center',
    render: (item) => (
      item.status === 'approved' ? (
        <button 
          type="button" 
          onClick={(e) => { e.stopPropagation(); Alert.info('กำลังพิมพ์...', 'เตรียมไฟล์เพื่อดาวน์โหลด'); }}
          className="p-1.5 bg-purple-50 text-purple-600 hover:bg-purple-100 rounded-lg transition-colors border border-purple-200"
          title="พิมพ์ใบโอน"
        >
          <TbPrinter size={18} />
        </button>
      ) : <span className="text-gray-300">-</span>
    )
  }
];

const getVehiclesColumns = (
  formData: any,
  vehicles: any[],
  setVehicles: React.Dispatch<React.SetStateAction<any[]>>
): ColumnDefinition<TransferVehicle>[] => [
  {
    header: 'No.',
    align: 'center',
    width: '50px',
    render: (_, i) => <BodyText className="text-xs font-medium text-slate-400">{i + 1}</BodyText>
  },
  {
    header: 'ยี่ห้อ',
    render: (v) => <BodyText className="text-sm font-medium text-slate-800 uppercase tracking-tight leading-none">{v.brand}</BodyText>
  },
  {
    header: 'รุ่นรถ / สี',
    render: (v) => (
      <div className="flex flex-col">
        <BodyText className="text-sm font-medium text-slate-800 mb-0.5">{v.model_desc}</BodyText>
        <BodyText className="text-[11px] font-medium text-slate-500 uppercase tracking-widest">{v.color}</BodyText>
      </div>
    )
  },
  {
    header: 'แบบ (TH)',
    render: (v) => <BodyText className="text-sm font-medium text-primary-600 uppercase tracking-widest">{(v as any).type_code || '-'}</BodyText>
  },
  {
    header: 'ขนาด CC',
    align: 'center',
    render: (v) => <BodyText className="text-sm font-medium text-slate-500 tabular-nums">{v.engine_size ? `${v.engine_size} CC` : '-'}</BodyText>
  },
  {
    header: 'เลขตัวถัง (VIN)',
    render: (v) => <BodyText className="text-sm font-medium text-slate-700 tracking-tight">{v.chassis_no}</BodyText>
  },
  {
    header: 'เลขเครื่องยนต์',
    render: (v) => <BodyText className="text-sm font-medium text-slate-500 tracking-tight">{v.engine_no || '-'}</BodyText>
  },
  {
    header: 'สถานะ',
    align: 'center',
    render: (v) => (
      (v.transfer_status === 'รอโอนย้าย' || v.transfer_status === 'Pending') ? (
        <span className="px-2.5 py-1 rounded-md bg-slate-100 text-slate-500 border border-slate-200 text-[10px] font-bold uppercase tracking-widest shadow-sm">
          รอโอนย้าย
        </span>
      ) : (
        <span className="px-2.5 py-1 rounded-md bg-primary-50 text-primary-600 border border-primary-100 text-[10px] font-bold uppercase tracking-widest shadow-sm">
          พร้อมขาย
        </span>
      )
    )
  },
  {
    header: 'ผลการอนุมัติ',
    align: 'center',
    width: '180px',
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
            className={`group flex items-center gap-1.5 px-3 py-1.5 rounded-xl transition-all border ${v.approved_status === 'Approved' ? 'bg-primary-500 border-primary-600 text-white shadow-md shadow-primary-200' : 'bg-white border-slate-200 text-slate-400 hover:border-primary-300 hover:text-primary-500 hover:bg-primary-50'}`}
          >
            <TbShieldCheck size={16} />
            <span className="text-[10px] font-bold uppercase tracking-widest">อนุมัติ</span>
          </button>
          <button
            title="ปฏิเสธ"
            onClick={() => {
              const newVehicles = [...vehicles];
              newVehicles[i].approved_status = 'Rejected';
              setVehicles(newVehicles);
            }}
            className={`group flex items-center gap-1.5 px-3 py-1.5 rounded-xl transition-all border ${v.approved_status === 'Rejected' ? 'bg-red-500 border-red-600 text-white shadow-md shadow-red-200' : 'bg-white border-slate-200 text-slate-400 hover:border-red-300 hover:text-red-500 hover:bg-red-50'}`}
          >
            <TbX size={16} />
            <span className="text-[10px] font-bold uppercase tracking-widest">ปฏิเสธ</span>
          </button>
        </div>
      ) : (
        <div className="flex items-center justify-center">
          <div className={`flex items-center gap-2 px-4 py-2 rounded-xl border shadow-sm ${v.approved_status === 'Rejected' ? 'bg-red-50 border-red-100 text-red-600' : 'bg-primary-50 border-primary-100 text-primary-600'}`}>
            {v.approved_status === 'Rejected' ? <TbX size={16} /> : <TbShieldCheck size={16} />}
            <BodyText className="text-[10px] font-medium uppercase tracking-widest">{v.approved_status === 'Rejected' ? 'ปฏิเสธ' : 'อนุมัติแล้ว'}</BodyText>
          </div>
        </div>
      )
    )
  }
];

const StatusBadge = ({ status }: { status: string }) => {
  if (['approved', 'completed', 'received'].includes(status)) {
    return (
      <BodyText as="span" className="px-5 py-2 bg-primary-50 text-primary-600 border border-primary-200 rounded-xl text-sm font-medium shadow-sm">
        อนุมัติแล้ว
      </BodyText>
    );
  }
  if (status === 'cancelled') {
    return (
      <BodyText as="span" className="px-5 py-2 bg-red-50 text-red-600 border border-red-200 rounded-xl text-sm font-medium shadow-sm">
        ปฏิเสธรายการ
      </BodyText>
    );
  }
  return (
    <BodyText as="span" className="px-5 py-2 bg-amber-50 text-amber-600 border border-amber-200 rounded-xl text-sm font-medium shadow-sm">
      รออนุมัติ
    </BodyText>
  );
};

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
  const [vehicleFilters, setVehicleFilters] = useState<Partial<SalesDashboardFilters>>({});
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');

  const handleMockSearch = () => {
    // Generate a mock pending approval item
    const mockPendingItem = {
      id: 999,
      transfer_no: 'TRF-202405-MOCK',
      transfer_date: today,
      status: 'pending',
      from_branch_id: branches[0]?.id || 1,
      to_branch_id: branches[1]?.id || 2,
      from_warehouse_id: warehouses[0]?.id || 1,
      to_warehouse_id: warehouses[1]?.id || 2,
      sender_staff_id: 'S001',
      vehicles: [
        {
          id: 1001,
          chassis_no: 'MOCK-CHASSIS-01',
          brand: 'HONDA',
          model_desc: 'WAVE 110i',
          color: 'RED',
          type_code: 'MC',
          engine_size: '110',
          engine_no: 'E-001',
          transfer_status: 'รอโอนย้าย',
          approved_status: 'Approved' // Pre-selected for convenience
        },
        {
          id: 1002,
          chassis_no: 'MOCK-CHASSIS-02',
          brand: 'HONDA',
          model_desc: 'CLICK 125i',
          color: 'BLACK',
          type_code: 'MC',
          engine_size: '125',
          engine_no: 'E-002',
          transfer_status: 'รอโอนย้าย',
          approved_status: 'Rejected' // Pre-selected for convenience
        }
      ]
    };
    
    setFormData(mockPendingItem);
    setVehicles(mockPendingItem.vehicles);
    setViewMode('form');
    Alert.toast('โหลดข้อมูลจำลองสำเร็จ', 'success');
  };

  const pendingApprovals = savedItems.filter(i => i.status === 'pending');
  const historyApprovals = savedItems.filter(i => i.status !== 'pending');

  const approvedToday = historyApprovals.filter(i => i.status === 'approved' && i.created_date === today).length;
  const rejectedToday = historyApprovals.filter(i => i.status === 'cancelled' && i.created_date === today).length;

  const handleSelect = (item: any) => {
    setFormData(item);
    setVehicles(item.vehicles || []);
    setViewMode('form');
  };

  const isPending = formData.status === 'pending';

  const handleApprove = async () => {
    const unreviewed = vehicles.some(v => v.approved_status === 'Pending' || !v.approved_status);
    if (unreviewed) {
      Alert.error('ไม่สามารถอนุมัติได้', 'กรุณาตรวจสอบและเลือกอนุมัติหรือปฏิเสธรถทุกคันในรายการ');
      return;
    }
    const allRejected = vehicles.every(v => v.approved_status === 'Rejected');
    if (allRejected) {
      Alert.error('ไม่อนุมัติรถทุกคัน', 'หากปฏิเสธรถทั้งหมด กรุณาใช้ปุ่ม "ปฏิเสธรายการนี้" ด้านบนแทน');
      return;
    }

    const fromBranchName = branches.find(b => b.id === formData.from_branch_id || (b as any).branch_id === formData.from_branch_id)?.branch_name || '-';
    const toBranchName = branches.find(b => b.id === formData.to_branch_id || (b as any).branch_id === formData.to_branch_id)?.branch_name || '-';
    const fromWarehouseName = warehouses.find(w => w.id === formData.from_warehouse_id)?.warehouse_name || '-';
    const toWarehouseName = warehouses.find(w => w.id === formData.to_warehouse_id)?.warehouse_name || '-';

    const headerFields = [
      { label: 'เลขที่ใบโอนย้าย', value: formData.transfer_no || '-' },
      { label: 'วันที่โอนย้าย', value: formData.transfer_date || '-' },
      { label: 'ต้นทาง (สาขา / คลัง)', value: `${fromBranchName} / ${fromWarehouseName}` },
      { label: 'ปลายทาง (สาขา / คลัง)', value: `${toBranchName} / ${toWarehouseName}` },
      { label: 'ผู้ทำรายการ', value: formData.sender_staff_id || formData.created_by || '-' },
    ];

    const confirmVehicleList = vehicles.map(v => ({
      brand: v.brand,
      model_desc: v.model_desc || '-',
      chassis_no: v.chassis_no,
      engine_no: v.engine_no || '-',
      color: v.color,
      engine_size: v.engine_size,
      license_plate: v.license_plate || '-',
      location: toWarehouseName,
      remark: v.approved_status === 'Approved' ? '✅ อนุมัติโอนย้าย' : '❌ ปฏิเสธการโอนย้าย',
    }));

    // 🔍 Recheck confirmation modal matching /stock/receive design patterns
    const confirmResult = await showVehicleConfirmAlert({
      headerFields,
      vehicleList: confirmVehicleList,
      title: 'ตรวจสอบและยืนยันการอนุมัติโอนย้าย',
      headerTitle: 'อนุมัติการโอนย้ายสินค้า',
    });

    if (!confirmResult.isConfirmed) return;

    approveItem(formData.id, userName, vehicles);
    Alert.success('อนุมัติสำเร็จ');
    setViewMode('list');
  };

  const handleReject = () => setVoidModalOpen(true);

  const steps = [
    {
      id: 'select',
      title: 'เลือกรายการโอนย้าย',
      subtitle: statusFilter === 'pending' ? 'รออนุมัติ' : 'ประวัติการอนุมัติ',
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

  const filteredVehicles = React.useMemo(() => {
    let result = vehicles;
    if (vehicleFilters.searchTerm) {
      const term = vehicleFilters.searchTerm.toLowerCase();
      result = result.filter(v => 
        v.brand?.toLowerCase().includes(term) || 
        v.model_desc?.toLowerCase().includes(term) ||
        v.chassis_no?.toLowerCase().includes(term) ||
        v.engine_no?.toLowerCase().includes(term)
      );
    }
    if (vehicleFilters.numericFilters) {
      Object.entries(vehicleFilters.numericFilters).forEach(([key, filter]) => {
        result = result.filter(v => {
          let val = 0;
          if (key === 'cc') val = v.engine_size ? Number(v.engine_size) : 0;
          else if (key === 'year') val = v.manufacture_year ? Number(v.manufacture_year) : 0;

          if (filter.operator === 'gt') return val > filter.value;
          if (filter.operator === 'lt') return val < filter.value;
          if (filter.operator === 'eq') return val === filter.value;
          return true;
        });
      });
    }
    return result;
  }, [vehicles, vehicleFilters]);

  return (
    <StepFormLayout
      header={
        <StickyFormHeader
          title={viewMode === 'list' ? "รายการรออนุมัติโอนย้าย" : "อนุมัติการโอนย้ายรถ"} 
          icon={TbShieldCheck}
          onBack={viewMode === 'list' ? () => navigate('/stock/transfer') : () => setViewMode('list')}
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
        <div className="flex flex-col gap-2 w-full">
          {viewMode === 'form' && (
            <button 
              type="button"
              onClick={() => Alert.info('กำลังพิมพ์ใบอนุมัติ...', 'ระบบกำลังเตรียมไฟล์เพื่อดาวน์โหลด')}
              className="w-full flex items-center gap-3 p-3 text-left bg-zinc-50 hover:bg-purple-50 border border-zinc-100 hover:border-purple-200 text-zinc-700 hover:text-purple-700 rounded-xl transition-all"
            >
              <TbPrinter className="w-5 h-5 text-purple-500" />
              <BodyText as="span" className="text-[13px] font-medium">พิมพ์ใบอนุมัติ</BodyText>
            </button>
          )}
          {viewMode === 'list' && (
            <button
              type="button"
              onClick={handleMockSearch}
              className="w-full py-2.5 border border-dashed border-slate-300 rounded-xl text-[10px] font-bold text-slate-400 hover:text-primary-500 hover:border-primary-300 hover:bg-primary-50 transition-all uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer shadow-sm"
            >
              <TbClipboardList size={14} />
              ทดสอบด้วยข้อมูลจำลอง (Mock Data)
            </button>
          )}
        </div>
      }
    >
      {viewMode === 'list' ? (
        <div className="flex flex-col gap-6 pb-10 min-h-0 w-full relative z-10">
          
          <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between mb-2 px-2">
            <div>
              <div className="flex items-center gap-2">
                <SectionTitle as="h1" className="text-2xl font-bold text-gray-900">เลือกรายการอนุมัติโอนย้าย</SectionTitle>
                <BodyText as="span" className="px-2.5 py-0.5 rounded-full bg-primary-100 text-primary-700 text-xs font-medium">Transfer Approval</BodyText>
              </div>
              <BodyText as="p" className="mt-1 text-sm text-gray-500">ตรวจสอบและกรองเอกสารโอนย้ายทั้งหมดเพื่อดำเนินการอนุมัติ</BodyText>
            </div>
            <div className="flex items-center">
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="inline-flex items-center gap-2 rounded-xl bg-white px-3 py-2 text-sm font-semibold text-gray-700 shadow-sm border border-gray-200 hover:bg-gray-50 transition"
              >
                <TbRefresh className="h-4 w-4" />
                <BodyText as="span">รีเฟรชข้อมูล</BodyText>
              </button>
            </div>
          </header>

          <section aria-labelledby="approval-summary-heading" className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
              <div onClick={() => setStatusFilter('all')} className={`cursor-pointer transition-all ${statusFilter === 'all' ? 'opacity-100' : 'opacity-60 hover:opacity-100'}`}>
                <MetricCard icon={<TbBuildingWarehouse size={20} />} title="รายการโอนย้ายทั้งหมด" value={`${savedItems.length + 1} รายการ`} trend="รวมประวัติและคิวรอ" trendUp={true} />
              </div>
              <div onClick={() => setStatusFilter('pending')} className={`cursor-pointer transition-all ${statusFilter === 'pending' ? 'opacity-100' : 'opacity-60 hover:opacity-100'}`}>
                <MetricCard icon={<TbShieldCheck size={20} />} title="รายการรออนุมัติ" value={`${pendingApprovals.length} รายการ`} trend="รอตรวจสอบการโอนย้าย" trendUp={false} />
              </div>
              <div onClick={() => setStatusFilter('approved')} className={`cursor-pointer transition-all ${statusFilter === 'approved' ? 'opacity-100' : 'opacity-60 hover:opacity-100'}`}>
                <MetricCard icon={<TbCalendarSearch size={20} />} title="อนุมัติแล้ว" value={`${approvedToday} รายการ`} trend="โอนย้ายสำเร็จ" trendUp={true} />
              </div>
              <div onClick={() => setStatusFilter('cancelled')} className={`cursor-pointer transition-all ${statusFilter === 'cancelled' ? 'opacity-100' : 'opacity-60 hover:opacity-100'}`}>
                <MetricCard icon={<TbBan size={20} />} title="ปฏิเสธ/ยกเลิก" value={`${rejectedToday} รายการ`} trend="รายการที่ไม่ผ่านอนุมัติ" trendUp={false} />
              </div>
            </div>
          </section>

          <div className="flex flex-col gap-4">
            <FilterPanel
              filters={{ searchTerm, dateFrom, dateTo, branch: 'all', documentType: 'all', vehicleType: 'all', vehicleCondition: 'all', source: 'all', status: statusFilter as any, openForSale: 'all' }}
              onChange={(c) => { if (c.searchTerm !== undefined) setSearchTerm(c.searchTerm); if (c.status !== undefined) setStatusFilter(c.status); if (c.dateFrom !== undefined) setDateFrom(c.dateFrom); if (c.dateTo !== undefined) setDateTo(c.dateTo); }}
              onReset={() => { setSearchTerm(''); setStatusFilter('all'); setDateFrom(''); setDateTo(''); }}
              hideSource={true}
              hideOpenForSale={true}
              hideVehicleCondition={true}
              hideVehicleType={true}
              customDocumentOptions={['ใบโอนย้ายสต็อก']}
              customStatusOptions={[
                { value: 'all', label: 'ทั้งหมด' },
                { value: 'pending', label: 'รออนุมัติ' },
                { value: 'approved', label: 'อนุมัติแล้ว' },
                { value: 'cancelled', label: 'ปฏิเสธ/ยกเลิก' }
              ]}
              searchPlaceholder="ค้นหาเลขที่เอกสาร, รหัสสาขา..."
            />

            <div className="w-full">
              <DashboardMainTable<any>
                title="รายการประวัติโอนย้ายสต็อก"
                subtitle={`Total: ${statusFilter === 'all' ? savedItems.length + 1 : statusFilter === 'pending' ? pendingApprovals.length : historyApprovals.length} Documents`}
                icon={TbClipboardList}
                isWhiteHeader={true}
                columns={getColumns(branches, warehouses)}
                data={(statusFilter === 'all' ? [...pendingApprovals, ...historyApprovals] : statusFilter === 'pending' ? pendingApprovals : historyApprovals.filter(i => statusFilter === 'approved' ? i.status === 'approved' : i.status === 'cancelled')).filter(i => {
                  const matchSearch = i.transfer_no.toLowerCase().includes(searchTerm.toLowerCase());
                  const matchDateFrom = dateFrom ? i.transfer_date >= dateFrom : true;
                  const matchDateTo = dateTo ? i.transfer_date <= dateTo : true;
                  return matchSearch && matchDateFrom && matchDateTo;
                })}
                emptyMessage="ไม่มีรายการในขณะนี้"
                onRowClick={handleSelect}
                rowClassName={() => 'hover:bg-gray-50 cursor-pointer'}
              />
            </div>
          </div>

        </div>
      ) : (
        <div className="flex-1 min-h-0 bg-white rounded-xl shadow-sm border border-zinc-200 flex flex-col min-w-0 p-8 space-y-10">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 mb-2">
            <BodyText className="text-xs font-medium text-gray-400 uppercase tracking-widest mt-2">
              ตรวจสอบรายละเอียดเอกสารขออนุมัติ
            </BodyText>
            <div className="flex items-center gap-4 shrink-0">
              <StatusBadge status={formData.status} />
            </div>
          </div>

          <ApprovalReviewHeader formData={formData} branches={branches} warehouses={warehouses} />

          <div className="mt-8 flex flex-col gap-4">
            <FilterPanel 
              filters={vehicleFilters as SalesDashboardFilters}
              onChange={(newFilters) => setVehicleFilters(prev => ({ ...prev, ...newFilters }))}
              onReset={() => setVehicleFilters({})}
              searchPlaceholder="ค้นหายี่ห้อ, รุ่น, เลขตัวถัง, เลขเครื่อง..."
              hideSource hideOpenForSale hideVehicleCondition hideVehicleType hideBranch hideDocumentType hideStatus hideDate
              numericFilterConfig={[
                { key: 'cc', label: 'CC' },
                { key: 'year', label: 'ปีผลิต' },
              ]}
            />
            <DashboardMainTable
              title="รายการรถที่โอนย้ายในเอกสารฉบับนี้"
              icon={TbClipboardList}
              isWhiteHeader={true}
              columns={getVehiclesColumns(formData, vehicles, setVehicles)}
              data={filteredVehicles}
              keyExtractor={(item, idx) => item.id?.toString() || idx.toString()}
              emptyMessage="ไม่มีรายการรถ"
              containerClassName="bg-white rounded-xl border border-slate-200 shadow-sm"
              headerActions={
                <div className="px-3 py-1 bg-white rounded-lg border border-slate-200 shadow-sm">
                  <BodyText className="text-[11px] font-medium text-slate-500 uppercase tracking-widest">{vehicles.length} Units</BodyText>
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
