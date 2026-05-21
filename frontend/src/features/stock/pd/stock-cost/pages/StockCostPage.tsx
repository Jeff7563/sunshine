import { useState, useMemo, useEffect } from 'react';
import { Alert } from '@/utils/sweetalert';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { useDocumentGenerator } from '@/features/parameters/setup-number/hooks/useDocumentGenerator';
import { TbCurrencyBaht, TbReceiptTax, TbArrowLeft, TbFileDescription } from 'react-icons/tb';
import {
  ScrollToTop,
  StickyFormHeader,
  InquiryButton,
  PageHeader,
  ActionSpeedDial,
  VoidModal,
  VoidInformationBanner,
  DateFilterValue
} from '../../../components';
import { useStockCostForm } from '../hooks/useStockCostForm';
import CostInformationForm from '../components/CostInformationForm';
import CostVehicleForm from '../components/CostVehicleForm';
import CostLookupModals from '../components/CostLookupModals';
import PurchaseTaxReportSetup from '../components/PurchaseTaxReportSetup';
import PurchaseTaxReportView from '../components/PurchaseTaxReportView';
import CostDashboard from '../components/CostDashboard';
import type { PurchaseTaxReportFilter } from '../types';
import type { Account } from '@/features/auth/types';
import type { BranchItem } from '../../../types';

const formatMetaDate = (dateStr?: string) => {
  if (!dateStr) return '-';
  try {
    const date = new Date(dateStr);
    return date.toLocaleString('th-TH', { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
  } catch { return dateStr; }
};

const StockCostPage = () => {
  const auth = useAuth();
  const account = auth?.account as Account | null;
  const userName = account ? `${account.acc_fname} ${account.acc_lname}` : 'แอดมินระบบ';

  const {
    items, formData, setFormData, vehicleList, setVehicleList,
    branches, uiEmployees, isFormOpen, setIsFormOpen,
    activeTab, setActiveTab, modals, setModalOpen, editingId,
    handleEdit, requestCancel, handleSave, resetForm,
    handleLookupReceive, creditorOptions, receiveItems, dueDate,
    amountBeforeTaxValue, vatAmountValue, totalAmountIncTaxValue,
  } = useStockCostForm();

  const { generateDocumentNumber } = useDocumentGenerator();

  const handleNew = (isQuickAction = false) => {
    const reset = () => { resetForm(); setActiveTab('cost'); setIsFormOpen(true); setReportView(false); setReportFilters(null); };
    if (isQuickAction) { reset(); return; }
    Alert.confirm('เริ่มรายการใหม่?', 'ข้อมูลที่พิมพ์ค้างไว้จะถูกล้างทั้งหมด').then(r => { if (r.isConfirmed) reset(); });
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

  const filteredItems = useMemo(() => items.filter(item => {
    const matchesSearch = item.cost_code.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.receive_ref_no.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.creditor_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.tax_invoice_no?.toLowerCase().includes(searchTerm.toLowerCase());
      
    const matchesStatus = statusFilter === 'all' || item.status === statusFilter;
    
    let matchesDate = true;
    if (dateFilterVal.mode !== 'all' && item.record_date) {
      const rDate = item.record_date.split('T')[0] ?? '';
      if (dateFilterVal.mode === 'range') {
        if (dateFilterVal.from) matchesDate = matchesDate && rDate >= dateFilterVal.from;
        if (dateFilterVal.to) matchesDate = matchesDate && rDate <= dateFilterVal.to;
      } else if (dateFilterVal.mode === 'lt') {
        if (dateFilterVal.value) matchesDate = matchesDate && rDate < dateFilterVal.value;
      } else if (dateFilterVal.mode === 'gt') {
        if (dateFilterVal.value) matchesDate = matchesDate && rDate > dateFilterVal.value;
      }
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
    window.addEventListener('pathname-click', handleNavClick);
    return () => window.removeEventListener('pathname-click', handleNavClick);
  }, [setIsFormOpen]);

  const savedItem = editingId ? items.find(i => i.id === editingId) : null;
  const isCancelled = savedItem ? savedItem.status === 'cancelled' : false;
  const viewMode = (reportFilters && reportView) ? 'report_view' : (reportFilters && !reportView ? 'report_setup' : (isFormOpen ? 'cost' : 'dashboard'));

  const renderContent = () => {
    switch (viewMode) {
      case 'cost':
        return (
          <div className="flex flex-col h-full bg-white">
            <StickyFormHeader
              title="บันทึกต้นทุนมอเตอร์ไซค์" icon={TbCurrencyBaht}
              breadcrumbs={[{ label: 'Stock' }, { label: 'Cost' }, { label: 'Form', active: true }]}
              onBack={() => { resetForm(); setIsFormOpen(false); }} 
              onSave={isCancelled ? () => {} : handleSave}
              onExit={() => setIsFormOpen(false)} 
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
            <div className="sticky top-[73px] z-40 flex border-b border-gray-100 bg-white px-8 pt-2 shrink-0">
              <button type="button" onClick={() => setActiveTab('cost')} className={`px-6 py-4 text-sm transition-all border-b-2 relative -mb-[px] ${activeTab === 'cost' ? 'text-orange-600 border-orange-500 font-bold' : 'text-gray-400 font-semibold hover:text-gray-600 border-transparent'}`}>
                <div className="flex items-center gap-2"><TbCurrencyBaht size={18} /> ข้อมูลต้นทุนหลัก</div>
              </button>
              <button type="button" onClick={() => setActiveTab('vehicles')} className={`px-6 py-4 text-sm transition-all border-b-2 relative -mb-[px] ${activeTab === 'vehicles' ? 'text-orange-600 border-orange-500 font-bold' : 'text-gray-400 font-semibold hover:text-gray-600 border-transparent'}`}>
                <div className="flex items-center gap-2">
                  <TbFileDescription size={18} /> รายการเลขถังรถ
                  {vehicleList.length > 0 && <span className="bg-gray-100 text-gray-500 rounded text-[10px] px-1.5 py-0.5 ml-1">{vehicleList.length}</span>}
                </div>
              </button>
              <div className="flex-1" />
              <div className="flex items-center pr-10">
                <span className="px-3 py-1 bg-orange-50 border border-orange-100 rounded-lg text-[10px] font-bold text-orange-600 uppercase tracking-widest italic">
                  {editingId ? `Edit / ${formData.cost_code}` : 'New Transaction'}
                </span>
              </div>
            </div>
            <div className="flex-1 min-h-0 bg-transparent p-8">
        {isCancelled && savedItem && (
          <VoidInformationBanner 
            reason={savedItem.cancel_reason || formData.cancel_reason} 
            cancelledBy={savedItem.cancelled_by || formData.cancelled_by || 'System'} 
            recordDate={savedItem.cancelled_date || formData.cancelled_date} 
          />
        )}

              {activeTab === 'cost' ? (
                <CostInformationForm formData={formData} setFormData={setFormData} branches={branches} uiEmployees={uiEmployees}
                  openReceiveModal={() => setModalOpen('receive', true)} setBranchModalOpen={() => setModalOpen('branch', true)}
                  setEmployeeModalOpen={() => setModalOpen('employee', true)} setCreditorModalOpen={() => setModalOpen('creditor', true)}
                  dueDate={dueDate as string} editingId={editingId} userName={userName} isReadOnly={isCancelled} />
              ) : (
                <CostVehicleForm vehicleList={vehicleList} vatRate={formData.vat_rate} isReadOnly={isCancelled}
                  handleVehicleCostChange={(id, val) => setVehicleList(prev => prev.map(v => v.id === id ? { ...v, cost_price: val } : v))}
                  amountBeforeTaxValue={amountBeforeTaxValue} vatAmountValue={vatAmountValue} totalAmountIncTaxValue={totalAmountIncTaxValue} />
              )}
            </div>
          </div>
        );

      case 'report_view':
        return (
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

      case 'report_setup':
        return (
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
                onViewReport={filters => { setReportFilters(filters); setReportView(true); }} />
            </div>
          </div>
        );

      default:
        return (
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
