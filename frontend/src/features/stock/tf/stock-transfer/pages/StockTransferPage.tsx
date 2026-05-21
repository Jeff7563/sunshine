import { useState, useMemo, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDocumentGenerator } from '@/features/parameters/setup-number/hooks/useDocumentGenerator';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { Alert } from '@/utils/sweetalert';
<<<<<<< HEAD:frontend/src/features/stock/stock-transfer/pages/StockTransferPage.tsx
import { TbArrowsTransferDown, TbFileDescription } from 'react-icons/tb';
import { useStockBranch } from '../../stock-branch/hooks/useStockBranch';
import { useStockWarehouse } from '../../stock-warehouse/hooks/useStockWarehouse';
import { useVehicleMaster } from '../../hooks/useVehicleMaster';
import type { BranchItem, WarehouseItem } from '../../types';
import { LookupModal, ScrollToTop, StickyFormHeader, InquiryButton, ActionSpeedDial, VoidInformationBanner } from '../../components';
import { useTransferForm } from '../hooks/useTransferForm';
import { useTransferVehicles } from '../hooks/useTransferVehicles';
import { useStockTransfer } from '../hooks/useStockTransfer';
import { MOCK_VEHICLES, MOCK_STAFF } from '@/mocks/stockData';
import type { TransferBranchFormData, TransferBranchVehicle, StockTransferItem } from '../types';
=======
import { TbArrowsTransferDown, TbFileDescription, TbBuildingWarehouse } from 'react-icons/tb';
import { useSetupBranch } from '@/features/parameters/setup-organization/branch/hooks/useSetupBranch';
import { useSetupWarehouse } from '@/features/parameters/setup-organization/warehouse/hooks/useSetupWarehouse';
import type { BranchItem, WarehouseItem } from '@/features/stock/types';
import { LookupModal, ScrollToTop, StickyFormHeader, InquiryButton, ActionSpeedDial, VoidInformationBanner } from '@/features/stock/components';
import { useTransferForm } from '../hooks/useTransferForm';
import { useTransferVehicles } from '../hooks/useTransferVehicles';
import { useStockTransfer } from '../hooks/useStockTransfer';
import { useVehicleMaster } from '@/features/stock/hooks/useVehicleMaster';
import type { TransferBranchFormData, TransferBranchVehicle, StockTransferItem, TransferVehicle } from '../types';
>>>>>>> 44f17c4e4a49ce39adba1ae11a3165b483a92c4b:frontend/src/features/stock/tf/stock-transfer/pages/StockTransferPage.tsx
import TransferHeaderForm from '../components/TransferHeaderForm';
import WarehouseTransferHeaderForm from '../components/WarehouseTransferHeaderForm';
import TransferVehicleSelection from '../components/TransferVehicleSelection';
import TransferDashboard from '../components/TransferDashboard';

const today = new Date().toISOString().split('T')[0] ?? '';

const emptyForm: TransferBranchFormData = {
  transfer_date: today, transfer_no: '', recall_no: '',
  from_branch_id: 0, from_warehouse_id: 0, to_branch_id: 0, to_warehouse_id: 0,
  transfer_staff_id: '', receiver_staff_id: '', approver_id: '', approved_date: '',
  carrier_id1: '', carrier_id2: '', remark: '',
  created_by: '', created_date: '',
};

// ใช้ MOCK_VEHICLES จากคลังกลางแทน MASTER_VEHICLES เดิม
const MASTER_VEHICLES = MOCK_VEHICLES.map(v => ({
  ...v,
  brand: v.brand_name,
  model_desc: v.model_name,
  type_code: 'Standard',
  from_warehouse_id: Number(v.warehouse_id.replace('W','')),
  transfer_status: 'PS'
})) as unknown as TransferBranchVehicle[];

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

  const { items: branches } = useStockBranch();
  const { items: warehouses } = useStockWarehouse();
  const { items: savedItems, addItem, updateItem } = useStockTransfer();
  const { vehicles } = useVehicleMaster();
  const { generateDocumentNumber } = useDocumentGenerator();

  const [viewMode, setViewMode] = useState<'dashboard' | 'form'>('dashboard');
  const [activeTab, setActiveTab] = useState<'header' | 'vehicles'>('header');
  const [historySearchTerm, setHistorySearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [statusFilter, setStatusFilter] = useState('all');

  const { formData, setFormData, modals, setModal, handleInputChange, resetForm, confirmReset, editingId, setEditingId } = useTransferForm<TransferBranchFormData & { transfer_type?: 'branch' | 'warehouse' | 'receiving' | 'approval' }, Record<string, boolean>>(emptyForm, {
    fromBranch: false, fromWarehouse: false, toBranch: false, toWarehouse: false,
    staff: false, receiver: false, approver: false, recall: false, carrier: false
  });

  const { targetVehicles, filteredSource, selectedSourceIds, selectedTargetIds, searchTerm: stockSearchTerm, setSearchTerm: setStockSearchTerm, toggleSource, toggleTarget, moveToTarget, moveToSource, resetSelection, setSourceVehicles, setTargetVehicles } = useTransferVehicles<TransferBranchVehicle>([]);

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
    return matchesSearch && matchesStatus;
  }), [savedItems, historySearchTerm, statusFilter]);

  const paginatedHistory = useMemo(() => filteredHistory.slice((currentPage - 1) * pageSize, currentPage * pageSize), [filteredHistory, currentPage, pageSize]);

  useEffect(() => {
    if (viewMode === 'form' && !formData.approved_date) handleInputChange('approved_date', today);
  }, [viewMode, formData.approved_date, handleInputChange]);

  useEffect(() => {
    if (formData.from_warehouse_id > 0) {
      // Logic: Start with master list, then apply changes from all saved transfers
      const currentInventory = MASTER_VEHICLES.map(v => {
        let currentStatus = 'PS';
        let currentWarehouse = v.from_warehouse_id;

        // Apply history of transfers to determine current state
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

      // Filter vehicles that are actually in the selected warehouse
      const availableInWarehouse = currentInventory.filter(v => v.from_warehouse_id === formData.from_warehouse_id);
      
      setSourceVehicles(availableInWarehouse); 
      setTargetVehicles([]);
    } else setSourceVehicles([]);
  }, [formData.from_warehouse_id, savedItems, setSourceVehicles, setTargetVehicles]);

  useEffect(() => {
    if (viewMode === 'form' && !formData.transfer_no) {
      const fromBranch = branches.find(b => b.id === formData.from_branch_id);
      const branchCode = fromBranch?.branch_code || 'B01';
      const newNo = generateDocumentNumber('TRF', branchCode);
      handleInputChange('transfer_no', newNo);
    }
  }, [viewMode, formData.transfer_no, formData.from_branch_id, branches, generateDocumentNumber, handleInputChange]);

  const isCancelled = formData.status === 'cancelled';

  const handleNew = (isQuickAction = false) => {
    const reset = () => { resetForm({ ...emptyForm }); resetSelection([]); setActiveTab('header'); setViewMode('form'); };
    if (isQuickAction) reset(); else confirmReset(reset);
  };

  const handleSubmit = async () => {
    if (!formData.transfer_no || !formData.from_branch_id || !formData.to_branch_id) { Alert.warning('กรุณากรอกข้อมูลให้ครบ', 'กรุณาระบุเลขที่โอน สาขาต้นทาง และสาขาปลายทาง'); return; }
    if (targetVehicles.length === 0) { Alert.warning('ไม่มีรายการรถ', 'กรุณาเลือกรถที่ต้องการโอนย้ายอย่างน้อย 1 คัน'); return; }
    const hasRecall = targetVehicles.some(v => (v as any).is_recall);
    if (hasRecall && !formData.recall_no) { Alert.fire({ icon: 'error', title: 'ไม่สามารถโอนย้ายได้', text: 'ตรวจพบรถที่รอโอนบางคันติดสถานะเรียกเก็บ (Recall)', confirmButtonColor: '#e11d48' }); setActiveTab('header'); return; }
    
    const auditData = {
      ...formData,
      created_by: formData.created_by || userName,
      created_date: formData.created_date || new Date().toISOString()
    };

    if (editingId) await updateItem(editingId, { ...auditData, vehicles: targetVehicles });
    else await addItem({ ...auditData, vehicles: targetVehicles }, 'branch');
    
    Alert.success('บันทึกสำเร็จ'); setViewMode('dashboard');
  };

<<<<<<< HEAD:frontend/src/features/stock/stock-transfer/pages/StockTransferPage.tsx
  const activeBranches = branches.filter(b => b.is_active);
  const fromWarehouses = warehouses.filter(w => w.is_active && (formData.from_branch_id === 0 || w.branch_id === formData.from_branch_id));
  const toWarehouses = warehouses.filter(w => w.is_active && (formData.to_branch_id === 0 || w.branch_id === formData.to_branch_id));

  if (viewMode === 'form') return (
    <div className="h-full flex flex-col bg-gray-50/20">
      <StickyFormHeader
        title="บันทึกการโอนย้ายรถออกจากสาขา" icon={TbArrowsTransferDown}
        breadcrumbs={[{ label: 'Stock' }, { label: 'Transfer', active: true }]}
        onBack={() => {
          console.log('Transfer: Back to dashboard');
          setViewMode('dashboard');
        }} 
        onSave={isCancelled ? undefined : handleSubmit}
        onExit={() => setViewMode('dashboard')} 
        onNew={() => handleNew(false)}
        onVoid={(!editingId || isCancelled) ? undefined : () => Alert.info('Coming Soon', 'ระบบยกเลิกแจ้งย้ายกำลังอยู่ระหว่างพัฒนา')}
        recorderName={formData.created_by || userName || '-'}
        recordDate={formatMetaDate(formData.created_date) || '-'}
        docNo={formData.transfer_no || '--'} docLabel="Transfer No." saveLabel="บันทึกใบโอนย้าย"
        leftActions={
          <InquiryButton title="สอบถามใบเรียกเก็บ (Recall Inquiry)"
            data={[{ id: 1, recall_no: 'RECALL-240401', recall_date: '2024-04-01', from_warehouse: 'คลังหน้าร้าน', status: 'Pending' }]}
            columns={[{ key: 'recall_no', label: 'เลขที่ใบเรียกเก็บ' }, { key: 'recall_date', label: 'วันที่' }, { key: 'status', label: 'สถานะ' }]}
            onSelect={r => { setFormData(p => ({ ...p, recall_no: r.recall_no, from_warehouse_id: 1 })); setTargetVehicles([{ id: 901, from_warehouse_id: 1, brand: 'Honda', model_desc: 'Recall Car', color: 'White', type_code: 'Recall', engine_size: '156', chassis_no: 'RCL-001', condition: 'รถใหม่', transfer_status: 'N' } as any]); setActiveTab('vehicles'); }} />
        }
=======
  const activeBranches = (branches || []).filter((b: BranchItem) => b.is_active);
  const fromWarehouses = (warehouses || []).filter((w: WarehouseItem) => w.is_active && (formData.from_branch_id === 0 || w.branch_id === formData.from_branch_id));
  const toWarehouses = (warehouses || []).filter((w: WarehouseItem) => w.is_active && (formData.to_branch_id === 0 || w.branch_id === formData.to_branch_id));

  const renderContent = () => {
    if (viewMode === 'inquiry') return <TransferInquiryView onBack={() => setViewMode('dashboard')} />;
    if (viewMode === 'form') return (
      <div className="h-full flex flex-col bg-gray-50/20">
        <StickyFormHeader
          title={formData.transfer_type === 'warehouse' ? 'รายละเอียดการโอนย้ายคลังภายใน' : 'บันทึกการโอนย้ายรถออกจากสาขา'} 
          icon={formData.transfer_type === 'warehouse' ? TbBuildingWarehouse : TbArrowsTransferDown}
          breadcrumbs={[{ label: 'Stock' }, { label: 'Transfer', active: true }]}
          onBack={() => setViewMode('dashboard')} 
          onSave={isCancelled ? undefined : () => { handleSubmit(); }}
          onExit={() => setViewMode('dashboard')} 
          onNew={() => handleNew(false)}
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
        <div className="flex border-b border-gray-100 bg-white px-8 pt-2 shrink-0 shadow-sm relative z-40">
          <button onClick={() => setActiveTab('header')} className={`px-8 py-5 text-sm border-b-[3px] relative -mb-[px] ${activeTab === 'header' ? 'text-gray-950 border-orange-500 font-bold' : 'text-gray-400 font-bold hover:text-gray-600 border-transparent'}`}>
            <div className="flex items-center gap-3">
              {formData.transfer_type === 'warehouse' ? (
                <TbBuildingWarehouse size={20} className={activeTab === 'header' ? 'text-orange-500' : 'text-gray-300'} />
              ) : (
                <TbArrowsTransferDown size={20} className={activeTab === 'header' ? 'text-orange-500' : 'text-gray-300'} />
              )}
              ข้อมูลการโอนย้าย
            </div>
          </button>
          <button onClick={() => setActiveTab('vehicles')} className={`px-8 py-5 text-sm border-b-[3px] relative -mb-[px] ${activeTab === 'vehicles' ? 'text-gray-950 border-orange-500 font-bold' : 'text-gray-400 font-bold hover:text-gray-600 border-transparent'}`}>
            <div className="flex items-center gap-3">
              <TbFileDescription size={20} className={activeTab === 'vehicles' ? 'text-orange-500' : 'text-gray-300'} /> เลือกรถที่จะโอน
              {targetVehicles.length > 0 && <span className="bg-orange-500 text-white rounded-full text-[10px] w-5 h-5 flex items-center justify-center font-bold ml-2">{targetVehicles.length}</span>}
            </div>
          </button>
        </div>
        <div className="flex-1 min-h-0 overflow-auto bg-gray-50/30 p-6">
          {isCancelled && (
            <VoidInformationBanner 
              reason={formData.remark} 
              cancelledBy={formData.cancelled_by || 'System'} 
              recordDate={formData.cancelled_date} 
            />
          )}

          {activeTab === 'header' ? (
            formData.transfer_type === 'warehouse' ? (
              <WarehouseTransferHeaderForm 
                formData={formData as any} 
                handleInputChange={handleInputChange} 
                setModal={(key, val) => {
                  if (key === 'branch') setModal('fromBranch', val);
                  else setModal(key, val);
                }} 
                activeBranches={activeBranches} 
                branchWarehouses={warehouses.filter((w: WarehouseItem) => w.is_active && (formData.from_branch_id === 0 || w.branch_id === formData.from_branch_id))}
                userName={userName} 
                isReadOnly={isCancelled || formData.status === 'completed'}
              />
            ) : (
              <TransferHeaderForm formData={formData} handleInputChange={handleInputChange} setModal={setModal} activeBranches={activeBranches} fromWarehouses={fromWarehouses} toWarehouses={toWarehouses} userName={userName} isReadOnly={isCancelled || formData.status === 'completed'} />
            )
          ) : (
            <TransferVehicleSelection sourceVehicles={filteredSource} targetVehicles={targetVehicles} selectedSourceIds={selectedSourceIds} selectedTargetIds={selectedTargetIds} searchTerm={stockSearchTerm} onSearchChange={setStockSearchTerm} onToggleSource={toggleSource} onToggleTarget={toggleTarget} onMoveToTarget={moveToTarget} onMoveToSource={moveToSource} warehouses={warehouses} fromWarehouseName={warehouses.find(w => w.id === formData.from_warehouse_id)?.warehouse_name} toWarehouseName={warehouses.find(w => w.id === formData.to_warehouse_id)?.warehouse_name} isReadOnly={isCancelled || formData.status === 'completed'} />
          )}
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
        <ActionSpeedDial actions={['transfer_form']} onAction={action => { if (action === 'transfer_form') Alert.info('กำลังพิมพ์ใบโอนย้าย...', 'ระบบกำลังเตรียมไฟล์เพื่อดาวน์โหลด'); }} />
      </div>
    );
    return (
      <TransferDashboard
        savedItems={savedItems} paginatedHistory={paginatedHistory}
        branches={branches} warehouses={warehouses}
        statusFilter={statusFilter} setStatusFilter={setStatusFilter}
        historySearchTerm={historySearchTerm} setHistorySearchTerm={setHistorySearchTerm}
        currentPage={currentPage} setCurrentPage={setCurrentPage}
        pageSize={pageSize} setPageSize={setPageSize}
        onNew={() => handleNew(true)}
        onRowClick={item => {
          setFormData(item); setEditingId(item.id);
          setTargetVehicles(item.vehicles?.map((v: any) => ({ ...v, model_desc: v.model, engine_size: v.cc?.toString(), type_code: v.type })) || []);
          setViewMode('form');
        }}
        onNavigateWarehouse={() => navigate('/stock/transfer/warehouse')}
        onNavigateApproval={() => navigate('/stock/transfer/approval')}
        onNavigateReceiving={() => navigate('/stock/transfer/receiving')}
        onOpenInquiry={() => setViewMode('inquiry')}
>>>>>>> 44f17c4e4a49ce39adba1ae11a3165b483a92c4b:frontend/src/features/stock/tf/stock-transfer/pages/StockTransferPage.tsx
      />
      <div className="flex border-b border-gray-100 bg-white px-8 pt-2 shrink-0 shadow-sm relative z-40">
        <button onClick={() => setActiveTab('header')} className={`px-8 py-5 text-sm border-b-[3px] relative -mb-[px] ${activeTab === 'header' ? 'text-gray-950 border-orange-500 font-bold' : 'text-gray-400 font-bold hover:text-gray-600 border-transparent'}`}>
          <div className="flex items-center gap-3"><TbArrowsTransferDown size={20} className={activeTab === 'header' ? 'text-orange-500' : 'text-gray-300'} /> ข้อมูลการโอนย้าย</div>
        </button>
        <button onClick={() => setActiveTab('vehicles')} className={`px-8 py-5 text-sm border-b-[3px] relative -mb-[px] ${activeTab === 'vehicles' ? 'text-gray-950 border-orange-500 font-bold' : 'text-gray-400 font-bold hover:text-gray-600 border-transparent'}`}>
          <div className="flex items-center gap-3">
            <TbFileDescription size={20} className={activeTab === 'vehicles' ? 'text-orange-500' : 'text-gray-300'} /> เลือกรถที่จะโอน
            {targetVehicles.length > 0 && <span className="bg-orange-500 text-white rounded-full text-[10px] w-5 h-5 flex items-center justify-center font-bold ml-2">{targetVehicles.length}</span>}
          </div>
        </button>
      </div>
      <div className="flex-1 min-h-0 overflow-auto bg-gray-50/30 p-6">
        {/* ── Void Information Banner (Global for transfer form) ── */}
        {isCancelled && (
          <VoidInformationBanner 
            reason={formData.remark} 
            cancelledBy={formData.cancelled_by || 'System'} 
            createdDate={formData.cancelled_date} 
          />
        )}

        {activeTab === 'header' ? (
          <TransferHeaderForm formData={formData} handleInputChange={handleInputChange} setModal={setModal} activeBranches={activeBranches} fromWarehouses={fromWarehouses} toWarehouses={toWarehouses} userName={userName} isReadOnly={isCancelled} />
        ) : (
          <TransferVehicleSelection sourceVehicles={filteredSource} targetVehicles={targetVehicles} selectedSourceIds={selectedSourceIds} selectedTargetIds={selectedTargetIds} searchTerm={stockSearchTerm} onSearchChange={setStockSearchTerm} onToggleSource={toggleSource} onToggleTarget={toggleTarget} onMoveToTarget={moveToTarget} onMoveToSource={moveToSource} warehouses={warehouses} fromWarehouseName={warehouses.find(w => w.id === formData.from_warehouse_id)?.warehouse_name} toWarehouseName={warehouses.find(w => w.id === formData.to_warehouse_id)?.warehouse_name} isReadOnly={isCancelled} />
        )}
      </div>
      <LookupModal open={modals.recall} title="สอบถามใบเรียกเก็บ" data={[]} columns={[]} onSelect={() => {}} onClose={() => setModal('recall', false)} />
      <LookupModal open={modals.fromBranch} title="เลือกสาขาต้นทาง" data={activeBranches} columns={[{ key: 'branch_name', label: 'ชื่อสาขา' }]} onSelect={b => { handleInputChange('from_branch_id', b.id); handleInputChange('from_warehouse_id', 0); setModal('fromBranch', false); }} onClose={() => setModal('fromBranch', false)} />
      <LookupModal open={modals.fromWarehouse} title="เลือกคลังต้นทาง" data={fromWarehouses} columns={[{ key: 'warehouse_name', label: 'ชื่อคลัง' }]} onSelect={w => { handleInputChange('from_warehouse_id', w.id); setModal('fromWarehouse', false); }} onClose={() => setModal('fromWarehouse', false)} />
      <LookupModal open={modals.toBranch} title="เลือกสาขาปลายทาง" data={activeBranches} columns={[{ key: 'branch_name', label: 'ชื่อสาขา' }]} onSelect={b => { handleInputChange('to_branch_id', b.id); handleInputChange('to_warehouse_id', 0); setModal('toBranch', false); }} onClose={() => setModal('toBranch', false)} />
      <LookupModal open={modals.toWarehouse} title="เลือกคลังปลายทาง" data={toWarehouses} columns={[{ key: 'warehouse_name', label: 'ชื่อคลัง' }]} onSelect={w => { handleInputChange('to_warehouse_id', w.id); setModal('toWarehouse', false); }} onClose={() => setModal('toWarehouse', false)} />
      <LookupModal open={modals.staff} title="เลือกพนักงานส่งโอน" data={[{ id: 1, emp_code: 'ES001', name: 'นายสมชาย ใจดี' }]} columns={[{ key: 'emp_code', label: 'รหัส' }, { key: 'name', label: 'ชื่อ' }]} onSelect={s => { handleInputChange('transfer_staff_id', `${s.emp_code} - ${s.name}`); setModal('staff', false); }} onClose={() => setModal('staff', false)} />
      <LookupModal open={modals.receiver} title="เลือกพนักงานรับโอน" data={[{ id: 1, emp_code: 'ER001', name: 'นายมานะ ขยันงาน' }]} columns={[{ key: 'emp_code', label: 'รหัส' }, { key: 'name', label: 'ชื่อ' }]} onSelect={s => { handleInputChange('receiver_staff_id', `${s.emp_code} - ${s.name}`); setModal('receiver', false); }} onClose={() => setModal('receiver', false)} />
      <LookupModal open={modals.approver} title="เลือกผู้อนุมัติ" data={[{ id: 1, emp_code: 'APP001', name: 'ผู้จัดการ ประหยัด' }]} columns={[{ key: 'emp_code', label: 'รหัส' }, { key: 'name', label: 'ชื่อ' }]} onSelect={s => { handleInputChange('approver_id', `${s.emp_code} - ${s.name}`); setModal('approver', false); }} onClose={() => setModal('approver', false)} />
      <ScrollToTop />
      <ActionSpeedDial actions={['transfer_form']} onAction={action => { if (action === 'transfer_form') Alert.info('กำลังพิมพ์ใบโอนย้าย...', 'ระบบกำลังเตรียมไฟล์เพื่อดาวน์โหลด'); }} />
    </div>
  );

  return (
    <TransferDashboard
      savedItems={savedItems} paginatedHistory={paginatedHistory} filteredHistory={filteredHistory}
      branches={branches} warehouses={warehouses}
      statusFilter={statusFilter} setStatusFilter={setStatusFilter}
      historySearchTerm={historySearchTerm} setHistorySearchTerm={setHistorySearchTerm}
      currentPage={currentPage} setCurrentPage={setCurrentPage}
      pageSize={pageSize} setPageSize={setPageSize}
      userName={userName}
      onNew={() => handleNew(true)}
      onRowClick={item => {
        setFormData(item); setEditingId(item.id);
        setTargetVehicles(item.vehicles?.map((v: any) => ({ ...v, model_desc: v.model, engine_size: v.cc?.toString(), type_code: v.type })) || []);
        setViewMode('form');
      }}
      onNavigateWarehouse={() => navigate('/stock/transfer/warehouse')}
      onNavigateApproval={() => navigate('/stock/transfer/approval')}
      onNavigateReceiving={() => navigate('/stock/transfer/receiving')}
    />
  );
};

export default StockTransferPage;
