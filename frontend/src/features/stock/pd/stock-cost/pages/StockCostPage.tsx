import { useState, useMemo, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useLeaveConfirmation } from '@/regionAPI/hooks/useLeaveConfirmation';
import { Alert } from '@/utils/sweetalert';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { useDocumentGenerator } from '@/features/parameters/setup-document/setup-number/hooks/useDocumentGenerator';
import { TbCurrencyBaht, TbReceiptTax, TbArrowLeft, TbFileDescription } from 'react-icons/tb';
import {
  ScrollToTop,
  StickyFormHeader,
  InquiryButton,
  PageHeader,
  ActionSpeedDial,
  VoidModal,
  VoidInformationBanner,
  DateFilterValue,
  StepFormLayout,
  PageTitle
} from '../../../components';
import { useStockCostForm } from '../hooks/useStockCostForm';
import CostInformationForm from '../components/CostInformationForm';
import CostVehicleForm from '../components/CostVehicleForm';
import CostLookupModals from '../components/CostLookupModals';
import PurchaseTaxReportSetup from '../components/PurchaseTaxReportSetup';
import PurchaseTaxReportView from '../components/PurchaseTaxReportView';
import type { PurchaseTaxReportFilter } from '../types';
import type { BranchItem } from '../../../types';
import { BodyText, SectionTitle } from '@/components/data-display/Typography';

const formatMetaDate = (dateStr?: string) => {
  if (!dateStr) return '-';
  try {
    const date = new Date(dateStr);
    return date.toLocaleString('th-TH', { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
  } catch { return dateStr; }
};

const StockCostPage = () => {
  const auth = useAuth();
  const account = auth?.account;
  const userName = account ? `${account.acc_fname} ${account.acc_lname}` : 'แอดมินระบบ';
  const location = useLocation();
  const navigate = useNavigate();

  const {
    items, formData, setFormData, vehicleList, setVehicleList,
    branches, uiEmployees, isFormOpen, setIsFormOpen,
    activeTab, setActiveTab, modals, setModalOpen, editingId,
    handleEdit, requestCancel, handleSave, resetForm,
    handleLookupReceive, creditorOptions, receiveItems, dueDate,
    amountBeforeTaxValue, vatAmountValue, totalAmountIncTaxValue,
  } = useStockCostForm();

  const { generateDocumentNumber } = useDocumentGenerator();

  useEffect(() => {
    if (location.state?.editItem) {
      setIsFormOpen(true);
      handleEdit(location.state.editItem);
      // clear the state so it doesn't re-trigger on refresh
      window.history.replaceState({}, document.title);
    } else {
      resetForm();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const isTransactionActive = isFormOpen && Boolean(formData.cost_code || editingId);

  const handleNew = (isQuickAction = false) => {
    const startNew = () => { 
      resetForm(); 
      setActiveTab('cost'); 
      setIsFormOpen(true); 
      setReportView(false); 
      setReportFilters(null);
      
      // Generate cost_code when explicitly starting a new transaction
      const defaultBranchId = formData.branch_id || account?.branch_id || branches[0]?.id;
      const branchInfo = branches.find(b => b.id === defaultBranchId);
      const branchCode = branchInfo?.branch_code || account?.branch_code || 'B01';
      const newCode = generateDocumentNumber('PCO', branchCode);
      setFormData(prev => ({ ...prev, cost_code: newCode, branch_id: defaultBranchId || 0 }));
    };
    
    if (isTransactionActive) {
      Alert.confirm('ยกเลิกรายการ?', 'คุณต้องการยกเลิกการทำรายการนี้ใช่หรือไม่? ข้อมูลที่กรอกไว้จะถูกล้างทั้งหมด').then(r => {
        if (r.isConfirmed) {
          setIsFormOpen(false);
          resetForm();
        }
      });
      return;
    }

    if (isQuickAction) { startNew(); return; }
    startNew();
  };

  const { handleGoBack } = useLeaveConfirmation({
    shouldConfirm: isFormOpen && Boolean(formData.cost_code || editingId),
    onConfirmLeave: () => {
      setIsFormOpen(false);
      resetForm();
    },
    backUrl: '/stock/cost/history'
  });

  const handleSaveRedirect = () => {
    if (!formData.receive_ref_no || !formData.branch_id) {
      Alert.warning('ข้อมูลไม่ครบถ้วน', 'กรุณาระบุเอกสารอ้างอิงและสาขา');
      return;
    }
    if (vehicleList.length === 0) {
      Alert.warning('ข้อมูลไม่ครบถ้วน', 'ต้องมีรายการรถอย่างน้อย 1 รายการ');
      setActiveTab('vehicles');
      return;
    }
    handleSave();
    navigate('/stock/cost/history');
  };

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'recorded' | 'pending' | 'cancelled'>('all');
  const [reportView, setReportView] = useState(false);
  const [reportFilters, setReportFilters] = useState<PurchaseTaxReportFilter | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [dateFilterVal, setDateFilterVal] = useState<DateFilterValue>({ mode: 'all' });

  const [itemToVoid, setItemToVoid] = useState<number | null>(null);

  const handleOpenVoidModal = (id: number) => {
    setItemToVoid(id);
    setModalOpen('void', true);
  };

  const handleConfirmVoid = (reason: string) => {
    if (itemToVoid) {
      requestCancel(itemToVoid, reason);
      setModalOpen('void', false);
      setItemToVoid(null);
      Alert.success('ยกเลิกรายการสำเร็จ');
    }
  };

  useEffect(() => {
    if (isFormOpen && !editingId && !formData.cost_code) {
      const defaultBranchId = formData.branch_id || account?.branch_id || branches[0]?.id;
      const branchInfo = branches.find(b => b.id === defaultBranchId);
      const branchCode = branchInfo?.branch_code || account?.branch_code || 'B01';
      const newCode = generateDocumentNumber('CST', branchCode);
      setFormData(prev => ({ ...prev, cost_code: newCode, branch_id: defaultBranchId || 0 }));
    }
  }, [isFormOpen, editingId, formData.cost_code, formData.branch_id, branches, generateDocumentNumber, setFormData]);

  const savedItem = editingId ? items.find(i => i.id === editingId) : null;
  const isCancelled = savedItem ? savedItem.status === 'cancelled' : false;
  const isReadOnly = isCancelled || formData.status !== 'pending';

  const handleVehicleCostChange = (id: any, val: any) => {
    setVehicleList(prev => prev.map(v => v.id === id ? { ...v, cost_price: val } : v));
  };

  const renderCostForm = () => (
    <StepFormLayout
      header={
        <StickyFormHeader
          title="บันทึกต้นทุนมอเตอร์ไซค์" icon={TbCurrencyBaht}
          onBack={handleGoBack} 
          onSave={isCancelled ? undefined : handleSaveRedirect}
          onNew={() => handleNew(false)}
          newLabel={isTransactionActive ? 'ยกเลิกรายการ' : 'เริ่มรายการใหม่'}
          onVoid={(!editingId || isCancelled) ? undefined : () => handleOpenVoidModal(editingId)}
          recorderName={formData.created_by || userName || '-'}
          recordDate={formatMetaDate(formData.created_date) || '-'}
          docNo={formData.cost_code || '--'} docLabel="Cost ID" saveLabel="บันทึกข้อมูล"
          leftActions={
            <InquiryButton title="สอบถามเอกสารต้นทุน"
              columns={[{ key: 'cost_code', label: 'เลขที่ต้นทุน' }, { key: 'receive_ref_no', label: 'เลขใบรับ' }, { key: 'creditor_name', label: 'ผู้จำหน่าย' }]}
              data={items} onSelect={handleEdit} />
          }
        />
      }
      steps={[
        {
          id: 'cost',
          title: 'ข้อมูลต้นทุนหลัก',
          subtitle: 'บันทึกรายละเอียดต้นทุนบิล',
          isActive: activeTab === 'cost',
          onClick: () => setActiveTab('cost')
        },
        {
          id: 'vehicles',
          title: 'รายการเลขถังรถ',
          subtitle: `${vehicleList.filter((v: any) => v._isSelected !== false).length}/${vehicleList.length} รายการรถ`,
          isActive: activeTab === 'vehicles',
          onClick: () => setActiveTab('vehicles')
        }
      ]}
    >
      <div className="relative flex-1 bg-white rounded-xl shadow-sm border border-zinc-200 flex flex-col min-w-0">
        {(!isTransactionActive && !editingId) && (
           <div 
              className="absolute inset-0 z-50 bg-white/30 cursor-pointer rounded-xl"
              onClick={() => Alert.info('แจ้งเตือน', 'กรุณากดปุ่ม "เริ่มรายการใหม่" เพื่อเปิดใช้งานฟอร์ม')}
           />
        )}
        <div className="px-6 py-4 border-b border-zinc-100 flex items-center justify-between">
          <div className="flex items-center gap-2 text-zinc-800">
            {activeTab === 'cost' ? (
              <><TbCurrencyBaht className="text-primary-500 w-6 h-6" /> <PageTitle>ข้อมูลต้นทุนหลัก</PageTitle></>
            ) : (
              <><TbFileDescription className="text-primary-500 w-6 h-6" /> <PageTitle>รายการเลขถังรถ</PageTitle></>
            )}
          </div>
          <BodyText as="span" className="px-3 py-1.5 bg-primary-50 border border-primary-100 rounded-lg text-xs font-medium text-primary-600 uppercase tracking-widest italic">
            {editingId ? `View Mode / ${formData.cost_code}` : 'รายการใหม่'}
          </BodyText>
        </div>

        <div className="p-6">
          {isCancelled && savedItem && (
            <div className="mb-6">
              <VoidInformationBanner 
                reason={savedItem.cancel_reason || formData.cancel_reason} 
                cancelledBy={savedItem.cancelled_by || formData.cancelled_by || 'System'} 
                recordDate={savedItem.cancelled_date || formData.cancelled_date} 
              />
            </div>
          )}

          {activeTab === 'cost' ? (
            <CostInformationForm formData={formData} setFormData={setFormData} branches={branches} uiEmployees={uiEmployees}
              openReceiveModal={() => setModalOpen('receive', true)} setBranchModalOpen={() => setModalOpen('branch', true)}
              setEmployeeModalOpen={() => setModalOpen('employee', true)} setCreditorModalOpen={() => setModalOpen('creditor', true)}
              dueDate={dueDate as string} isReadOnly={isReadOnly} />
          ) : (
            <CostVehicleForm vehicleList={vehicleList} setVehicleList={setVehicleList} vatRate={formData.vat_rate} isReadOnly={isReadOnly}
              handleVehicleCostChange={handleVehicleCostChange}
              amountBeforeTaxValue={amountBeforeTaxValue} vatAmountValue={vatAmountValue} totalAmountIncTaxValue={totalAmountIncTaxValue} />
          )}
        </div>
      </div>
    </StepFormLayout>
  );



  return (
    <div className="space-y-6 relative min-h-0 bg-white">
      {renderCostForm()}
      <CostLookupModals
        branchModalOpen={modals.branch} onCloseBranch={() => setModalOpen('branch', false)}
        activeBranches={branches.filter((b: BranchItem) => b.is_active)} onSelectBranch={(b: any) => { setFormData(p => ({ ...p, branch_id: Number(b.branch_id) })); setModalOpen('branch', false); }}
        employeeModalOpen={modals.employee} onCloseEmployee={() => setModalOpen('employee', false)}
        uiEmployees={uiEmployees} onSelectEmployee={(row: any) => { setFormData(p => ({ ...p, receiver_id: row.employee_code })); setModalOpen('employee', false); }}
        creditorModalOpen={modals.creditor} onCloseCreditor={() => setModalOpen('creditor', false)}
        creditorOptions={creditorOptions} onSelectCreditor={(row: any) => { setFormData(p => ({ ...p, creditor_name: String(row.creditor_name ?? ''), supplier_id: String(row.creditor_code ?? '') })); setModalOpen('creditor', false); }}
        receiveModalOpen={modals.receive} onCloseReceive={() => setModalOpen('receive', false)}
        receiveItems={receiveItems} onSelectReceive={(row: any) => { handleLookupReceive(row.receive_id); setModalOpen('receive', false); }}
      />
      <VoidModal
        open={modals.void}
        onClose={() => setModalOpen('void', false)}
        onConfirm={handleConfirmVoid}
        title="ยกเลิกบันทึกต้นทุน"
        docNo={items.find(i => i.id === itemToVoid)?.cost_code || '--'}
        docType="ใบบันทึกต้นทุนมอเตอร์ไซค์"
        requestedBy={userName}
        voidDate={new Date().toLocaleDateString('th-TH')}
      />
      <ScrollToTop />
      <ActionSpeedDial actions={['receipt']} onAction={action => { if (action === 'receipt') Alert.info('กำลังเตรียมใบรับสินค้า...', 'ระบบกำลังประมวลผลเอกสารเพื่อดาวน์โหลด'); }} />
    </div>
  );
};

export default StockCostPage;
