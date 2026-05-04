import { useState, useMemo } from 'react';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { TbBuildingWarehouse, TbFileDescription } from 'react-icons/tb';
import { useNavigate } from 'react-router-dom';
import { Alert } from '@/utils/sweetalert';

import { useStockBranch } from '../../stock-branch/hooks/useStockBranch';
import { useStockWarehouse } from '../../stock-warehouse/hooks/useStockWarehouse';
import { InquiryButton, LookupModal, ScrollToTop, StickyFormHeader, ActionSpeedDial } from '../../components';

import { useTransferForm } from '../hooks/useTransferForm';
import { useTransferVehicles } from '../hooks/useTransferVehicles';
import type { TransferWarehouseFormData, TransferWarehouseVehicle } from '../types';

import WarehouseTransferHeaderForm from '../components/WarehouseTransferHeaderForm';
import TransferVehicleSelection from '../components/TransferVehicleSelection';

const today = new Date().toISOString().split('T')[0] ?? '';

const emptyForm: TransferWarehouseFormData = {
  transfer_date: today, transfer_no: '',
  from_branch_id: 0, from_warehouse_id: 0, to_warehouse_id: 0,
  transfer_staff_id: '', remark: '',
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

const TransferWarehousePage = () => {
  const navigate = useNavigate();
  const auth = useAuth();
  const account = auth?.account;
  const userName = (account as any)?.display_name || (account as any)?.username || 'User';

  const { items: branches } = useStockBranch();
  const { items: warehouses } = useStockWarehouse();

  const [activeTab, setActiveTab] = useState<'header' | 'vehicles'>('header');

  const {
    formData, modals, setModal, handleInputChange, resetForm, confirmReset
  } = useTransferForm<TransferWarehouseFormData, any>(emptyForm, {
    branch: false, fromWarehouse: false, toWarehouse: false, staff: false
  });

  const {
    sourceVehicles, targetVehicles, filteredSource, selectedSourceIds, selectedTargetIds,
    searchTerm, setSearchTerm, toggleSource, toggleTarget, moveToTarget, moveToSource, resetSelection
  } = useTransferVehicles<TransferWarehouseVehicle>([
    { id: 101, brand: 'Honda', model_desc: 'PCX160 ABS', color: 'White-Blue', type_code: 'Standard', engine_size: '156.9', chassis_no: 'MLH-KF12-000101', condition: 'รถใหม่' },
    { id: 102, brand: 'Honda', model_desc: 'Wave 110i', color: 'Red-Black', type_code: 'Cast-Wheel', engine_size: '109.1', chassis_no: 'MLH-JA56-000202', condition: 'รถใหม่' },
    { id: 103, brand: 'Honda', model_desc: 'Giorno+', color: 'Yellow', type_code: 'ABS', engine_size: '124.8', chassis_no: 'MLH-GK01-000303', condition: 'มือสอง' },
  ]);

  const handleNew = (isQuickAction = false) => {
    const reset = () => {
      resetForm({ ...emptyForm, transfer_no: `TRW-${today.replace(/-/g, '').slice(2)}-001` });
      resetSelection([]);
      setActiveTab('header');
    };
    if (isQuickAction) reset();
    else confirmReset(reset);
  };

  const handleSubmit = () => {
    if (!formData.transfer_no || !formData.from_branch_id || !formData.from_warehouse_id || !formData.to_warehouse_id) {
      Alert.warning('ข้อมูลไม่ครบถ้วน', 'กรุณาระบุคลังต้นทางและปลายทางให้เรียบร้อย');
      return;
    }
    if (targetVehicles.length === 0) {
      Alert.warning('ยังไม่ได้เลือกรถ', 'กรุณาเลือกรถอย่างน้อย 1 คันเพื่อทำการโอน');
      return;
    }
    Alert.toast('บันทึกโอนคลังสำเร็จ', 'success');
    navigate('/stock/transfer');
  };

  const activeBranches = branches.filter(b => b.is_active);
  const branchWarehouses = warehouses.filter(w => w.is_active && (formData.from_branch_id === 0 || w.branch_id === formData.from_branch_id));

  return (
    <div className="relative min-h-0">
      <div className="flex flex-col h-full bg-white">
        <StickyFormHeader
          title="บันทึกการโอนย้ายสินค้าระหว่างคลัง" icon={TbBuildingWarehouse}
          breadcrumbs={[{ label: 'Stock' }, { label: 'Transfer' }, { label: 'Warehouse', active: true }]}
          onBack={() => navigate('/stock/transfer')} onSave={handleSubmit}
          onExit={() => navigate('/stock/transfer')} onNew={() => handleNew(false)}
          recorderName={formData.created_by || userName || '-'}
          recordDate={formatMetaDate(formData.created_date) || '-'}
          docNo={formData.transfer_no || '--'} docLabel="Transfer No." saveLabel="บันทึกการโอน"
          leftActions={<InquiryButton title="สอบถามการโอนย้ายคลัง" columns={[{ key: 'transfer_no', label: 'เลขที่โอน' }]} data={[]} onSelect={() => {}} />}
        />

        <div className="sticky top-[73px] z-40 flex border-b border-gray-100 bg-white px-8 pt-2 shrink-0 shadow-sm relative">
          <button onClick={() => setActiveTab('header')} className={`px-8 py-5 text-sm border-b-[3px] relative -mb-[px] ${activeTab === 'header' ? 'text-gray-950 border-orange-500 font-bold' : 'text-gray-400 font-bold hover:text-gray-600 border-transparent'}`}>
            <div className="flex items-center gap-3"><TbBuildingWarehouse size={20} className={activeTab === 'header' ? 'text-orange-500' : 'text-gray-300'} /> ข้อมูลการโอนย้าย </div>
          </button>
          <button onClick={() => setActiveTab('vehicles')} className={`px-8 py-5 text-sm border-b-[3px] relative -mb-[px] ${activeTab === 'vehicles' ? 'text-gray-950 border-orange-500 font-bold' : 'text-gray-400 font-bold hover:text-gray-600 border-transparent'}`}>
            <div className="flex items-center gap-3">
              <TbFileDescription size={20} className={activeTab === 'vehicles' ? 'text-orange-500' : 'text-gray-300'} /> เลือกรถที่จะโอน 
              {targetVehicles.length > 0 && <span className="bg-orange-500 text-white rounded-full text-[10px] w-5 h-5 flex items-center justify-center font-bold ml-2">{targetVehicles.length}</span>}
            </div>
          </button>
        </div>

        <div className="flex-1 min-h-0 overflow-auto bg-slate-50/30">
          {activeTab === 'header' ? (
            <WarehouseTransferHeaderForm
              formData={formData} handleInputChange={handleInputChange} setModal={setModal}
              activeBranches={activeBranches} branchWarehouses={branchWarehouses}
            />
          ) : (
            <TransferVehicleSelection
              sourceVehicles={filteredSource} targetVehicles={targetVehicles}
              selectedSourceIds={selectedSourceIds} selectedTargetIds={selectedTargetIds}
              searchTerm={searchTerm} onSearchChange={setSearchTerm}
              onToggleSource={toggleSource} onToggleTarget={toggleTarget}
              onMoveToTarget={moveToTarget} onMoveToSource={moveToSource}
              warehouses={warehouses}
            />
          )}
        </div>
      </div>
      <LookupModal open={modals.branch} title="เลือกสาขาที่โอน" data={activeBranches} columns={[{ key: 'branch_name', label: 'ชื่อสาขา' }]} onSelect={b => { handleInputChange('from_branch_id', b.id); setModal('branch', false); }} onClose={() => setModal('branch', false)} />
      <LookupModal open={modals.fromWarehouse} title="เลือกคลังต้นทาง" data={branchWarehouses} columns={[{ key: 'warehouse_name', label: 'ชื่อคลัง' }]} onSelect={w => { handleInputChange('from_warehouse_id', w.id); setModal('fromWarehouse', false); }} onClose={() => setModal('fromWarehouse', false)} />
      <LookupModal open={modals.toWarehouse} title="เลือกคลังปลายทาง" data={branchWarehouses} columns={[{ key: 'warehouse_name', label: 'ชื่อคลัง' }]} onSelect={w => { handleInputChange('to_warehouse_id', w.id); setModal('toWarehouse', false); }} onClose={() => setModal('toWarehouse', false)} />
      <LookupModal open={modals.staff} title="เข้าพนักงานผู้โอน" data={[{ id: 1, emp_code: 'ES001', name: 'นายสมชาย' }]} columns={[{ key: 'emp_code', label: 'รหัส' }, { key: 'name', label: 'ชื่อ' }]} onSelect={s => { handleInputChange('transfer_staff_id', `${s.emp_code} - ${s.name}`); setModal('staff', false); }} onClose={() => setModal('staff', false)} />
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

export default TransferWarehousePage;
