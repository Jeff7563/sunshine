import { useState, useMemo, useEffect } from 'react';
import { FaPlus } from 'react-icons/fa6';
import { TbArrowsTransferDown, TbFileDescription, TbShieldCheck, TbBuildingWarehouse, TbPackageImport } from 'react-icons/tb';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { Alert } from '@/utils/sweetalert';

import { useStockBranch } from '../../stock-branch/hooks/useStockBranch';
import { useStockWarehouse } from '../../stock-warehouse/hooks/useStockWarehouse';
import { LookupModal, ScrollToTop, StickyFormHeader, InquiryButton, ActionSpeedDial } from '../../components';

import { useTransferForm } from '../hooks/useTransferForm';
import { useTransferVehicles } from '../hooks/useTransferVehicles';
import type { TransferBranchFormData, TransferBranchVehicle } from '../types';

// Shared Components
import TransferHeaderForm from '../components/TransferHeaderForm';
import TransferVehicleSelection from '../components/TransferVehicleSelection';
import TransferSummaryCards from '../components/TransferSummaryCards';
import TransferHistoryTable from '../components/TransferHistoryTable';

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
    return date.toLocaleString('th-TH', { 
      year: 'numeric', month: 'short', day: 'numeric',
      hour: '2-digit', minute: '2-digit'
    });
  } catch { return dateStr; }
};

const StockTransferPage = () => {
  const navigate = useNavigate();
  const auth = useAuth();
  const account = auth?.account;
  const userName = (account as any)?.display_name || (account as any)?.username || 'User';

  const { items: branches } = useStockBranch();
  const { items: warehouses } = useStockWarehouse();

  const [viewMode, setViewMode] = useState<'dashboard' | 'form'>('dashboard');
  const [activeTab, setActiveTab] = useState<'header' | 'vehicles'>('header');
  const [historySearchTerm, setHistorySearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [statusFilter, setStatusFilter] = useState('all');

  // --- Controllers (Hooks) ---
  const {
    formData, setFormData, modals, setModal, handleInputChange, resetForm, confirmReset
  } = useTransferForm<TransferBranchFormData, any>(emptyForm, {
    fromBranch: false, fromWarehouse: false, toBranch: false, toWarehouse: false,
    staff: false, receiver: false, approver: false, recall: false, carrier: false
  });

  const {
    sourceVehicles, targetVehicles, filteredSource, selectedSourceIds, selectedTargetIds,
    searchTerm: stockSearchTerm, setSearchTerm: setStockSearchTerm,
    toggleSource, toggleTarget, moveToTarget, moveToSource, resetSelection, setSourceVehicles, setTargetVehicles
  } = useTransferVehicles<TransferBranchVehicle>([]);

  // --- Mock History Data ---
  const [savedItems] = useState<any[]>([
    { id: 1, transfer_no: 'TRB-240427-001', transfer_date: '2024-04-27', from_branch_name: 'สาขาเมืองเชียงใหม่', from_warehouse_name: 'คลังหน้าร้าน', to_branch_name: 'สาขาเมืองกรุงเทพฯ', to_warehouse_name: 'คลังสำนักงานใหญ่', status: 'completed', vehicles: [{ id: 101, chassis_no: 'MLH-PCX64-000123', brand: 'Honda', model_desc: 'PCX 160cc' }] },
    { id: 2, transfer_no: 'TRB-240426-045', transfer_date: '2024-04-26', from_branch_name: 'สาขาเมืองขอนแก่น', from_warehouse_name: 'คลังหลังร้าน', to_branch_name: 'สาขาเมืองเชียงใหม่', to_warehouse_name: 'คลังพักรถ', status: 'completed', vehicles: [] },
    { id: 3, transfer_no: 'TRB-240425-012', transfer_date: '2024-04-25', from_branch_name: 'สาขาเมืองกรุงเทพฯ', from_warehouse_name: 'คลังใหญ่', to_branch_name: 'สาขาเมืองขอนแก่น', to_warehouse_name: 'คลังคัดแยก', status: 'cancelled', vehicles: [] },
    { id: 4, transfer_no: 'TRB-240424-089', transfer_date: '2024-04-24', from_branch_name: 'สาขาเมืองเชียงใหม่', from_warehouse_name: 'คลังหน้าร้าน', to_branch_name: 'สาขาแม่โจ้', to_warehouse_name: 'คลังย่อย', status: 'completed', vehicles: [] },
    { id: 5, transfer_no: 'TRB-240423-033', transfer_date: '2024-04-23', from_branch_name: 'สาขาแม่สาย', from_warehouse_name: 'คลังชายแดน', to_branch_name: 'สาขาเชียงราย', to_warehouse_name: 'คลังกลาง', status: 'completed', vehicles: [] },
  ]);

  const filteredHistory = useMemo(() => savedItems.filter((i: any) => {
    const matchesSearch = (i.transfer_no || '').toLowerCase().includes(historySearchTerm.toLowerCase()) ||
                         (i.from_branch_name || '').toLowerCase().includes(historySearchTerm.toLowerCase()) ||
                         (i.to_branch_name || '').toLowerCase().includes(historySearchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || 
                         (statusFilter === 'completed' && i.status === 'completed') ||
                         (statusFilter === 'cancelled' && i.status === 'cancelled') ||
                         (statusFilter === 'pending' && i.status === 'pending');
    return matchesSearch && matchesStatus;
  }), [savedItems, historySearchTerm, statusFilter]);

  const paginatedHistory = useMemo(() => {
    return filteredHistory.slice((currentPage - 1) * pageSize, currentPage * pageSize);
  }, [filteredHistory, currentPage, pageSize]);

  // --- Side Effects ---
  useEffect(() => {
    if (viewMode === 'form' && !formData.approved_date) {
      handleInputChange('approved_date', today);
    }
  }, [viewMode, formData.approved_date, handleInputChange]);

  useEffect(() => {
    if (formData.from_warehouse_id > 0) {
      const mocks: any[] = [
        { id: 101, from_warehouse_id: formData.from_warehouse_id, brand: 'Honda', model_desc: 'PCX 160cc', color: 'White-Gold', type_code: 'Standard', engine_size: '156.9', chassis_no: 'MLH-PCX64-000123', condition: 'รถใหม่', transfer_status: 'N', is_recall: true },
        { id: 102, from_warehouse_id: formData.from_warehouse_id, brand: 'Honda', model_desc: 'Wave 125i', color: 'Blue/Black', type_code: 'Cast wheel', engine_size: '123.9', chassis_no: 'MLH-WVE65-000456', condition: 'รถใหม่', transfer_status: 'N' },
        { id: 103, from_warehouse_id: formData.from_warehouse_id, brand: 'Yamaha', model_desc: 'NMAX 155', color: 'Power Grey', type_code: 'Connected', engine_size: '155.0', chassis_no: 'MLY-NM67-000789', condition: 'มือสอง', transfer_status: 'N' },
      ];
      setSourceVehicles(mocks);
      setTargetVehicles([]);
    } else {
      setSourceVehicles([]);
    }
  }, [formData.from_warehouse_id, setSourceVehicles, setTargetVehicles]);

  // --- Handlers ---
  const handleNew = (isQuickAction = false) => {
    const reset = () => {
      resetForm({ ...emptyForm, transfer_no: `TRB-${today.replace(/-/g, '').slice(2)}-001` });
      resetSelection([]);
      setActiveTab('header');
      setViewMode('form');
    };
    if (isQuickAction) reset();
    else confirmReset(reset);
  };

  const handleSubmit = () => {
    if (!formData.transfer_no || !formData.from_branch_id || !formData.to_branch_id) {
      Alert.warning('กรุณากรอกข้อมูลให้ครบ', 'กรุณาระบุเลขที่โอน สาขาต้นทาง และสาขาปลายทาง');
      return;
    }
    if (targetVehicles.length === 0) {
      Alert.warning('ไม่มีรายการรถ', 'กรุณาเลือกรถที่ต้องการโอนย้ายอย่างน้อย 1 คัน');
      return;
    }
    const hasRecall = targetVehicles.some(v => (v as any).is_recall);
    if (hasRecall && !formData.recall_no) {
      Alert.fire({ icon: 'error', title: 'ไม่สามารถโอนย้ายได้', text: 'ตรวจพบรถที่รอโอนบางคันติดสถานะเรียกเก็บ (Recall) กรุณาระบุ "เลขที่อ้างอิง Recall" ก่อนทำการบันทึก', confirmButtonColor: '#e11d48' });
      setActiveTab('header');
      return;
    }
    Alert.toast('บันทึกสำเร็จ', 'success');
    setViewMode('dashboard');
  };

  const activeBranches = branches.filter(b => b.is_active);
  const fromWarehouses = warehouses.filter(w => w.is_active && (formData.from_branch_id === 0 || w.branch_id === formData.from_branch_id));
  const toWarehouses = warehouses.filter(w => w.is_active && (formData.to_branch_id === 0 || w.branch_id === formData.to_branch_id));

  // --- Render Sections ---
  if (viewMode === 'form') {
    return (
      <div className="h-full flex flex-col bg-gray-50/20">
        <StickyFormHeader
          title="บันทึกการโอนย้ายรถออกจากสาขา" icon={TbArrowsTransferDown}
          breadcrumbs={[{ label: 'Stock' }, { label: 'Transfer', active: true }]}
          onBack={() => setViewMode('dashboard')} onSave={handleSubmit}
          onExit={() => setViewMode('dashboard')} onNew={() => handleNew(false)}
          recorderName={formData.created_by || userName || '-'}
          recordDate={formatMetaDate(formData.created_date) || '-'}
          docNo={formData.transfer_no || '--'} docLabel="Transfer No." saveLabel="บันทึกใบโอนย้าย"
          leftActions={
            <InquiryButton
              title="สอบถามใบเรียกเก็บ (Recall Inquiry)"
              data={[{ id: 1, recall_no: 'RECALL-240401', recall_date: '2024-04-01', from_warehouse: 'คลังหน้าร้าน', status: 'Pending' }]}
              columns={[{ key: 'recall_no', label: 'เลขที่ใบเรียกเก็บ' }, { key: 'recall_date', label: 'วันที่' }, { key: 'status', label: 'สถานะ' }]}
              onSelect={r => {
                setFormData(p => ({ ...p, recall_no: r.recall_no, from_warehouse_id: 1 }));
                setTargetVehicles([{ id: 901, from_warehouse_id: 1, brand: 'Honda', model_desc: 'Recall Car', color: 'White', type_code: 'Recall', engine_size: '156', chassis_no: 'RCL-001', condition: 'รถใหม่', transfer_status: 'N' } as any]);
                setActiveTab('vehicles');
              }}
            />
          }
        />

        <div className="flex border-b border-gray-100 bg-white px-8 pt-2 shrink-0 shadow-sm relative z-40">
          <button onClick={() => setActiveTab('header')} className={`px-8 py-5 text-sm border-b-[3px] relative -mb-[px] ${activeTab === 'header' ? 'text-gray-950 border-orange-500 font-bold' : 'text-gray-400 font-bold hover:text-gray-600 border-transparent'}`}>
            <div className="flex items-center gap-3"><TbArrowsTransferDown size={20} className={activeTab === 'header' ? 'text-orange-500' : 'text-gray-300'} /> ข้อมูลการโอนย้าย </div>
          </button>
          <button onClick={() => setActiveTab('vehicles')} className={`px-8 py-5 text-sm border-b-[3px] relative -mb-[px] ${activeTab === 'vehicles' ? 'text-gray-950 border-orange-500 font-bold' : 'text-gray-400 font-bold hover:text-gray-600 border-transparent'}`}>
            <div className="flex items-center gap-3">
              <TbFileDescription size={20} className={activeTab === 'vehicles' ? 'text-orange-500' : 'text-gray-300'} /> เลือกรถที่จะโอน 
              {targetVehicles.length > 0 && <span className="bg-orange-500 text-white rounded-full text-[10px] w-5 h-5 flex items-center justify-center font-bold ml-2">{targetVehicles.length}</span>}
            </div>
          </button>
        </div>

        <div className="flex-1 min-h-0 overflow-auto bg-gray-50/30 p-6">
          {activeTab === 'header' ? (
            <TransferHeaderForm
              formData={formData} handleInputChange={handleInputChange} setModal={setModal}
              activeBranches={activeBranches} fromWarehouses={fromWarehouses} toWarehouses={toWarehouses} userName={userName}
            />
          ) : (
            <TransferVehicleSelection
              sourceVehicles={filteredSource} targetVehicles={targetVehicles}
              selectedSourceIds={selectedSourceIds} selectedTargetIds={selectedTargetIds}
              searchTerm={stockSearchTerm} onSearchChange={setStockSearchTerm}
              onToggleSource={toggleSource} onToggleTarget={toggleTarget}
              onMoveToTarget={moveToTarget} onMoveToSource={moveToSource}
              warehouses={warehouses}
            />
          )}
        </div>

        {/* Modals */}
        <LookupModal open={modals.recall} title="สอบถามใบเรียกเก็บ" data={[]} columns={[]} onSelect={() => {}} onClose={() => setModal('recall', false)} />
        <LookupModal open={modals.fromBranch} title="เลือกสาขาต้นทาง" data={activeBranches} columns={[{ key: 'branch_name', label: 'ชื่อสาขา' }]} onSelect={b => { handleInputChange('from_branch_id', b.id); handleInputChange('from_warehouse_id', 0); setModal('fromBranch', false); }} onClose={() => setModal('fromBranch', false)} />
        <LookupModal open={modals.fromWarehouse} title="เลือกคลังต้นทาง" data={fromWarehouses} columns={[{ key: 'warehouse_name', label: 'ชื่อคลัง' }]} onSelect={w => { handleInputChange('from_warehouse_id', w.id); setModal('fromWarehouse', false); }} onClose={() => setModal('fromWarehouse', false)} />
        <LookupModal open={modals.toBranch} title="เลือกสาขาปลายทาง" data={activeBranches} columns={[{ key: 'branch_name', label: 'ชื่อสาขา' }]} onSelect={b => { handleInputChange('to_branch_id', b.id); handleInputChange('to_warehouse_id', 0); setModal('toBranch', false); }} onClose={() => setModal('toBranch', false)} />
        <LookupModal open={modals.toWarehouse} title="เลือกคลังปลายทาง" data={toWarehouses} columns={[{ key: 'warehouse_name', label: 'ชื่อคลัง' }]} onSelect={w => { handleInputChange('to_warehouse_id', w.id); setModal('toWarehouse', false); }} onClose={() => setModal('toWarehouse', false)} />
        <LookupModal open={modals.staff} title="เลือกพนักงานส่งโอน" data={[{ id: 1, emp_code: 'ES001', name: 'นายสมชาย ใจดี' }]} columns={[{ key: 'emp_code', label: 'รหัส' }, { key: 'name', label: 'ชื่อ' }]} onSelect={s => { handleInputChange('transfer_staff_id', `${s.emp_code} - ${s.name}`); setModal('staff', false); }} onClose={() => setModal('staff', false)} />
        <LookupModal open={modals.receiver} title="เลือกพนักงานรับโอน" data={[{ id: 1, emp_code: 'ER001', name: 'นายมานะ ขยันงาน' }]} columns={[{ key: 'emp_code', label: 'รหัส' }, { key: 'name', label: 'ชื่อ' }]} onSelect={s => { handleInputChange('receiver_staff_id', `${s.emp_code} - ${s.name}`); setModal('receiver', false); }} onClose={() => setModal('receiver', false)} />
        <LookupModal open={modals.approver} title="เลือกผู้อนุมัติ" data={[{ id: 1, emp_code: 'APP001', name: 'ผู้จัดการ ประหยัด' }]} columns={[{ key: 'emp_code', label: 'รหัส' }, { key: 'name', label: 'ชื่อ' }]} onSelect={s => { handleInputChange('approver_id', `${s.emp_code} - ${s.name}`); setModal('approver', false); }} onClose={() => setModal('approver', false)} />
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
  }

  // ========== Dashboard ==========
  return (
    <div className="space-y-6 p-8">
      <section className="bg-white rounded-2xl border border-gray-200 shadow-sm p-8 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-orange-50 rounded-full blur-3xl opacity-40 -translate-y-1/2 translate-x-1/2" />
        <div className="relative z-10">
          <div className="flex items-center gap-4 mb-8">
            <div className="p-3 bg-orange-50 rounded-xl border border-orange-100 text-orange-500 shadow-sm"><TbArrowsTransferDown size={32} /></div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900 tracking-tight">การจัดการโอนย้ายรถออกจากสาขา</h1>
            </div>
          </div>
          <h3 className="text-xl font-semibold text-gray-800 tracking-tight mb-4 px-1">รายการบันทึกด่วน</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
            <QuickActionCard 
              icon={FaPlus} 
              title="สร้างใบโอนใหม่" 
              desc="เปิดเอกสารบันทึกการโอนย้ายรถข้ามไปสาขาอื่น" 
              onClick={() => handleNew(true)} 
            />
            <QuickActionCard 
              icon={TbBuildingWarehouse} 
              title="โอนย้ายคลัง" 
              desc="โอนย้ายรถระหว่างคลังภายในสาขาเดียวกัน" 
              onClick={() => navigate('/stock/transfer/warehouse')} 
            />
            <QuickActionCard 
              icon={TbPackageImport} 
              title="รับรถโอนย้าย" 
              desc="บันทึกรับรถที่โอนย้ายมาจากสาขาอื่นเข้าคลัง" 
              onClick={() => navigate('/stock/transfer/receiving')} 
            />
            <QuickActionCard 
              icon={TbShieldCheck} 
              title="อนุมัติโอนย้าย" 
              desc="ตรวจสอบและอนุมัติเอกสารโอนย้ายทั้งหมด" 
              onClick={() => navigate('/stock/transfer/approval')} 
            />
          </div>
        </div>
      </section>

      <TransferSummaryCards items={savedItems} statusFilter={statusFilter} setStatusFilter={setStatusFilter} />
      
      <TransferHistoryTable
        items={paginatedHistory} searchTerm={historySearchTerm} setSearchTerm={setHistorySearchTerm}
        currentPage={currentPage} pageSize={pageSize}
        onPageChange={setCurrentPage} onPageSizeChange={s => { setPageSize(s); setCurrentPage(1); }}
        onRowClick={item => { setFormData(item); setTargetVehicles(item.vehicles || []); setViewMode('form'); }}
      />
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

const QuickActionCard = ({ icon: Icon, title, desc, onClick }: any) => {
  return (
    <button 
      onClick={onClick} 
      className="text-left rounded-xl border border-orange-100 bg-gradient-to-br from-orange-50 to-white px-6 py-6 hover:border-orange-300 hover:shadow-md transition-all group shadow-sm"
    >
      <div className="flex items-center gap-3 mb-3">
        <div className="p-2.5 bg-orange-100 text-orange-700 rounded-lg group-hover:bg-orange-500 group-hover:text-white transition-colors shadow-inner border border-orange-200 group-hover:border-orange-600">
          <Icon size={18} />
        </div>
        <p className="font-semibold text-gray-800 text-base group-hover:text-orange-700 transition-colors">{title}</p>
      </div>
      <p className="text-sm font-semibold text-gray-400 leading-relaxed group-hover:text-gray-500 transition-colors">{desc}</p>
    </button>
  );
};

export default StockTransferPage;
