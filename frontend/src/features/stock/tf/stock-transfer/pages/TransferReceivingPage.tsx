import { usePresence } from '@/regionAPI/presence/hook';
import { LookupModal, InquiryButton, ScrollToTop, StepFormLayout, ColumnVisibilitySelector } from '@/components';
import StockStickyFormHeader from '@/features/stock/components/StockStickyFormHeader';
import { useState, useMemo, useEffect } from 'react';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { TbPackageImport, TbArrowsLeftRight } from 'react-icons/tb';
import { useNavigate } from 'react-router-dom';
import { Alert } from '@/utils/sweetalert';
import { useLeaveConfirmation } from '@/regionAPI/hooks/useLeaveConfirmation';
import { showVehicleConfirmAlert } from '@/utils/vehicleConfirmAlert.tsx';

import { useSetupBranch } from '@/features/parameters/setup-organization/branch/hooks/useSetupBranch';
import { useSetupWarehouse } from '@/regionAPI/st/st_warehouses/hook';

import type { ColumnDefinition  } from '@/components';
import { DataGrid } from '@/components';
import { FilterPanel } from '@/components/dashboard/FilterPanel';
import type { SalesDashboardFilters } from '@/features/sales/sales-dashboard/types';
import type { BranchItem, WarehouseItem } from '@/features/stock/types';

import { useTransferForm } from '../hooks/useTransferForm';
import { useStockTransfer } from '../hooks/useStockTransfer';
import type { TransferReceivingFormData, TransferReceivingVehicle, StockTransferItem } from '../types';

import ReceivingHeaderForm from '../components/ReceivingHeaderForm';
import { BodyText } from '@/components/data-display/Typography';
import { useSystemUsers } from '@/regionAPI/ac/users';

const today = new Date().toISOString().split('T')[0] ?? '';

const emptyForm: TransferReceivingFormData = {
  transfer_date: '', transfer_no: '', receive_date: today,
  dispatch_branch_id: 0, receiving_branch_id: 0, to_warehouse_id: 0,
  sender_staff_id: '', receiver_staff_id: '', approver_id: '',
  created_by: '', created_date: '',
};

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

const TransferReceivingPage = () => {
  
  
  const navigate = useNavigate();
  const auth = useAuth();
  const account = auth?.account;
  const userName = account 
    ? `${account.acc_fname || ''} ${account.acc_lname || ''}`.trim() || account.acc_user || 'User'
    : 'User';
  const { items: branches } = useSetupBranch();
  const { items: warehouses } = useSetupWarehouse();
  const { items: savedItems, receiveItem } = useStockTransfer();
  const { data: systemUsers, fetchUsers } = useSystemUsers();

  const formattedUsers = useMemo(() => {
    return (systemUsers || []).map(u => ({
      ...u,
      full_name: `${u.first_name || ''} ${u.last_name || ''}`.trim() || '-',
      department_desc: u.department_key || '-',
      branch_desc: u.branch_name || '-',
      company_desc: u.company_name || '-',
      role_desc: u.role_names || '-'
    }));
  }, [systemUsers]);

  const [vehicles, setVehicles] = useState<TransferReceivingVehicle[]>([]);
  const [vehicleFilters, setVehicleFilters] = useState<Partial<SalesDashboardFilters>>({});
  const [visibleColumnKeys, setVisibleColumnKeys] = useState<string[]>(['brand', 'model_desc', 'type_code', 'engine_size', 'chassis_no', 'engine_no', 'transfer_status', 'aging_days']);
  const {
    formData, setFormData, modals, setModal, handleInputChange, resetForm
  } = useTransferForm<TransferReceivingFormData, Record<string, boolean>>(emptyForm, {
    dispatchBranch: false, receiveBranch: false, warehouse: false, sender: false, receiver: false, transferNo: false
  });

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  // Set default receiver staff id from token if empty
  useEffect(() => {
    if (account && !formData.receiver_staff_id) {
      setFormData(prev => ({
        ...prev,
        receiver_staff_id: `${account.acc_user || ''} - ${account.acc_fname || ''} ${account.acc_lname || ''}`.trim()
      }));
    }
  }, [account, formData.receiver_staff_id, setFormData]);
  
  const _presenceAuth = useAuth();
  const _presenceAccount = _presenceAuth?.account;
  const _presenceUserName = _presenceAccount ? `${_presenceAccount.acc_fname || ''} ${_presenceAccount.acc_lname || ''}`.trim() || _presenceAccount.acc_user || 'User' : 'User';
  
  // @ts-expect-error ignore for now
  const _fd = typeof formData !== 'undefined' ? formData : (typeof form !== 'undefined' ? form : null);
  const _presenceDocId = _fd ? (_fd.transfer_no || _fd.receive_id || _fd.recall_no || _fd.id || 'new-document') : 'new-document';

  const { users: activeUsers, myId: presenceMyId } = usePresence(
    _presenceUserName,
    _presenceDocId,
    _presenceAccount?.branch_name || 'Sunshine',
    _presenceAccount?.department || 'ไม่ระบุแผนก'
  );


  

  const { handleGoBack } = useLeaveConfirmation({
    shouldConfirm: Boolean(formData.transfer_no),
    onConfirmLeave: () => {
      resetForm();
      setVehicles([]);
    },
    backUrl: '/stock/transfer'
  });

  const handleSubmit = async () => {
    if (!formData.transfer_no || !formData.receive_date) {
      Alert.warning('ข้อมูลไม่ครบ', 'กรุณาระบุเลขที่โอนและวันที่รับรถให้เรียบร้อย');
      return;
    }

    const fromBranchName = branches.find(b => b.id === formData.dispatch_branch_id || (b as any).branch_id === formData.dispatch_branch_id)?.branch_name || '-';
    const toBranchName = branches.find(b => b.id === formData.receiving_branch_id || (b as any).branch_id === formData.receiving_branch_id)?.branch_name || '-';
    const toWarehouseName = warehouses.find(w => w.id === formData.to_warehouse_id)?.warehouse_name || '-';

    const headerFields = [
      { label: 'เลขที่ใบโอนย้าย', value: formData.transfer_no || '-' },
      { label: 'วันที่ส่งโอน', value: formData.transfer_date || '-' },
      { label: 'วันที่รับเข้าคลัง', value: formData.receive_date || '-' },
      { label: 'ต้นทาง (สาขา)', value: fromBranchName },
      { label: 'ปลายทาง (สาขา / คลัง)', value: `${toBranchName} / ${toWarehouseName}` },
      { label: 'พนักงานผู้รับโอน', value: formData.receiver_staff_id || '-' },
    ];

    const confirmVehicleList = vehicles.map(v => ({
      brand: v.brand,
      model_desc: v.model_desc || '-',
      chassis_no: v.chassis_no,
      engine_no: v.engine_no || '-',
      color: v.color,
      engine_size: v.engine_size,
      license_plate: '-',
      location: toWarehouseName,
      remark: 'พร้อมรับเข้าสต็อก',
    }));

    // 🔍 Recheck confirmation modal matching /stock/receive design patterns
    const confirmResult = await showVehicleConfirmAlert({
      headerFields,
      vehicleList: confirmVehicleList,
      title: 'ตรวจสอบและยืนยันการรับโอนย้าย',
      headerTitle: 'รับสินค้าโอนย้ายเข้าคลัง',
    }) as any;

    if (!confirmResult.isConfirmed) return;

    const transferDoc = savedItems.find(i => i.transfer_no === formData.transfer_no);
    if (transferDoc) {
      await receiveItem(transferDoc.id, formData.receiver_staff_id, formData.receive_date);
    }

    Alert.success('บันทึกรับโอนย้ายสำเร็จ');
    navigate('/stock/transfer');
  };

  const activeBranches = (branches || []).filter((b: BranchItem) => b.is_active);
  const activeWarehouses = (warehouses || []).filter((w: WarehouseItem) => w.is_active);
  const filteredWarehouses = activeWarehouses.filter((w: WarehouseItem) => w.branch_id === formData.receiving_branch_id);

  const inquiryData = useMemo(() => {
    const isHQ = auth?.account?.role === 'admin' || auth?.account?.role === 'hq';
    return savedItems.filter(i => {
      if (isHQ) return true;
      return i.to_branch_id === auth?.account?.branch_id || i.from_branch_id === auth?.account?.branch_id;
    }).map(item => ({
      ...item,
      from_branch_name: (branches || []).find((b: BranchItem) => b.branch_id === item.from_branch_id || b.id === item.from_branch_id)?.branch_name || '-',
      to_branch_name: (branches || []).find((b: BranchItem) => b.branch_id === item.to_branch_id || b.id === item.to_branch_id)?.branch_name || '-'
    }));
  }, [savedItems, branches, auth]);

  const pendingTransferData = useMemo(() => {
    const isHQ = auth?.account?.role === 'admin' || auth?.account?.role === 'hq';
    return savedItems.filter(i => {
      if (i.status !== 'approved') return false;
      if (isHQ) return true;
      return i.to_branch_id === auth?.account?.branch_id;
    }).map(item => ({
      ...item,
      from_branch_name: (branches || []).find((b: BranchItem) => b.branch_id === item.from_branch_id || b.id === item.from_branch_id)?.branch_name || '-',
      to_branch_name: (branches || []).find((b: BranchItem) => b.branch_id === item.to_branch_id || b.id === item.to_branch_id)?.branch_name || '-'
    }));
  }, [savedItems, branches, auth]);

  const agingBadge = (days: number) => {
    if (days > 180) return <BodyText as="span" className="px-3 py-1 rounded-full text-[10px] font-medium bg-gray-50 text-gray-400 border border-gray-200 uppercase tracking-widest leading-none">DEAD STOCK ({days} วัน)</BodyText>;
    if (days > 90) return <BodyText as="span" className="px-3 py-1 rounded-full text-[10px] font-medium bg-primary-50 text-primary-600 border border-primary-200 uppercase tracking-widest leading-none">{days} วัน</BodyText>;
    return <BodyText as="span" className="px-3 py-1 rounded-full text-[10px] font-medium bg-gray-50 text-gray-500 border border-gray-100 uppercase tracking-widest leading-none">{days} วัน</BodyText>;
  };

  const vehiclesColumns: ColumnDefinition<TransferReceivingVehicle>[] = [
  {
    header: 'ลำดับ',
    align: 'center',
    width: '50px',
    render: (_, i) => <BodyText className="text-xs font-medium text-slate-400">{i + 1}</BodyText>
  },
  {
    key: 'brand',
    header: 'ยี่ห้อ',
    render: (v) => <BodyText className="text-sm font-medium text-slate-800 uppercase tracking-tight leading-none">{v.brand}</BodyText>
  },
  {
    key: 'model_desc',
    header: 'รุ่น',
    render: (v) => (
      <div className="flex flex-col">
        <BodyText className="text-sm font-medium text-slate-800 mb-0.5">{v.model_desc}</BodyText>
        <BodyText className="text-[11px] font-medium text-slate-500 uppercase tracking-widest">{v.color}</BodyText>
      </div>
    )
  },
  {
    key: 'type_code',
    header: 'แบบ',
    render: (v) => <BodyText className="text-sm font-medium text-primary-600 uppercase tracking-widest">{(v as any).type_code || '-'}</BodyText>
  },
  {
    key: 'engine_size',
    header: 'CC',
    align: 'center',
    render: (v) => <BodyText className="text-sm font-medium text-slate-500 tabular-nums">{v.engine_size ? `${v.engine_size} CC` : '-'}</BodyText>
  },
  {
    key: 'chassis_no',
    header: 'เลขตัวถัง',
    render: (v) => <BodyText className="text-sm font-medium text-slate-700 tracking-tight">{v.chassis_no}</BodyText>
  },
  {
    key: 'engine_no',
    header: 'เลขเครื่อง',
    render: (v) => <BodyText className="text-sm font-medium text-slate-500 tracking-tight">{v.engine_no || '-'}</BodyText>
  },
  {
    key: 'transfer_status',
    header: 'สถานะโอนย้าย',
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
    key: 'aging_days',
    header: 'จำนวนวันที่อยู่ในสต๊อค',
    align: 'center',
    render: (v) => agingBadge(v.aging_days || 0)
  }
];



  const filteredVehicles = useMemo(() => {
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
          else if (key === 'year') val = (v as any).manufacture_year ? Number((v as any).manufacture_year) : 0;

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
    <div className="relative min-h-0 bg-slate-50/50">
    <StepFormLayout
      header={
        <StockStickyFormHeader topOffset="top-0" onCancel={handleGoBack} activeUsers={activeUsers} myPresenceId={presenceMyId} newLabel="เพิ่มรายการใหม่" onNew={() => window.location.reload()} onVoid={() => Alert.info('Coming Soon', 'ระบบยกเลิกกำลังพัฒนา')} voidLabel="ยกเลิกเอกสาร"
          title="บันทึกรับเข้าสินค้าจากการโอนย้ายระหว่างสาขา" icon={TbPackageImport}
          onBack={handleGoBack}
          onSave={() => handleSubmit()}
          recorderName={formData.created_by || userName || '-'}
          recordDate={formatMetaDate(formData.created_date) || '-'}
          docNo={formData.transfer_no || '--'}
          docLabel="Transfer No."
          saveLabel="บันทึกรับเข้า"
          leftActions={
            <div className="flex items-center gap-2">
              <InquiryButton 
                title="สอบถามการโอนย้าย (ส่วนกลาง)" 
                columns={[
                  { key: 'transfer_no', label: 'เลขที่โอน' },
                  { key: 'from_branch_name', label: 'โอนจาก' },
                  { key: 'to_branch_name', label: 'โอนไป' },
                  { key: 'status', label: 'สถานะ' }
                ]} 
                data={inquiryData} 
                onSelect={(item: StockTransferItem) => {
                setFormData({
                  ...formData,
                  transfer_no: item.transfer_no,
                  transfer_date: item.transfer_date,
                  dispatch_branch_id: item.from_branch_id,
                  receiving_branch_id: item.to_branch_id || 0,
                  sender_staff_id: item.transfer_staff_id,
                  approver_id: item.approver_id || '',
                  remark: item.remark
                });
                setVehicles(item.vehicles.filter(v => v.approved_status !== 'Rejected').map(v => ({
                  id: v.id,
                  chassis_no: v.chassis_no,
                  brand: v.brand,
                  model_name: v.model_name || v.model || v.model_desc || '-',
                  model_desc: v.model || v.model_desc,
                  color: v.color,
                  engine_size: v.engine_size?.toString() || (v as any).cc?.toString(),
                  type_code: v.type_code || (v as any).type,
                  engine_no: v.engine_no,
                  condition: v.condition || 'รถใหม่',
                  aging_days: 0,
                  transfer_status: 'PS'
                })));
              }} 
            />
            </div>
          }
        />
      }
    >
      <div className="flex-1 bg-white rounded-xl shadow-sm border border-zinc-200 flex flex-col min-w-0 relative">
        <div className="px-6 py-4 bg-white border-b border-zinc-100 rounded-t-xl flex items-center justify-end">
          <div className="flex items-center gap-2">
            <button 
              type="button"
              onClick={() => Alert.info('กำลังพิมพ์ใบรับรถ...', 'ระบบกำลังเตรียมไฟล์เพื่อดาวน์โหลด')}
              className="flex items-center gap-2 px-3 py-1.5 bg-white border border-zinc-200 hover:border-indigo-200 text-zinc-700 hover:text-indigo-700 rounded-lg shadow-sm transition-all text-sm font-medium shrink-0"
            >
              <TbArrowsLeftRight className="w-4 h-4 text-indigo-500" />
              พิมพ์ใบรับรถ
            </button>
            <button 
              type="button"
              onClick={() => Alert.info('กำลังพิมพ์ใบโอนย้าย...', 'ระบบกำลังเตรียมไฟล์เพื่อดาวน์โหลด')}
              className="flex items-center gap-2 px-3 py-1.5 bg-white border border-zinc-200 hover:border-indigo-200 text-zinc-700 hover:text-indigo-700 rounded-lg shadow-sm transition-all text-sm font-medium shrink-0"
            >
              <TbArrowsLeftRight className="w-4 h-4 text-indigo-500" />
              พิมพ์ใบโอนย้าย
            </button>
          </div>
        </div>

        <div className="p-6 space-y-8">
          <ReceivingHeaderForm
            formData={formData} handleInputChange={handleInputChange} setModal={setModal}
            activeBranches={activeBranches} activeWarehouses={filteredWarehouses}
          />

          <div className="pt-4 border-t border-gray-100 flex flex-col gap-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="flex flex-col sm:flex-row gap-4 items-end sm:items-center justify-between">
              <div className="flex-1 w-full sm:w-auto">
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
              </div>
              <div className="shrink-0 flex items-center justify-end w-full sm:w-auto">
                <ColumnVisibilitySelector 
                  columns={vehiclesColumns.filter(c => c.key).map(c => ({ key: c.key as string, header: c.header }))} 
                  visibleKeys={visibleColumnKeys} 
                  onChange={setVisibleColumnKeys} 
                />
              </div>
            </div>
            <div className="overflow-x-auto rounded-xl border border-slate-200">
              <DataGrid
                columns={vehiclesColumns.filter(c => !c.key || visibleColumnKeys.includes(c.key as string)) as any}
                data={filteredVehicles}
                rowClassName={() => 'hover:bg-slate-50 transition-colors'}
                emptyMessage={
                  <div className="flex flex-col items-center justify-center py-12 px-4 text-center bg-slate-50/50">
                    <div className="w-16 h-16 bg-slate-100 rounded-2xl flex items-center justify-center mb-4 border border-slate-200 shadow-sm">
                      <svg className="text-2xl text-slate-400 w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" /></svg>
                    </div>
                    <BodyText className="text-sm font-bold text-slate-700 mb-1">ยังไม่มีรายการรถ</BodyText>
                    <BodyText className="text-xs text-slate-500">กรุณาเลือกใบโอนที่รอรับเข้าเพื่อดึงข้อมูลรถ</BodyText>
                  </div>
                }
              />
            </div>
          </div>
        </div>
      </div>
      <LookupModal open={!!modals.transferNo} title="เลือกใบโอนที่รอรับเข้า" data={pendingTransferData} columns={[{ key: 'transfer_no', label: 'เลขที่โอน' }, { key: 'from_branch_name', label: 'สาขาต้นทาง' }]} onSelect={(item: StockTransferItem) => {
        setFormData({
          ...formData,
          transfer_no: item.transfer_no,
          transfer_date: item.transfer_date,
          dispatch_branch_id: item.from_branch_id,
          receiving_branch_id: item.to_branch_id || 0,
          sender_staff_id: item.transfer_staff_id,
          approver_id: item.approver_id || '',
          remark: item.remark
        });
        setVehicles(item.vehicles.filter(v => v.approved_status !== 'Rejected').map(v => ({
          id: v.id,
          chassis_no: v.chassis_no,
          brand: v.brand,
          model_name: v.model_name || v.model || v.model_desc || '-',
          model_desc: v.model || v.model_desc,
          color: v.color,
          engine_size: v.engine_size?.toString() || (v as any).cc?.toString(),
          type_code: v.type_code || (v as any).type,
          engine_no: v.engine_no,
          condition: v.condition || 'รถใหม่',
          aging_days: 0,
          transfer_status: 'PS'
        })));
        setModal('transferNo', false);
      }} onClose={() => setModal('transferNo', false)} />
      <LookupModal open={!!modals.dispatchBranch} title="สาขาต้นทาง" data={activeBranches} columns={[{ key: 'branch_name', label: 'ชื่อสาขา' }]} onSelect={b => { handleInputChange('dispatch_branch_id', b.id); setModal('dispatchBranch', false); }} onClose={() => setModal('dispatchBranch', false)} />
      <LookupModal open={!!modals.receiveBranch} title="สาขารับงาน" data={activeBranches} columns={[{ key: 'branch_name', label: 'ชื่อสาขา' }]} onSelect={b => { handleInputChange('receiving_branch_id', b.id); setModal('receiveBranch', false); }} onClose={() => setModal('receiveBranch', false)} />
      <LookupModal open={!!modals.warehouse} title="คลังสินค้า" data={filteredWarehouses} columns={[{ key: 'warehouse_name', label: 'ชื่อคลัง' }]} onSelect={w => { handleInputChange('to_warehouse_id', w.id); setModal('warehouse', false); }} onClose={() => setModal('warehouse', false)} />
      <LookupModal open={!!modals.sender} title="เจ้าหน้าที่ส่งโอน" data={formattedUsers} columns={[{ key: 'username', label: 'รหัสพนักงาน' }, { key: 'full_name', label: 'ชื่อ-นามสกุล' }, { key: 'department_desc', label: 'แผนก' }, { key: 'branch_desc', label: 'สาขา' }, { key: 'company_desc', label: 'บริษัท' }, { key: 'role_desc', label: 'สิทธิ์' }]} onSelect={s => { handleInputChange('sender_staff_id', `${s.username} - ${s.full_name}`); setModal('sender', false); }} onClose={() => setModal('sender', false)} />
      <LookupModal open={!!modals.receiver} title="พนักงานรับของ" data={formattedUsers} columns={[{ key: 'username', label: 'รหัสพนักงาน' }, { key: 'full_name', label: 'ชื่อ-นามสกุล' }, { key: 'department_desc', label: 'แผนก' }, { key: 'branch_desc', label: 'สาขา' }, { key: 'company_desc', label: 'บริษัท' }, { key: 'role_desc', label: 'สิทธิ์' }]} onSelect={s => { handleInputChange('receiver_staff_id', `${s.username} - ${s.full_name}`); setModal('receiver', false); }} onClose={() => setModal('receiver', false)} />
      <ScrollToTop />
    </StepFormLayout>
    </div>
  );
};

export default TransferReceivingPage;
