import { useState, useMemo, useEffect } from 'react';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { TbBuildingWarehouse, TbFileDescription } from 'react-icons/tb';
import { useNavigate } from 'react-router-dom';
import { Alert } from '@/utils/sweetalert';

import { useSetupBranch } from '@/features/parameters/setup-organization/branch/hooks/useSetupBranch';
import { useSetupWarehouse } from '@/features/parameters/setup-organization/warehouse/hooks/useSetupWarehouse';
import { useDocumentGenerator } from '@/features/parameters/setup-number/hooks/useDocumentGenerator';
import type { BranchItem, WarehouseItem } from '@/features/stock/types';
import { InquiryButton, LookupModal, ScrollToTop, StickyFormHeader, ActionSpeedDial } from '@/features/stock/components';

import { useTransferForm } from '../hooks/useTransferForm';
import { useTransferVehicles } from '../hooks/useTransferVehicles';
import { useStockTransfer } from '../hooks/useStockTransfer';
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

const MASTER_VEHICLES: TransferWarehouseVehicle[] = [
  { id: 101, brand: 'Honda', model_desc: 'PCX 160cc', color: 'WHITE-GOLD', type_code: 'Standard', engine_size: '160', chassis_no: 'MLH-KF12-000101', condition: 'รถใหม่', from_warehouse_id: 1, transfer_status: 'PS' },
  { id: 102, brand: 'Honda', model_desc: 'Wave 125i', color: 'BLUE/BLACK', type_code: 'Cast wheel', engine_size: '125', chassis_no: 'MLH-JA56-000202', condition: 'รถใหม่', from_warehouse_id: 1, transfer_status: 'PS' },
  { id: 103, brand: 'Honda', model_desc: 'Giorno+', color: 'YELLOW', type_code: 'ABS', engine_size: '125', chassis_no: 'MLH-GK01-000303', condition: 'มือสอง', from_warehouse_id: 1, transfer_status: 'PS' },
  { id: 104, brand: 'Honda', model_desc: 'ADV 160', color: 'RED', type_code: 'ABS', engine_size: '160', chassis_no: 'MLH-ADV66-000999', condition: 'รถใหม่', from_warehouse_id: 2, transfer_status: 'PS' },
];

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
  const userName = account 
    ? `${account.acc_fname || ''} ${account.acc_lname || ''}`.trim() || account.acc_user || 'User'
    : 'User';

  const { items: branches } = useStockBranch();
  const { items: warehouses } = useStockWarehouse();
  const { items: savedItems, addItem } = useStockTransfer();
  const { generateDocumentNumber } = useDocumentGenerator();

  const [activeTab, setActiveTab] = useState<'header' | 'vehicles'>('header');

  const {
    formData, modals, setModal, handleInputChange, resetForm, confirmReset
  } = useTransferForm<TransferWarehouseFormData, Record<string, boolean>>(emptyForm, {
    branch: false, fromWarehouse: false, toWarehouse: false, staff: false
  });

  const {
    sourceVehicles, targetVehicles, filteredSource, selectedSourceIds, selectedTargetIds,
    searchTerm, setSearchTerm, toggleSource, toggleTarget, moveToTarget, moveToSource, resetSelection,
    setSourceVehicles, setTargetVehicles
  } = useTransferVehicles<TransferWarehouseVehicle>([]);

  useEffect(() => {
    if (formData.from_warehouse_id > 0) {
      const currentInventory = MASTER_VEHICLES.map(v => {
        let currentStatus = 'PS';
        let currentWarehouse = v.from_warehouse_id;

        savedItems.forEach(item => {
          const vehicleInDoc = item.vehicles?.find(iv => iv.id === v.id);
          if (vehicleInDoc) {
            if (item.status === 'pending' || item.status === 'approved') {
              currentStatus = 'รอโอนย้าย';
            } else if (item.status === 'completed') {
              currentWarehouse = item.to_warehouse_id;
              currentStatus = 'PS';
            } else if (item.status === 'cancelled') {
              currentStatus = 'PS';
            }
          }
        });

        return { ...v, from_warehouse_id: currentWarehouse, transfer_status: currentStatus };
      });

      const availableInWarehouse = currentInventory.filter(v => v.from_warehouse_id === formData.from_warehouse_id);
      setSourceVehicles(availableInWarehouse);
      setTargetVehicles([]);
    } else {
      setSourceVehicles([]);
    }
  }, [formData.from_warehouse_id, savedItems, setSourceVehicles, setTargetVehicles]);

  // Sequential ID logic — ใช้ระบบกลาง useDocumentGenerator
  useEffect(() => {
    if (!formData.transfer_no) {
      const fromBranch = (branches || []).find(b => b.id === formData.from_branch_id);
      const branchCode = fromBranch?.branch_code || 'B01';
      const newId = generateDocumentNumber('TRW', branchCode);
      handleInputChange('transfer_no', newId);
    }
  }, [formData.transfer_no, formData.from_branch_id, branches, generateDocumentNumber, handleInputChange]);

  const handleNew = (isQuickAction = false) => {
    const reset = () => {
      resetForm({ ...emptyForm });
      resetSelection([]);
      setActiveTab('header');
    };
    if (isQuickAction) reset();
    else confirmReset(reset);
  };

  const handleSubmit = async () => {
    if (!formData.transfer_no || !formData.from_branch_id || !formData.from_warehouse_id || !formData.to_warehouse_id) {
      Alert.warning('ข้อมูลไม่ครบถ้วน', 'กรุณาระบุคลังต้นทางและปลายทางให้เรียบร้อย');
      return;
    }
    if (formData.from_warehouse_id === formData.to_warehouse_id) {
      Alert.warning('คลังซ้ำกัน', 'คลังต้นทางและคลังปลายทางต้องไม่เป็นคลังเดียวกัน');
      return;
    }
    if (targetVehicles.length === 0) {
      Alert.warning('ยังไม่ได้เลือกรถ', 'กรุณาเลือกรถอย่างน้อย 1 คันเพื่อทำการโอน');
      return;
    }

    const auditData = {
      ...formData,
      created_by: formData.created_by || userName,
      created_date: formData.created_date || new Date().toISOString()
    };

    await addItem({ 
      ...auditData, 
      vehicles: targetVehicles, 
      status: 'completed' 
    }, 'warehouse');

    Alert.success('บันทึกโอนคลังสำเร็จ');
    navigate('/stock/transfer');
  };

<<<<<<< HEAD:frontend/src/features/stock/stock-transfer/pages/TransferWarehousePage.tsx
  const activeBranches = branches.filter(b => b.is_active);
  const branchWarehouses = warehouses.filter(w => w.is_active && (formData.from_branch_id === 0 || w.branch_id === formData.from_branch_id));
=======
  const activeBranches = (branches || []).filter((b: BranchItem) => b.is_active);
  const branchWarehouses = (warehouses || []).filter((w: WarehouseItem) => w.is_active && (formData.from_branch_id === 0 || w.branch_id === formData.from_branch_id));
>>>>>>> 44f17c4e4a49ce39adba1ae11a3165b483a92c4b:frontend/src/features/stock/tf/stock-transfer/pages/TransferWarehousePage.tsx

  const inquiryData = useMemo(() => {
    return savedItems.filter(i => i.transfer_type === 'warehouse').map(item => ({
      ...item,
<<<<<<< HEAD:frontend/src/features/stock/stock-transfer/pages/TransferWarehousePage.tsx
      from_warehouse_name: warehouses.find(w => w.id === item.from_warehouse_id)?.warehouse_name || '-',
      to_warehouse_name: warehouses.find(w => w.id === item.to_warehouse_id)?.warehouse_name || '-'
=======
      from_warehouse_name: (warehouses || []).find((w: WarehouseItem) => w.id === item.from_warehouse_id)?.warehouse_name || '-',
      to_warehouse_name: (warehouses || []).find((w: WarehouseItem) => w.id === item.to_warehouse_id)?.warehouse_name || '-'
>>>>>>> 44f17c4e4a49ce39adba1ae11a3165b483a92c4b:frontend/src/features/stock/tf/stock-transfer/pages/TransferWarehousePage.tsx
    }));
  }, [savedItems, warehouses]);

  return (
    <div className="relative min-h-0 flex flex-col h-full bg-white overflow-hidden">
      <StickyFormHeader
        title="บันทึกการโอนย้ายสินค้าระหว่างคลัง" icon={TbBuildingWarehouse}
        breadcrumbs={[{ label: 'ระบบโอนย้าย' }, { label: 'รายการประวัติ', onClick: () => navigate('/stock/transfer') }, { label: 'โอนย้ายคลังภายใน', active: true }]}
        onBack={() => navigate('/stock/transfer')} onSave={handleSubmit}
        onExit={() => navigate('/stock/transfer')} onNew={() => handleNew(false)}
        recorderName={formData.created_by || userName || '-'}
        recordDate={formatMetaDate(formData.created_date) || '-'}
        docNo={formData.transfer_no || '--'} docLabel="เลขที่เอกสาร" saveLabel="บันทึกข้อมูล"
        leftActions={
          <InquiryButton 
            title="สอบถามการโอนย้ายคลัง" 
            columns={[
              { key: 'transfer_no', label: 'เลขที่โอน' },
              { key: 'from_warehouse_name', label: 'จากคลัง' },
              { key: 'to_warehouse_name', label: 'ไปคลัง' }
            ]} 
            data={inquiryData} 
            onSelect={() => {}} 
          />
        }
      />

      <div className="sticky top-[73px] z-40 flex border-b border-gray-100 bg-white px-8 pt-2 shrink-0 shadow-sm relative">
        <button onClick={() => setActiveTab('header')} className={`px-8 py-5 text-sm border-b-[3px] relative -mb-[px] ${activeTab === 'header' ? 'text-gray-950 border-orange-500 font-bold' : 'text-gray-400 font-bold hover:text-gray-600 border-transparent'}`}>
          <div className="flex items-center gap-3"><TbBuildingWarehouse size={20} className={activeTab === 'header' ? 'text-orange-500' : 'text-gray-300'} /> ข้อมูลการโอนย้าย </div>
        </button>
        <button onClick={() => setActiveTab('vehicles')} className={`px-8 py-5 text-sm border-b-[3px] relative -mb-[px] ${activeTab === 'vehicles' ? 'text-gray-950 border-orange-500 font-bold' : 'text-gray-400 font-bold hover:text-gray-600 border-transparent'}`}>
          <div className="flex items-center gap-3">
            <TbFileDescription size={20} className={activeTab === 'vehicles' ? 'text-orange-500' : 'text-gray-300'} /> เลือกรถ 
            {targetVehicles.length > 0 && <span className="bg-orange-500 text-white rounded-full text-[10px] w-5 h-5 flex items-center justify-center font-bold ml-2">{targetVehicles.length}</span>}
          </div>
        </button>
      </div>

        <div className="flex-1 min-h-0 overflow-auto bg-slate-50/30">
          {activeTab === 'header' ? (
            <WarehouseTransferHeaderForm
              formData={formData} handleInputChange={handleInputChange} setModal={setModal}
              activeBranches={activeBranches} branchWarehouses={branchWarehouses}
              userName={userName}
            />
          ) : (
            <TransferVehicleSelection
              sourceVehicles={sourceVehicles} targetVehicles={targetVehicles}
              selectedSourceIds={selectedSourceIds} selectedTargetIds={selectedTargetIds}
              searchTerm={searchTerm} onSearchChange={setSearchTerm}
              onToggleSource={toggleSource} onToggleTarget={toggleTarget}
              onMoveToTarget={moveToTarget} onMoveToSource={moveToSource}
<<<<<<< HEAD:frontend/src/features/stock/stock-transfer/pages/TransferWarehousePage.tsx
              warehouses={warehouses}
              fromWarehouseName={warehouses.find(w => w.id === formData.from_warehouse_id)?.warehouse_name}
              toWarehouseName={warehouses.find(w => w.id === formData.to_warehouse_id)?.warehouse_name}
=======
              warehouses={warehouses || []}
              fromWarehouseName={(warehouses || []).find((w: WarehouseItem) => w.id === formData.from_warehouse_id)?.warehouse_name}
              toWarehouseName={(warehouses || []).find((w: WarehouseItem) => w.id === formData.to_warehouse_id)?.warehouse_name}
>>>>>>> 44f17c4e4a49ce39adba1ae11a3165b483a92c4b:frontend/src/features/stock/tf/stock-transfer/pages/TransferWarehousePage.tsx
            />
          )}
        </div>
        {/* Main container continues through LookupModals to keep them within the root element */}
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
