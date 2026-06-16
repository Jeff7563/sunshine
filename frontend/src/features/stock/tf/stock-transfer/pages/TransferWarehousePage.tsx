import { useState, useMemo, useEffect } from 'react';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { TbBuildingWarehouse, TbFileDescription, TbArrowsLeftRight } from 'react-icons/tb';
import { useNavigate } from 'react-router-dom';
import { Alert } from '@/utils/sweetalert';
import { useLeaveConfirmation } from '@/hooks/useLeaveConfirmation';

import { useSetupBranch } from '@/features/parameters/setup-organization/branch/hooks/useSetupBranch';
import { useSetupWarehouse } from '@/features/parameters/setup-organization/warehouse/hooks/useSetupWarehouse';
import { useDocumentGenerator } from '@/features/parameters/setup-document/setup-number/hooks/useDocumentGenerator';
import type { BranchItem, WarehouseItem } from '@/features/stock/types';
import { InquiryButton, LookupModal, ScrollToTop, StickyFormHeader, StepFormLayout, PageTitle } from '@/components';

import { useTransferForm } from '../hooks/useTransferForm';
import { useTransferVehicles } from '../hooks/useTransferVehicles';
import { useStockTransfer } from '../hooks/useStockTransfer';
import type { TransferWarehouseFormData, TransferWarehouseVehicle } from '../types';

import WarehouseTransferHeaderForm from '../components/WarehouseTransferHeaderForm';
import TransferVehicleSelection from '../../../../../components/forms/TransferVehicleSelection';
import { BodyText } from '@/components/data-display/Typography';

const today = new Date().toISOString().split('T')[0] ?? '';

const emptyForm: TransferWarehouseFormData = {
  transfer_date: today, transfer_no: '',
  from_branch_id: 0, from_warehouse_id: 0, to_warehouse_id: 0,
  transfer_staff_id: '', remark: '',
  created_by: '', created_date: '',
};

const MASTER_VEHICLES: TransferWarehouseVehicle[] = [
  { id: 101, brand: 'Honda', model_name: 'PCX 160cc', model_desc: 'PCX 160cc', color: 'WHITE-GOLD', type_code: 'Standard', engine_size: '160', chassis_no: 'MLH-KF12-000101', condition: 'รถใหม่', from_warehouse_id: 1, transfer_status: 'PS' },
  { id: 102, brand: 'Honda', model_name: 'Wave 125i', model_desc: 'Wave 125i', color: 'BLUE/BLACK', type_code: 'Cast wheel', engine_size: '125', chassis_no: 'MLH-JA56-000202', condition: 'รถใหม่', from_warehouse_id: 1, transfer_status: 'PS' },
  { id: 103, brand: 'Honda', model_name: 'Giorno+', model_desc: 'Giorno+', color: 'YELLOW', type_code: 'ABS', engine_size: '125', chassis_no: 'MLH-GK01-000303', condition: 'มือสอง', from_warehouse_id: 1, transfer_status: 'PS' },
  { id: 104, brand: 'Honda', model_name: 'ADV 160', model_desc: 'ADV 160', color: 'RED', type_code: 'ABS', engine_size: '160', chassis_no: 'MLH-ADV66-000999', condition: 'รถใหม่', from_warehouse_id: 2, transfer_status: 'PS' },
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

const calculateCurrentInventory = (masterVehicles: TransferWarehouseVehicle[], savedItems: any[]) => {
  return masterVehicles.map(v => {
    let currentStatus = 'PS';
    let currentWarehouse = v.from_warehouse_id;

    savedItems.forEach(item => {
      const vehicleInDoc = item.vehicles?.find((iv: any) => iv.id === v.id);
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
};

const TransferWarehousePage = () => {
  const navigate = useNavigate();
  const auth = useAuth();
  const account = auth?.account;
  const userName = account 
    ? `${account.acc_fname || ''} ${account.acc_lname || ''}`.trim() || account.acc_user || 'User'
    : 'User';

  const { items: branches } = useSetupBranch();
  const { items: warehouses } = useSetupWarehouse();
  const { items: savedItems, addItem } = useStockTransfer();
  const { generateDocumentNumber } = useDocumentGenerator();

  const [activeTab, setActiveTab] = useState<'header' | 'vehicles'>('header');

  const {
    formData, modals, setModal, handleInputChange, resetForm
  } = useTransferForm<TransferWarehouseFormData, Record<string, boolean>>(emptyForm, {
    branch: false, fromWarehouse: false, toWarehouse: false, staff: false
  });

  const { targetVehicles, filteredSource, searchTerm: stockSearchTerm, setSearchTerm: setStockSearchTerm, moveItemToTarget, moveItemToSource, resetSelection, setSourceVehicles, setTargetVehicles } = useTransferVehicles<TransferWarehouseVehicle>([]);

  useEffect(() => {
    if (formData.from_warehouse_id > 0) {
      const currentInventory = calculateCurrentInventory(MASTER_VEHICLES, savedItems);

      const availableInWarehouse = currentInventory.filter(v => v.from_warehouse_id === formData.from_warehouse_id);

      if (availableInWarehouse.length === 0) {
        // เพิ่มข้อมูลจำลอง (Mock Data) สำหรับใช้เทสเมื่อไม่มีรถในคลังจริง
        availableInWarehouse.push(
          { id: 9901, chassis_no: 'MOCK-VIN-1001', brand: 'HONDA', model_desc: 'WAVE 110i', color: 'แดง-ดำ', engine_size: '110', condition: 'รถใหม่', transfer_status: 'PS', from_warehouse_id: formData.from_warehouse_id, type_code: 'CUB' } as any,
          { id: 9902, chassis_no: 'MOCK-VIN-1002', brand: 'YAMAHA', model_desc: 'FINO 125', color: 'ฟ้า-ขาว', engine_size: '125', condition: 'รถใหม่', transfer_status: 'PS', from_warehouse_id: formData.from_warehouse_id, type_code: 'AT' } as any,
          { id: 9903, chassis_no: 'MOCK-VIN-1003', brand: 'HONDA', model_desc: 'PCX 160', color: 'เทา', engine_size: '160', condition: 'รถใหม่', transfer_status: 'PS', from_warehouse_id: formData.from_warehouse_id, type_code: 'AT' } as any,
          { id: 9904, chassis_no: 'MOCK-VIN-1004', brand: 'HONDA', model_desc: 'CLICK 160', color: 'ดำ', engine_size: '160', condition: 'รถใหม่', transfer_status: 'PS', from_warehouse_id: formData.from_warehouse_id, type_code: 'AT' } as any,
          { id: 9905, chassis_no: 'MOCK-VIN-1005', brand: 'YAMAHA', model_desc: 'NMAX 155', color: 'เทา-ดำ', engine_size: '155', condition: 'รถใหม่', transfer_status: 'PS', from_warehouse_id: formData.from_warehouse_id, type_code: 'AT' } as any,
          { id: 9906, chassis_no: 'MOCK-VIN-1006', brand: 'VESPA', model_desc: 'SPRINT 150', color: 'เหลือง', engine_size: '150', condition: 'รถใหม่', transfer_status: 'PS', from_warehouse_id: formData.from_warehouse_id, type_code: 'AT' } as any
        );
      }

      setSourceVehicles(availableInWarehouse);
      setTargetVehicles([]);
    } else {
      setSourceVehicles([]);
    }
  }, [formData.from_warehouse_id, savedItems, setSourceVehicles, setTargetVehicles]);

  const isTransactionActive = Boolean(formData.transfer_no);

  const handleNew = (isQuickAction = false) => {
    const startNew = () => {
      const defaultBranchId = formData.from_branch_id || account?.branch_id || (branches || [])[0]?.id;
      const fromBranch = (branches || []).find((b: BranchItem) => b.id === defaultBranchId);
      const branchCode = fromBranch?.branch_code || account?.branch_code || 'B01';
      const newId = generateDocumentNumber('TRW', branchCode);
      
      resetForm({ ...emptyForm, transfer_no: newId, from_branch_id: defaultBranchId || 0 });
      resetSelection([]);
      setActiveTab('header');
    };

    if (isTransactionActive) {
      Alert.confirm('ยกเลิกรายการ?', 'คุณต้องการยกเลิกการทำรายการนี้ใช่หรือไม่? ข้อมูลที่กรอกไว้จะถูกล้างทั้งหมด').then(r => {
        if (r.isConfirmed) {
          resetForm({ ...emptyForm });
          resetSelection([]);
          setActiveTab('header');
        }
      });
      return;
    }

    if (isQuickAction) { startNew(); return; }
    startNew();
  };

  const { handleGoBack } = useLeaveConfirmation({
    shouldConfirm: Boolean(formData.transfer_no),
    onConfirmLeave: () => {
      resetForm({ ...emptyForm });
      resetSelection([]);
      setActiveTab('header');
    },
    backUrl: '/stock/transfer'
  });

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

  const activeBranches = (branches || []).filter((b: BranchItem) => b.is_active);
  const branchWarehouses = (warehouses || []).filter((w: WarehouseItem) => w.is_active && (formData.from_branch_id === 0 || w.branch_id === formData.from_branch_id));

  const inquiryData = useMemo(() => {
    return savedItems.filter(i => i.transfer_type === 'warehouse').map(item => ({
      ...item,
      from_warehouse_name: (warehouses || []).find((w: WarehouseItem) => w.id === item.from_warehouse_id)?.warehouse_name || '-',
      to_warehouse_name: (warehouses || []).find((w: WarehouseItem) => w.id === item.to_warehouse_id)?.warehouse_name || '-'
    }));
  }, [savedItems, warehouses]);

  const stepItems = [
    {
      id: 'header',
      title: 'ข้อมูลการโอนย้าย',
      subtitle: 'เลือกสาขาและคลังที่ต้องการโอน',
      isActive: activeTab === 'header',
      onClick: () => setActiveTab('header')
    },
    {
      id: 'vehicles',
      title: 'เลือกรถที่ต้องการโอน',
      subtitle: `${targetVehicles.length} คันที่เลือก`,
      isActive: activeTab === 'vehicles',
      onClick: () => setActiveTab('vehicles')
    }
  ];

  return (
    <StepFormLayout
      header={
        <StickyFormHeader
          title="โอนย้ายคลังภายใน"
          icon={TbBuildingWarehouse}
          onBack={handleGoBack}
          onSave={() => handleSubmit()}
          onNew={() => handleNew(false)}
          newLabel={isTransactionActive ? 'ยกเลิกรายการ' : 'เริ่มรายการใหม่'}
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
      }
      steps={stepItems}
      tools={
        <button 
          type="button"
          onClick={() => Alert.info('กำลังพิมพ์ใบโอนย้าย...', 'ระบบกำลังเตรียมไฟล์เพื่อดาวน์โหลด')}
          className="w-full flex items-center gap-3 p-3 text-left bg-zinc-50 hover:bg-indigo-50 border border-zinc-100 hover:border-indigo-200 text-zinc-700 hover:text-indigo-700 rounded-xl transition-all"
        >
          <TbArrowsLeftRight className="w-5 h-5 text-indigo-500" />
          <BodyText as="span" className="text-[13px] font-medium">พิมพ์ใบโอนย้าย</BodyText>
        </button>
      }
    >
      <div className="relative flex-1 bg-white rounded-xl shadow-sm border border-zinc-200 flex flex-col min-w-0 overflow-hidden">
        {(!isTransactionActive) && (
           <div 
              className="absolute inset-0 z-50 bg-white/30 cursor-pointer"
              onClick={() => Alert.info('แจ้งเตือน', 'กรุณากดปุ่ม "เริ่มรายการใหม่" เพื่อเริ่มสร้างเอกสาร')}
           />
        )}
        <div className="px-6 py-4 border-b border-zinc-100 flex items-center justify-between">
          <div className="flex items-center gap-2 text-zinc-800">
            {activeTab === 'header' ? (
              <><TbBuildingWarehouse className="text-primary-500 w-6 h-6" /> <PageTitle>ข้อมูลการโอนย้าย</PageTitle></>
            ) : (
              <><TbFileDescription className="text-primary-500 w-6 h-6" /> <PageTitle>รายการรถที่โอนย้าย</PageTitle></>
            )}
          </div>
          <BodyText as="span" className="px-3 py-1.5 bg-primary-50 border border-primary-100 rounded-lg text-xs font-medium text-primary-600 uppercase tracking-widest italic">
            {formData.transfer_no ? `View Mode / ${formData.transfer_no}` : 'รายการใหม่'}
          </BodyText>
        </div>

        <div className="p-6">
          {activeTab === 'header' ? (
            <WarehouseTransferHeaderForm
              formData={formData} handleInputChange={handleInputChange} setModal={setModal}
              activeBranches={activeBranches} branchWarehouses={branchWarehouses}
            />
          ) : (
            <TransferVehicleSelection
              sourceVehicles={filteredSource}
              targetVehicles={targetVehicles}
              searchTerm={stockSearchTerm}
              onSearchChange={setStockSearchTerm}
              moveItemToTarget={moveItemToTarget}
              moveItemToSource={moveItemToSource}
              warehouses={warehouses}
              fromWarehouseName={warehouses.find(w => Number(w.id) === Number(formData.from_warehouse_id))?.warehouse_name}
              toWarehouseName={warehouses.find(w => Number(w.id) === Number(formData.to_warehouse_id))?.warehouse_name}
              fromBranchName={(branches || []).find(b => Number(b.id) === Number(formData.from_branch_id))?.branch_name}
              toBranchName={(branches || []).find(b => Number(b.id) === Number(formData.from_branch_id))?.branch_name} // Warehouse transfer is within same branch
              isReadOnly={false}
            />
          )}
        </div>
      </div>

      {/* Main container continues through LookupModals to keep them within the root element */}
      <LookupModal open={!!modals.branch} title="เลือกสาขาที่โอน" data={activeBranches} columns={[{ key: 'branch_name', label: 'ชื่อสาขา' }]} onSelect={b => { handleInputChange('from_branch_id', b.id); setModal('branch', false); }} onClose={() => setModal('branch', false)} />
      <LookupModal open={!!modals.fromWarehouse} title="เลือกคลังต้นทาง" data={branchWarehouses} columns={[{ key: 'warehouse_name', label: 'ชื่อคลัง' }]} onSelect={w => { handleInputChange('from_warehouse_id', w.id); setModal('fromWarehouse', false); }} onClose={() => setModal('fromWarehouse', false)} />
      <LookupModal open={!!modals.toWarehouse} title="เลือกคลังปลายทาง" data={branchWarehouses} columns={[{ key: 'warehouse_name', label: 'ชื่อคลัง' }]} onSelect={w => { handleInputChange('to_warehouse_id', w.id); setModal('toWarehouse', false); }} onClose={() => setModal('toWarehouse', false)} />
      <LookupModal open={!!modals.staff} title="เข้าพนักงานผู้โอน" data={[{ id: 1, emp_code: 'ES001', name: 'นายสมชาย' }]} columns={[{ key: 'emp_code', label: 'รหัส' }, { key: 'name', label: 'ชื่อ' }]} onSelect={s => { handleInputChange('transfer_staff_id', `${s.emp_code} - ${s.name}`); setModal('staff', false); }} onClose={() => setModal('staff', false)} />
      <ScrollToTop />
    </StepFormLayout>
  );
};

export default TransferWarehousePage;
