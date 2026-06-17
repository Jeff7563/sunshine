import { PageTitle, StickyFormHeader, StepFormLayout, InquiryButton, LookupModal, ScrollToTop } from '@/components';
import { useLeaveConfirmation } from '@/hooks/useLeaveConfirmation';
import { useState, useMemo, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDocumentGenerator } from '@/features/parameters/setup-document/setup-number/hooks/useDocumentGenerator';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { Alert } from '@/utils/sweetalert';
import { showVehicleConfirmAlert } from '@/utils/vehicleConfirmAlert.tsx';
import { TbArrowsTransferDown, TbFileDescription, TbBuildingWarehouse, TbArrowsLeftRight } from 'react-icons/tb';
import { useSetupBranch } from '@/features/parameters/setup-organization/branch/hooks/useSetupBranch';
import { useSetupWarehouse } from '@/features/parameters/setup-organization/warehouse/hooks/useSetupWarehouse';
import type { BranchItem, WarehouseItem } from '@/features/stock/types';

import { DateFilterValue } from '@/components/data-display';
import { VoidInformationBanner } from '@/features/stock/components';
import { useTransferForm } from '../hooks/useTransferForm';
import { useTransferVehicles } from '../hooks/useTransferVehicles';
import { useStockTransfer } from '../hooks/useStockTransfer';
import { useVehicleMaster } from '@/features/stock/hooks/useVehicleMaster';
import type { TransferBranchFormData, TransferBranchVehicle, StockTransferItem, TransferVehicle } from '../types';
import TransferHeaderForm from '../components/TransferHeaderForm';
import WarehouseTransferHeaderForm from '../components/WarehouseTransferHeaderForm';
import TransferVehicleSelection from '../../../../../components/forms/TransferVehicleSelection';
import { BodyText, SectionTitle } from '@/components/data-display/Typography';

const today = new Date().toISOString().split('T')[0] ?? '';

const emptyForm: TransferBranchFormData = {
  transfer_date: today, transfer_no: '', recall_no: '',
  from_branch_id: 0, from_warehouse_id: 0, to_branch_id: 0, to_warehouse_id: 0,
  transfer_staff_id: '', receiver_staff_id: '', approver_id: '', approved_date: '',
  carrier_id1: '', carrier_id2: '', remark: '',
  created_by: '', created_date: '',
};

const formatMetaDate = (dateStr?: string) => {
  if (!dateStr) return '-';
  try {
    const date = new Date(dateStr);
    return date.toLocaleString('th-TH', { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
  } catch { return dateStr; }
};

const StockTransferPage = () => {
  const navigate = useNavigate();
  const auth = useAuth();
  const account = auth?.account;
  const userName = account ? `${account.acc_fname || ''} ${account.acc_lname || ''}`.trim() || account.acc_user || 'User' : 'User';

  const { items: branches } = useSetupBranch();
  const { items: warehouses } = useSetupWarehouse();
  const { items: savedItems, addItem, updateItem } = useStockTransfer();
  const { vehicles } = useVehicleMaster();
  const { generateDocumentNumber } = useDocumentGenerator();

  const [viewMode, setViewMode] = useState<'form'>('form');
  const [activeTab, setActiveTab] = useState<'header' | 'vehicles'>('header');
  const [historySearchTerm, setHistorySearchTerm] = useState('');


  const [statusFilter, setStatusFilter] = useState('all');
  const [dateFilterVal, setDateFilterVal] = useState<DateFilterValue>({
    mode: 'range',
    from: today,
    to: today,
  });

  const { formData, setFormData, modals, setModal, handleInputChange, resetForm, editingId } = useTransferForm<TransferBranchFormData & { transfer_type?: 'branch' | 'warehouse' | 'receiving' | 'approval' }, Record<string, boolean>>(emptyForm, {
    fromBranch: false, fromWarehouse: false, toBranch: false, toWarehouse: false,
    staff: false, receiver: false, approver: false, recall: false, carrier: false
  });

  const { handleGoBack } = useLeaveConfirmation({
    shouldConfirm: viewMode === 'form' && Boolean(formData.transfer_no || editingId),
    onConfirmLeave: () => {
      setViewMode('form');
      resetForm({ ...emptyForm });
      resetSelection([]);
    },
    backUrl: -1 // Navigate back 1 step natively
  });

  const { targetVehicles, filteredSource, searchTerm: stockSearchTerm, setSearchTerm: setStockSearchTerm, moveItemToTarget, moveItemToSource, resetSelection, setSourceVehicles, setTargetVehicles } = useTransferVehicles<TransferBranchVehicle>([]);

  const filteredHistory = useMemo(() => savedItems.filter((i: StockTransferItem) => {
    let matchesSearch = true;
    if (historySearchTerm.startsWith('type:')) {
      matchesSearch = i.transfer_type === historySearchTerm.split(':')[1];
    } else {
      matchesSearch = (i.transfer_no || '').toLowerCase().includes(historySearchTerm.toLowerCase()) ||
        (i.from_branch_name || '').toLowerCase().includes(historySearchTerm.toLowerCase()) ||
        (i.to_branch_name || '').toLowerCase().includes(historySearchTerm.toLowerCase());
    }
    const matchesStatus = statusFilter === 'all' || i.status === statusFilter;

    // Date Filtering
    let matchesDate = true;
    if (dateFilterVal.mode === 'range' && dateFilterVal.from && dateFilterVal.to) {
      const receiveDate = i.transfer_date || '';
      matchesDate = receiveDate >= dateFilterVal.from && receiveDate <= dateFilterVal.to;
    } else if (dateFilterVal.mode === 'lt' && dateFilterVal.value) {
      matchesDate = (i.transfer_date || '') < dateFilterVal.value;
    } else if (dateFilterVal.mode === 'gt' && dateFilterVal.value) {
      matchesDate = (i.transfer_date || '') > dateFilterVal.value;
    }

    return matchesSearch && matchesStatus && matchesDate;
  }), [savedItems, historySearchTerm, statusFilter, dateFilterVal]);



  useEffect(() => {
    if (viewMode === 'form' && !formData.approved_date) handleInputChange('approved_date', today);
  }, [viewMode, formData.approved_date, handleInputChange]);

  useEffect(() => {
    if (formData.from_warehouse_id > 0) {
      // Logic: Start with master list, then apply changes from all saved transfers
      const currentInventory = vehicles.map(v => {
        let currentStatus = 'PS';
        let currentWarehouse = v.warehouse_id;

        // Apply history of transfers to determine current state
        savedItems.forEach(item => {
          const vehicleInDoc = item.vehicles?.find(iv => iv.chassis_no === v.chassis_no);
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

        return { 
          ...v, 
          id: Number(v.vehicle_id || 0) || Date.now(), 
          brand: v.brand_name || '',
          model_name: v.model_name || '',
          model_desc: v.model_name || '',
          color: v.color_name || '',
          type_code: '',
          engine_size: v.engine_size?.toString() || '0',
          condition: 'รถใหม่',
          from_warehouse_id: currentWarehouse, 
          transfer_status: v.stock_status === 'พร้อมขาย' ? currentStatus : v.stock_status 
        } as unknown as TransferVehicle;
      });

      // Filter vehicles that are actually in the selected warehouse (match by ID or Code)
      const selectedWh = warehouses.find(w => Number(w.id) === Number(formData.from_warehouse_id));

      const availableInWarehouse = currentInventory.filter(v => {
        const warehouseIdNum = Number(v.from_warehouse_id);
        const selectedIdNum = Number(formData.from_warehouse_id);

        const matchesId = !Number.isNaN(warehouseIdNum) && warehouseIdNum === selectedIdNum;
        const matchesCode = selectedWh && v.from_warehouse_id?.toString() === selectedWh.warehouse_code;

        return matchesId || matchesCode;
      });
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
    } else setSourceVehicles([]);
  }, [formData.from_warehouse_id, savedItems, vehicles, warehouses, setSourceVehicles, setTargetVehicles, stockSearchTerm]);



  const isCancelled = (formData as any).status === 'cancelled';

  const isTransactionActive = viewMode === 'form' && Boolean(formData.transfer_no || editingId);

  const handleNew = (isQuickAction = false) => {
    const startNew = () => { 
      const defaultBranchId = formData.from_branch_id || account?.branch_id || branches[0]?.id;
      const fromBranch = branches.find(b => b.id === defaultBranchId);
      const branchCode = fromBranch?.branch_code || account?.branch_code || 'B01';
      const newNo = generateDocumentNumber('TRF', branchCode);
      resetForm({ ...emptyForm, transfer_no: newNo, from_branch_id: defaultBranchId || 0 }); 
      resetSelection([]); 
      setActiveTab('header'); 
      setViewMode('form'); 
    };

    if (isTransactionActive) {
      Alert.confirm('ยกเลิกรายการ?', 'คุณต้องการยกเลิกการทำรายการนี้ใช่หรือไม่? ข้อมูลที่กรอกไว้จะถูกล้างทั้งหมด').then(r => {
        if (r.isConfirmed) {
          resetForm({ ...emptyForm });
          resetSelection([]);
          setViewMode('form');
        }
      });
      return;
    }

    if (isQuickAction) { startNew(); return; }
    startNew();
  };

  const handleSubmit = async () => {
    if (!formData.transfer_no || !formData.from_branch_id || !formData.to_branch_id) { Alert.warning('กรุณากรอกข้อมูลให้ครบ', 'กรุณาระบุเลขที่โอน สาขาต้นทาง และสาขาปลายทาง'); return; }
    if (targetVehicles.length === 0) { Alert.warning('ไม่มีรายการรถ', 'กรุณาเลือกรถที่ต้องการโอนย้ายอย่างน้อย 1 คัน'); return; }
    const hasRecall = targetVehicles.some(v => (v as any).is_recall);
    if (hasRecall && !formData.recall_no) { Alert.fire({ icon: 'error', title: 'ไม่สามารถโอนย้ายได้', text: 'ตรวจพบรถที่รอโอนบางคันติดสถานะเรียกเก็บ (Recall)', confirmButtonColor: '#e11d48' }); setActiveTab('header'); return; }

    const fromBranchName = branches.find(b => b.id === formData.from_branch_id)?.branch_name || '-';
    const toBranchName = branches.find(b => b.id === formData.to_branch_id)?.branch_name || '-';
    const fromWarehouseName = warehouses.find(w => w.id === formData.from_warehouse_id)?.warehouse_name || '-';
    const toWarehouseName = warehouses.find(w => w.id === formData.to_warehouse_id)?.warehouse_name || '-';

    const headerFields = [
      { label: 'เลขที่ใบโอนย้าย', value: formData.transfer_no || '-' },
      { label: 'วันที่โอนย้าย', value: formData.transfer_date || '-' },
      { label: 'ต้นทาง (สาขา / คลัง)', value: `${fromBranchName} / ${fromWarehouseName}` },
      { label: 'ปลายทาง (สาขา / คลัง)', value: `${toBranchName} / ${toWarehouseName}` },
      { label: 'ผู้ส่งโอน', value: formData.transfer_staff_id || '-' },
      { label: 'ผู้รับโอน', value: formData.receiver_staff_id || '-' },
      { label: 'ผู้อนุมัติ', value: formData.approver_id || '-' },
      { label: 'หมายเหตุ', value: formData.remark || '-', fullWidth: true },
    ];

    const confirmVehicleList = targetVehicles.map(v => ({
      brand: v.brand,
      model_desc: v.model_desc || (v as any).model_name || '-',
      chassis_no: v.chassis_no,
      engine_no: (v as any).engine_no || '-',
      color: v.color,
      engine_size: v.engine_size,
      license_plate: (v as any).license_plate || '-',
      location: toWarehouseName,
      remark: (v as any).transfer_status || 'พร้อมโอน',
    }));

    // 🔍 Recheck confirmation modal matching /stock/receive design patterns
    const confirmResult = await showVehicleConfirmAlert({
      headerFields,
      vehicleList: confirmVehicleList,
      title: 'ตรวจสอบและยืนยันการบันทึกการโอนย้าย',
      headerTitle: 'บันทึกข้อมูลเอกสารการโอนย้ายสินค้า',
    });

    if (!confirmResult.isConfirmed) return;

    const auditData = {
      ...formData,
      created_by: formData.created_by || userName,
      created_date: formData.created_date || new Date().toISOString()
    };

    if (editingId) await updateItem(editingId, { ...auditData, vehicles: targetVehicles });
    else await addItem({ ...auditData, vehicles: targetVehicles }, 'branch');

    Alert.success('บันทึกสำเร็จ');
  };

  const activeBranches = (branches || []).filter((b: BranchItem) => b.is_active);
  const fromWarehouses = (warehouses || []).filter((w: WarehouseItem) => w.is_active && (formData.from_branch_id === 0 || w.branch_id === formData.from_branch_id));
  const toWarehouses = (warehouses || []).filter((w: WarehouseItem) => w.is_active && (formData.to_branch_id === 0 || w.branch_id === formData.to_branch_id));

  const stepItems = [
    {
      id: 'header',
      title: 'รายละเอียดการโอนย้าย',
      subtitle: formData.transfer_type === 'warehouse' ? 'โอนย้ายคลังภายใน' : 'โอนย้ายระหว่างสาขา',
      isActive: activeTab === 'header',
      onClick: () => setActiveTab('header')
    },
    {
      id: 'vehicles',
      title: 'รายการรถที่โอน',
      subtitle: `${targetVehicles.length} คันที่เลือก`,
      isActive: activeTab === 'vehicles',
      onClick: () => setActiveTab('vehicles')
    }
  ];

  const renderContent = () => {
    return (
      <StepFormLayout
        header={
          <StickyFormHeader
            title={formData.transfer_type === 'warehouse' ? 'รายละเอียดการโอนย้ายคลังภายใน' : 'บันทึกการโอนย้ายรถออกจากสาขา'} 
            icon={formData.transfer_type === 'warehouse' ? TbBuildingWarehouse : TbArrowsTransferDown}
            onBack={handleGoBack} 
            onSave={isCancelled ? undefined : () => { handleSubmit(); }}
            onNew={() => handleNew(false)}
            newLabel={isTransactionActive ? 'ยกเลิกรายการ' : 'เริ่มรายการใหม่'}
            onVoid={(!editingId || isCancelled) ? undefined : () => Alert.info('Coming Soon', 'ระบบยกเลิกแจ้งย้ายกำลังอยู่ระหว่างพัฒนา')}
            recorderName={formData.created_by || userName || '-'}
            recordDate={formatMetaDate(formData.created_date) || '-'}
            docNo={formData.transfer_no || '--'} docLabel="Transfer No." saveLabel="บันทึกใบโอนย้าย"
            leftActions={
              formData.transfer_type === 'warehouse' ? undefined : (
                <InquiryButton title="สอบถามใบเรียกเก็บ (Recall Inquiry)"
                  data={[{ id: 1, recall_no: 'RECALL-240401', recall_date: '2024-04-01', from_warehouse: 'คลังหน้าร้าน', status: 'Pending' }]}
                  columns={[{ key: 'recall_no', label: 'เลขที่ใบเรียกเก็บ' }, { key: 'recall_date', label: 'วันที่' }, { key: 'status', label: 'สถานะ' }]}
                  onSelect={r => { setFormData(p => ({ ...p, recall_no: r.recall_no, from_warehouse_id: 1 })); setTargetVehicles([{ id: 901, from_warehouse_id: 1, brand: 'Honda', model_desc: 'Recall Car', color: 'White', type_code: 'Recall', engine_size: '156', chassis_no: 'RCL-001', condition: 'รถใหม่', transfer_status: 'N' } as any]); setActiveTab('vehicles'); }} />
              )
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
        <div className="relative flex-1 bg-white rounded-xl shadow-sm border border-zinc-200 flex flex-col min-w-0">
           {(!isTransactionActive && !editingId) && (
              <div 
                 className="absolute inset-0 z-50 bg-white/30 cursor-pointer"
                 onClick={() => Alert.info('แจ้งเตือน', 'กรุณากดปุ่ม "เริ่มรายการใหม่" เพื่อเปิดใช้งานฟอร์ม')}
              />
           )}
          <div className="px-6 py-4 border-b border-zinc-100 flex items-center justify-between">
            <div className="flex items-center gap-2 text-zinc-800">
              {activeTab === 'header' ? (
                <><TbBuildingWarehouse className="text-primary-500 w-6 h-6" /> <PageTitle>ข้อมูลการโอนย้าย</PageTitle></>
              ) : (
                <><TbFileDescription className="text-primary-500 w-6 h-6" /> <PageTitle>เลือกรถที่ต้องการโอน</PageTitle></>
              )}
            </div>
            {(formData as any).status === 'completed' && <BodyText as="span" className="px-3 py-1.5 rounded-lg bg-green-50 text-green-600 text-xs font-medium border border-green-200">Completed</BodyText>}
          </div>

          <div className="p-6">
            {isCancelled && (
              <VoidInformationBanner 
                reason={formData.remark} 
                cancelledBy={formData.cancelled_by || 'System'} 
                createdDate={formData.cancelled_date} 
              />
            )}

            {activeTab === 'header' ? (
              formData.transfer_type === 'warehouse' ? (
                <WarehouseTransferHeaderForm 
                  formData={formData as any} 
                  handleInputChange={handleInputChange} 
                  setModal={(key: string, val: boolean) => {
                    if (key === 'branch') setModal('fromBranch', val);
                    else setModal(key, val);
                  }} 
                  activeBranches={activeBranches} 
                  branchWarehouses={warehouses.filter((w: WarehouseItem) => w.is_active && (formData.from_branch_id === 0 || w.branch_id === formData.from_branch_id))}
                  isReadOnly={isCancelled || (formData as any).status === 'completed'}
                />
              ) : (
                <TransferHeaderForm formData={formData} handleInputChange={handleInputChange} setModal={setModal} activeBranches={activeBranches} fromWarehouses={fromWarehouses} toWarehouses={toWarehouses} isReadOnly={isCancelled || (formData as any).status === 'completed'} />
              )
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
                fromBranchName={branches.find(b => Number(b.id) === Number(formData.from_branch_id))?.branch_name}
                toBranchName={branches.find(b => Number(b.id) === Number(formData.to_branch_id))?.branch_name}
                isReadOnly={isCancelled || (formData as any).status === 'completed'} 
              />
            )}
          </div>
        </div>

        <LookupModal open={!!modals.recall} title="สอบถามใบเรียกเก็บ" data={[]} columns={[]} onSelect={() => {}} onClose={() => setModal('recall', false)} />
        <LookupModal open={!!modals.fromBranch} title="เลือกสาขาต้นทาง" data={activeBranches} columns={[{ key: 'branch_name', label: 'ชื่อสาขา' }]} onSelect={b => { handleInputChange('from_branch_id', b.id); handleInputChange('from_warehouse_id', 0); setModal('fromBranch', false); }} onClose={() => setModal('fromBranch', false)} />
        <LookupModal open={!!modals.fromWarehouse} title="เลือกคลังต้นทาง" data={fromWarehouses} columns={[{ key: 'warehouse_name', label: 'ชื่อคลัง' }]} onSelect={w => { handleInputChange('from_warehouse_id', w.id); setModal('fromWarehouse', false); }} onClose={() => setModal('fromWarehouse', false)} />
        <LookupModal open={!!modals.toBranch} title="เลือกสาขาปลายทาง" data={activeBranches} columns={[{ key: 'branch_name', label: 'ชื่อสาขา' }]} onSelect={b => { handleInputChange('to_branch_id', b.id); handleInputChange('to_warehouse_id', 0); setModal('toBranch', false); }} onClose={() => setModal('toBranch', false)} />
        <LookupModal open={!!modals.toWarehouse} title="เลือกคลังปลายทาง" data={toWarehouses} columns={[{ key: 'warehouse_name', label: 'ชื่อคลัง' }]} onSelect={w => { handleInputChange('to_warehouse_id', w.id); setModal('toWarehouse', false); }} onClose={() => setModal('toWarehouse', false)} />
        <LookupModal open={!!modals.staff} title="เลือกพนักงานส่งโอน" data={[{ id: 1, emp_code: 'ES001', name: 'นายสมชาย ใจดี' }]} columns={[{ key: 'emp_code', label: 'รหัส' }, { key: 'name', label: 'ชื่อ' }]} onSelect={s => { handleInputChange('transfer_staff_id', `${s.emp_code} - ${s.name}`); setModal('staff', false); }} onClose={() => setModal('staff', false)} />
        <LookupModal open={!!modals.receiver} title="เลือกพนักงานรับโอน" data={[{ id: 1, emp_code: 'ER001', name: 'นายมานะ ขยันงาน' }]} columns={[{ key: 'emp_code', label: 'รหัส' }, { key: 'name', label: 'ชื่อ' }]} onSelect={s => { handleInputChange('receiver_staff_id', `${s.emp_code} - ${s.name}`); setModal('receiver', false); }} onClose={() => setModal('receiver', false)} />
        <LookupModal open={!!modals.approver} title="เลือกผู้อนุมัติ" data={[{ id: 1, emp_code: 'APP001', name: 'ผู้จัดการ ประหยัด' }]} columns={[{ key: 'emp_code', label: 'รหัส' }, { key: 'name', label: 'ชื่อ' }]} onSelect={s => { handleInputChange('approver_id', `${s.emp_code} - ${s.name}`); setModal('approver', false); }} onClose={() => setModal('approver', false)} />
        <ScrollToTop />
      </StepFormLayout>
    );
  };

  return renderContent();
};

export default StockTransferPage;
