import { useState, useMemo, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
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
import CostDashboard from '../components/CostDashboard';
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
    setIsFormOpen(true);
    if (location.state?.editItem) {
      handleEdit(location.state.editItem);
      // clear the state so it doesn't re-trigger on refresh
      window.history.replaceState({}, document.title);
    } else {
      resetForm();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleNew = (isQuickAction = false) => {
    const reset = () => { resetForm(); setActiveTab('cost'); setIsFormOpen(true); setReportView(false); setReportFilters(null); };
    if (isQuickAction) { reset(); return; }
    Alert.confirm('เริ่มรายการใหม่?', 'ข้อมูลที่พิมพ์ค้างไว้จะถูกล้างทั้งหมด').then(r => { if (r.isConfirmed) reset(); });
  };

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

  const checkDateMatch = (rDate: string, filter: DateFilterValue) => {
    if (filter.mode === 'all') return true;
    if (filter.mode === 'range') return (!filter.from || rDate >= filter.from) && (!filter.to || rDate <= filter.to);
    if (filter.mode === 'lt') return (!filter.value || rDate < filter.value);
    if (filter.mode === 'gt') return (!filter.value || rDate > filter.value);
    return true;
  };

  const filteredItems = useMemo(() => items.filter(item => {
    const sTerm = searchTerm.toLowerCase();
    const matchesSearch = item.cost_code.toLowerCase().includes(sTerm) ||
      item.receive_ref_no.toLowerCase().includes(sTerm) ||
      item.creditor_name.toLowerCase().includes(sTerm) ||
      item.tax_invoice_no?.toLowerCase().includes(sTerm);

    const matchesStatus = statusFilter === 'all' || item.status === statusFilter;

    let matchesDate = true;
    if (dateFilterVal.mode !== 'all' && item.record_date) {
      matchesDate = checkDateMatch(item.record_date.split('T')[0] ?? '', dateFilterVal);
    }

    return matchesSearch && matchesStatus && matchesDate;
  }), [items, searchTerm, statusFilter, dateFilterVal]);

  const paginatedItems = filteredItems.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  useEffect(() => {
    if (isFormOpen && !editingId && !formData.cost_code) {
      const branchInfo = branches.find(b => b.id === formData.branch_id);
      const branchCode = branchInfo?.branch_code || 'B01';
      const newCode = generateDocumentNumber('CST', branchCode);
      setFormData(prev => ({ ...prev, cost_code: newCode }));
    }
  }, [isFormOpen, editingId, formData.cost_code, formData.branch_id, branches, generateDocumentNumber, setFormData]);

  useEffect(() => {
    const handleNavClick = () => { setIsFormOpen(false); setReportView(false); setReportFilters(null); };
    globalThis.addEventListener('pathname-click', handleNavClick);
    return () => globalThis.removeEventListener('pathname-click', handleNavClick);
  }, [setIsFormOpen]);

  const savedItem = editingId ? items.find(i => i.id === editingId) : null;
  const isCancelled = savedItem ? savedItem.status === 'cancelled' : false;
  const isReadOnly = isCancelled || formData.status !== 'pending';

  let viewMode = 'cost';
  if (reportFilters && reportView) viewMode = 'report_view';
  else if (reportFilters && !reportView) viewMode = 'report_setup';

  const handleVehicleCostChange = (id: any, val: any) => {
    setVehicleList(prev => prev.map(v => v.id === id ? { ...v, cost_price: val } : v));
  };

  const renderCostForm = () => (
    <StepFormLayout
      header={
        <StickyFormHeader
          title="บันทึกต้นทุนมอเตอร์ไซค์" icon={TbCurrencyBaht}
          onBack={() => { resetForm(); navigate('/stock/cost/history'); }} 
          onSave={isCancelled ? undefined : handleSaveRedirect}
          onNew={() => handleNew(false)}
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
      <div className="flex-1 bg-white rounded-xl shadow-sm border border-zinc-200 flex flex-col min-w-0">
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

  const renderReportViewMode = () => (
    <PurchaseTaxReportView
      filters={reportFilters!} onBack={() => { setReportView(false); setReportFilters(null); }}
      branchName={branches.find((b: BranchItem) => b.branch_id === reportFilters?.branch_id)?.branch_name || 'ทุกสาขา'}
      data={items.filter(item => {
        if (!reportFilters) return false;
        const itemDate = item.tax_invoice_date || item.record_date;
        return (!reportFilters.date_from || itemDate >= reportFilters.date_from) &&
          (!reportFilters.date_to || itemDate <= reportFilters.date_to) &&
          (reportFilters.branch_id === 0 || item.branch_id === reportFilters.branch_id) &&
          (!reportFilters.creditor_code || item.supplier_id === reportFilters.creditor_code) &&
          item.status === 'recorded';
      })} />
  );

  const renderReportSetupMode = () => (
    <div>
      <div className="bg-white px-8 py-5 border-b border-gray-100 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button onClick={() => { setReportFilters(null); setReportView(false); }} className="p-2.5 bg-gray-50 hover:bg-gray-200 text-gray-500 rounded-xl transition-all"><TbArrowLeft size={16} /></button>
          <PageHeader icon={TbReceiptTax} title="ตั้งค่ารายงานภาษีซื้อ" breadcrumbs={[{ label: 'Cost' }, { label: 'Report Set up' }]} />
        </div>
      </div>
      <div className="p-8">
        <PurchaseTaxReportSetup branches={branches} creditors={creditorOptions}
          onBack={() => { setReportFilters(null); setReportView(false); }}
          onViewReport={(filters: PurchaseTaxReportFilter) => { setReportFilters(filters); setReportView(true); }} />
      </div>
    </div>
  );

  const renderDashboardMode = () => (
    <CostDashboard
      items={items} filteredItems={filteredItems} paginatedItems={paginatedItems}
      branches={branches} searchTerm={searchTerm} setSearchTerm={setSearchTerm}
      statusFilter={statusFilter} setStatusFilter={setStatusFilter}
      dateFilterVal={dateFilterVal} setDateFilterVal={setDateFilterVal}
      currentPage={currentPage} setCurrentPage={setCurrentPage}
      pageSize={pageSize} setPageSize={setPageSize}
      onNew={() => handleNew(true)} onEdit={handleEdit}
      onRequestCancel={handleOpenVoidModal}
    />
  );

  const renderContent = () => {
    switch (viewMode) {
      case 'cost': return renderCostForm();
      case 'report_view': return renderReportViewMode();
      case 'report_setup': return renderReportSetupMode();
      default: return renderDashboardMode();
    }
  };

  return (
    <div className="space-y-6 relative min-h-0 bg-white">
      {renderContent()}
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
