import { useState, useMemo } from 'react';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { TbPackageImport, TbFileDescription, TbTrash } from 'react-icons/tb';
import { useNavigate } from 'react-router-dom';
import { Alert } from '@/utils/sweetalert';

import { useSetupBranch } from '@/features/parameters/setup-organization/branch/hooks/useSetupBranch';
import { useSetupWarehouse } from '@/features/parameters/setup-organization/warehouse/hooks/useSetupWarehouse';
import { LookupModal, InquiryButton } from '@/components/forms';
import { ScrollToTop, StickyFormHeader } from '@/components/layout';
import { ActionSpeedDial } from '@/components/navigation';
import { DashboardMainTable } from '@/components/data-display';
import type { ColumnDefinition } from '@/components/DashboardMainTable';
import type { BranchItem } from '@/features/parameters/setup-organization/branch/types';
import type { WarehouseItem } from '@/features/parameters/setup-organization/warehouse/types';

import { useTransferForm } from '../hooks/useTransferForm';
import { useStockTransfer } from '../hooks/useStockTransfer';
import type { TransferReceivingFormData, TransferReceivingVehicle, StockTransferItem } from '../types';

import ReceivingHeaderForm from '../components/ReceivingHeaderForm';

const today = new Date().toISOString().split('T')[0] ?? '';

const emptyForm: TransferReceivingFormData = {
  transfer_date: '', transfer_no: '', receive_date: today,
  from_branch_id: 0, to_branch_id: 0, to_warehouse_id: 0,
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

  const [activeTab, setActiveTab] = useState<'header' | 'vehicles'>('header');
  const [vehicles, setVehicles] = useState<TransferReceivingVehicle[]>([]);

  const {
    formData, setFormData, modals, setModal, handleInputChange, resetForm, confirmReset
  } = useTransferForm<TransferReceivingFormData, Record<string, boolean>>(emptyForm, {
    dispatchBranch: false, receiveBranch: false, warehouse: false, sender: false, receiver: false
  });

  const handleNew = () => {
    confirmReset(() => {
      resetForm();
      setVehicles([]);
      setActiveTab('header');
    });
  };

  const handleDelete = (id: number) => {
    setVehicles(prev => prev.filter(v => v.id !== id));
  };

  const handleSubmit = async () => {
    if (!formData.transfer_no || !formData.receive_date) {
      Alert.warning('ข้อมูลไม่ครบ', 'กรุณาระบุเลขที่โอนและวันที่รับรถให้เรียบร้อย');
      return;
    }

    const transferDoc = savedItems.find(i => i.transfer_no === formData.transfer_no);
    if (transferDoc) {
      await receiveItem(transferDoc.id, formData.receiver_staff_id, formData.receive_date);
    }

    Alert.success('บันทึกรับโอนย้ายสำเร็จ');
    navigate('/stock/transfer');
  };

  const activeBranches = (branches || []).filter((b: BranchItem) => b.is_active);
  const activeWarehouses = (warehouses || []).filter((w: WarehouseItem) => w.is_active);
  const filteredWarehouses = activeWarehouses.filter((w: WarehouseItem) => w.branch_id === formData.to_branch_id);

  const inquiryData = useMemo(() => {
    return savedItems.filter(i => i.status === 'approved').map(item => ({
      ...item,
      from_branch_name: (branches || []).find((b: BranchItem) => b.branch_id === item.from_branch_id || b.id === item.from_branch_id)?.branch_name || '-',
      to_branch_name: (branches || []).find((b: BranchItem) => b.branch_id === item.to_branch_id || b.id === item.to_branch_id)?.branch_name || '-'
    }));
  }, [savedItems, branches]);

  const agingBadge = (days: number) => {
    if (days > 180) return <span className="px-3 py-1 rounded-full text-[10px] font-bold bg-gray-50 text-gray-400 border border-gray-200 uppercase tracking-widest leading-none">DEAD STOCK ({days} วัน)</span>;
    if (days > 90) return <span className="px-3 py-1 rounded-full text-[10px] font-bold bg-orange-50 text-orange-600 border border-orange-200 uppercase tracking-widest leading-none">{days} วัน</span>;
    return <span className="px-3 py-1 rounded-full text-[10px] font-bold bg-gray-50 text-gray-500 border border-gray-100 uppercase tracking-widest leading-none">{days} วัน</span>;
  };

  const vehiclesColumns: ColumnDefinition<TransferReceivingVehicle>[] = [
    {
      header: 'เลขตัวถัง (VIN)',
      render: (v) => (
        <div className="flex flex-col">
          <span className="text-base font-bold text-orange-600 tracking-tight">{v.chassis_no}</span>
          <span className="px-3 py-1 rounded-md text-sm font-semibold bg-emerald-50 text-emerald-600 border border-emerald-100 uppercase tracking-tighter w-fit mt-1">พร้อมขาย 1 คัน</span>
        </div>
      )
    },
    {
      header: 'รุ่น / ยี่ห้อ',
      render: (v) => (
        <div>
          <div className="font-bold text-gray-900 uppercase tracking-tight leading-none mb-1 text-sm">{v.brand}</div>
          <div className="text-sm font-semibold text-gray-500">{v.model_desc}</div>
        </div>
      )
    },
    {
      header: 'สเปก / สี',
      render: (v) => (
        <div>
          <div className="text-[11px] font-bold text-gray-400 uppercase tracking-widest mb-0.5">{v.type_code}</div>
          <div className="text-sm font-bold text-gray-800">{v.color}</div>
        </div>
      )
    },
    {
      header: 'ขนาดเครื่อง',
      render: (v) => <span className="text-sm font-bold text-gray-900 tabular-nums">{v.engine_size} CC</span>
    },
    {
      header: 'เลขเครื่อง',
      render: (v) => <span className="text-sm font-bold text-gray-500">{v.engine_no || '-'}</span>
    },
    {
      header: 'สถานะโอน',
      align: 'center',
      render: (v) => <span className="px-3 py-1 bg-gray-950 text-orange-500 rounded-lg text-[11px] font-bold border border-gray-800 uppercase tracking-widest shadow-lg">{v.transfer_status || 'PS'}</span>
    },
    {
      header: 'อายุ',
      align: 'center',
      render: (v) => agingBadge(v.aging_days || 0)
    }
  ];

  return (
    <div className="relative min-h-0">
      <div className="flex flex-col h-full bg-white">
        <StickyFormHeader
          title="บันทึกรับเข้าสินค้าจากการโอนย้าย" icon={TbPackageImport}
          breadcrumbs={[{ label: 'Stock' }, { label: 'Transfer' }, { label: 'Receiving', active: true }]}
          onBack={() => navigate('/stock/transfer')} onSave={handleSubmit}
          onExit={() => navigate('/stock/transfer')} onNew={handleNew}
          recorderName={formData.created_by || userName || '-'}
          recordDate={formatMetaDate(formData.created_date) || '-'}
          saveLabel="บันทึกรับรถโอน"
          leftActions={
            <InquiryButton 
              title="สอบถามใบโอนย้าย" 
              columns={[
                { key: 'transfer_no', label: 'เลขที่โอน' },
                { key: 'from_branch_name', label: 'จากสาขา' },
                { key: 'to_branch_name', label: 'ไปสาขา' }
              ]} 
              data={inquiryData} 
              onSelect={(item: StockTransferItem) => {
                setFormData({
                  ...formData,
                  transfer_no: item.transfer_no,
                  transfer_date: item.transfer_date,
                  from_branch_id: item.from_branch_id,
                  to_branch_id: item.to_branch_id || 0,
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
          }
        />

        <div className="sticky top-[73px] z-40 flex border-b border-gray-100 bg-white px-8 pt-2 shrink-0 shadow-sm">
          <button onClick={() => setActiveTab('header')} className={`px-8 py-5 text-sm border-b-[3px] relative -mb-[px] ${activeTab === 'header' ? 'text-gray-950 border-orange-500 font-bold' : 'text-gray-400 font-bold hover:text-gray-600 border-transparent'}`}>
            <div className="flex items-center gap-3"><TbPackageImport size={20} className={activeTab === 'header' ? 'text-orange-500' : 'text-gray-300'} /> ข้อมูลส่ง/รับโอน </div>
          </button>
          <button onClick={() => setActiveTab('vehicles')} className={`px-8 py-5 text-sm border-b-[3px] relative -mb-[px] ${activeTab === 'vehicles' ? 'text-gray-950 border-orange-500 font-bold' : 'text-gray-400 font-bold hover:text-gray-600 border-transparent'}`}>
            <div className="flex items-center gap-3">
              <TbFileDescription size={20} className={activeTab === 'vehicles' ? 'text-orange-500' : 'text-gray-300'} /> รายการสินค้าที่ได้รับ 
              {vehicles.length > 0 && <span className="bg-orange-500 text-white rounded-full text-[10px] w-5 h-5 flex items-center justify-center font-bold ml-2">{vehicles.length}</span>}
            </div>
          </button>
        </div>

        <div className="flex-1 min-h-0 bg-gray-50/30 overflow-auto">
          {activeTab === 'header' ? (
            <ReceivingHeaderForm
              formData={formData} handleInputChange={handleInputChange} setModal={setModal}
              activeBranches={activeBranches} activeWarehouses={filteredWarehouses}
              userName={userName}
            />
          ) : (
            <div className="p-8 w-full">
              <DashboardMainTable<TransferReceivingVehicle>
                title="รายการสินค้าที่ตรวจสอบและรับเข้า"
                icon={TbPackageImport}
                columns={vehiclesColumns}
                data={vehicles}
                emptyMessage="-- ไม่พบข้อมูลรถที่จะรับเข้า --"
                headerActions={
                  <div className="flex items-center gap-4">
                    <span className="text-xs font-bold text-orange-500 mt-0.5 uppercase tracking-widest leading-none bg-orange-50 px-3 py-1 rounded-md">สถานะ: พร้อมเข้าคลังสินค้า</span>
                    <span className="text-sm font-bold bg-orange-500/10 text-orange-500 px-5 py-2.5 rounded-full border border-orange-500/20 uppercase tracking-widest leading-none">Total: {vehicles.length} Units</span>
                  </div>
                }
                footer={
                  <div className="bg-gray-50/80 px-10 py-6 border-t border-gray-100 flex items-center justify-between w-full">
                    <span className="text-xs font-bold text-gray-400 uppercase tracking-widest leading-none">พนักงานรับของ: <span className="text-gray-900">{formData.receiver_staff_id || 'ยังไม่ระบุ'}</span></span>
                    <span className="text-xl font-bold text-orange-600 tracking-tighter uppercase leading-none">{vehicles.length} Units <span className="text-xs tracking-widest ml-1">Confirmed</span></span>
                  </div>
                }
              />
            </div>
          )}
        </div>
      </div>
      <LookupModal open={!!modals.dispatchBranch} title="สาขาต้นทาง" data={activeBranches} columns={[{ key: 'branch_name', label: 'ชื่อสาขา' }]} onSelect={b => { handleInputChange('from_branch_id', b.id); setModal('dispatchBranch', false); }} onClose={() => setModal('dispatchBranch', false)} />
      <LookupModal open={!!modals.receiveBranch} title="สาขารับงาน" data={activeBranches} columns={[{ key: 'branch_name', label: 'ชื่อสาขา' }]} onSelect={b => { handleInputChange('to_branch_id', b.id); setModal('receiveBranch', false); }} onClose={() => setModal('receiveBranch', false)} />
      <LookupModal open={!!modals.warehouse} title="คลังสินค้า" data={filteredWarehouses} columns={[{ key: 'warehouse_name', label: 'ชื่อคลัง' }]} onSelect={w => { handleInputChange('to_warehouse_id', w.id); setModal('warehouse', false); }} onClose={() => setModal('warehouse', false)} />
      <LookupModal open={!!modals.sender} title="เจ้าหน้าที่ส่งโอน" data={[{ id: 1, emp_code: 'S01', name: 'นายมานะ' }]} columns={[{ key: 'emp_code', label: 'รหัส' }, { key: 'name', label: 'ชื่อ' }]} onSelect={s => { handleInputChange('sender_staff_id', `${s.emp_code} - ${s.name}`); setModal('sender', false); }} onClose={() => setModal('sender', false)} />
      <LookupModal open={!!modals.receiver} title="พนักงานรับของ" data={[{ id: 1, emp_code: 'R01', name: 'นายปิติ' }]} columns={[{ key: 'emp_code', label: 'รหัส' }, { key: 'name', label: 'ชื่อ' }]} onSelect={s => { handleInputChange('receiver_staff_id', `${s.emp_code} - ${s.name}`); setModal('receiver', false); }} onClose={() => setModal('receiver', false)} />
      <ScrollToTop />
      <ActionSpeedDial 
        actions={['transfer_form']} 
        onAction={(action) => {
          if (action === 'transfer_form') {
            Alert.info('กำลังพิมพ์ใบโอนย้าย...', 'ระบบกำลังเตรียมไฟล์เพื่อดาวน์โหลด');
          }
        }} 
      />
    </div>
  );
};

export default TransferReceivingPage;
