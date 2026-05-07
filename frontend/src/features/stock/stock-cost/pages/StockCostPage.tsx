import { useState, useMemo, useEffect } from 'react';
import { Alert } from '@/utils/sweetalert';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { FaPlus, FaPencil, FaTrash } from 'react-icons/fa6';
import { TbCurrencyBaht, TbReceiptTax, TbFileDescription, TbCalendarSearch, TbArrowLeft } from 'react-icons/tb';
import {
  SearchBar,
  LookupModal,
  ScrollToTop,
  StickyFormHeader,
  SummaryCard,
  InquiryButton,
  PageHeader,
  DashboardMainTable,
  ActionSpeedDial
} from '../../components';
import { formatDate } from '../../utils/formatDate';
import CostInformationForm from '../components/CostInformationForm';
import CostVehicleForm from '../components/CostVehicleForm';
import CostLookupModals from '../components/CostLookupModals';
import PurchaseTaxReportSetup from '../components/PurchaseTaxReportSetup';
import PurchaseTaxReportView from '../components/PurchaseTaxReportView';
import { useStockCostForm } from '../hooks/useStockCostForm';
import type { PurchaseTaxReportFilter, StockCostItem } from '../types';
import type { Account } from '@/features/auth/types';
import type { StockBranch } from '../../stock-branch/types';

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

const StockCostPage = () => {
  const auth = useAuth();
  const account = auth?.account as Account | null;
  const userName = account ? `${account.acc_fname} ${account.acc_lname}` : 'แอดมินระบบ';

  const {
    items,
    formData,
    setFormData,
    vehicleList,
    setVehicleList,
    branches,
    mockEmployees,
    isFormOpen,
    setIsFormOpen,
    activeTab,
    setActiveTab,
    modals,
    setModalOpen,
    editingId,
    handleEdit,
    handleDelete,
    requestCancel,
    handleSave,
    resetForm,
    handleLookupReceive,
    creditorOptions,
    receiveItems,
    dueDate,
    amountBeforeTaxValue,
    vatAmountValue,
    totalAmountIncTaxValue,
  } = useStockCostForm();

  const handleNew = (isQuickAction = false) => {
    const reset = () => {
      resetForm();
      setActiveTab('cost');
      setIsFormOpen(true);
      setReportView(false);
      setReportFilters(null);
    };

    if (isQuickAction) {
      reset();
      return;
    }

    Alert.confirm('เริ่มรายการใหม่?', 'ข้อมูลที่พิมพ์ค้างไว้จะถูกล้างทั้งหมด').then((result) => {
      if (result.isConfirmed) reset();
    });
  };

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'recorded' | 'pending' | 'cancelled'>('all');
  const [reportView, setReportView] = useState(false);
  const [reportFilters, setReportFilters] = useState<PurchaseTaxReportFilter | null>(null);

  const filteredItems = useMemo(() => {
    return items.filter(item => {
      const matchesSearch =
        item.cost_code.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.receive_ref_no.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.creditor_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.tax_invoice_no?.toLowerCase().includes(searchTerm.toLowerCase());

      const matchesStatus = statusFilter === 'all' || item.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [items, searchTerm, statusFilter]);

  useEffect(() => {
    if (isFormOpen && !editingId && !formData.cost_code) {
      const now = new Date();
      const dd = String(now.getDate()).padStart(2, '0');
      const mm = String(now.getMonth() + 1).padStart(2, '0');
      const yyyy = String(now.getFullYear());
      const prefix = `CST-${dd}${mm}${yyyy}-`;
      
      const samePrefixItems = items.filter(i => i.cost_code.startsWith(prefix));
      let nextNum = 1;
      if (samePrefixItems.length > 0) {
        const nums = samePrefixItems.map(i => {
          const parts = i.cost_code.split('-');
          const lastPart = parts[parts.length - 1];
          return parseInt(lastPart, 10) || 0;
        }).filter(n => !isNaN(n));
        if (nums.length > 0) nextNum = Math.max(...nums) + 1;
      }
      
      const newCode = `${prefix}${String(nextNum).padStart(3, '0')}`;
      setFormData(prev => ({ ...prev, cost_code: newCode }));
    }
  }, [isFormOpen, editingId, formData.cost_code, items, setFormData]);

  useEffect(() => {
    const handleNavClick = () => {
      setIsFormOpen(false);
      setReportView(false);
      setReportFilters(null);
    };
    window.addEventListener('pathname-click', handleNavClick);
    return () => window.removeEventListener('pathname-click', handleNavClick);
  }, [setIsFormOpen]);

  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const totalItems = filteredItems.length;
  const paginatedItems = filteredItems.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  const statusBadge = (status: string) => {
    const base = "px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest shadow-sm border whitespace-nowrap";
    switch (status) {
      case 'recorded': return <span className={`${base} bg-emerald-50 text-emerald-600 border-emerald-200`}>✓ บันทึกต้นทุนแล้ว</span>;
      case 'pending': return <span className={`${base} bg-amber-50 text-amber-600 border-amber-200`}>◷ รอดำเนินการ</span>;
      case 'cancelled': return <span className={`${base} bg-red-50 text-red-500 border-red-200`}>✕ ยกเลิกรายการ</span>;
      default: return null;
    }
  };

  const viewMode = (reportFilters && reportView)
    ? 'report_view'
    : (reportFilters && !reportView ? 'report_setup' : (isFormOpen ? 'cost' : 'dashboard'));

  const renderContent = () => {
    switch (viewMode) {
      case 'cost':
        return (
          <div className="  ">
            <div className="flex flex-col h-full bg-white">
              <StickyFormHeader
                title="บันทึกต้นทุนมอเตอร์ไซค์"
                icon={TbCurrencyBaht}
                breadcrumbs={[{ label: 'Stock' }, { label: 'Cost' }, { label: 'Form', active: true }]}
                onBack={() => { resetForm(); setIsFormOpen(false); }}
                onSave={handleSave}
                onExit={() => setIsFormOpen(false)}
                onNew={() => handleNew(false)}
                recorderName={formData.created_by || userName || '-'}
                recordDate={formatMetaDate(formData.created_date) || '-'}
                docNo={formData.cost_code || '--'}
                docLabel="Cost ID"
                saveLabel="บันทึกข้อมูล"
                leftActions={
                  <InquiryButton
                    title="สอบถามเอกสารต้นทุน"
                    columns={[
                      { key: 'cost_code', label: 'เลขที่ต้นทุน' },
                      { key: 'receive_ref_no', label: 'เลขใบรับ' },
                      { key: 'creditor_name', label: 'ผู้จำหน่าย' },
                    ]}
                    data={items}
                    onSelect={handleEdit}
                  />
                }
              />

              {/* Navigation Tabs (Vertical Underline Pattern) */}
              <div className="sticky top-[73px] z-40 flex border-b border-gray-100 bg-white px-8 pt-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setActiveTab('cost')}
                  className={`px-6 py-4 text-sm transition-all border-b-2 relative -mb-[px] ${activeTab === 'cost' ? 'text-orange-600 border-orange-500 font-bold' : 'text-gray-400 font-semibold hover:text-gray-600 border-transparent'}`}
                >
                  <div className="flex items-center gap-2">
                    <TbCurrencyBaht size={18} />
                    ข้อมูลต้นทุนหลัก
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('vehicles')}
                  className={`px-6 py-4 text-sm transition-all border-b-2 relative -mb-[px] ${activeTab === 'vehicles' ? 'text-orange-600 border-orange-500 font-bold' : 'text-gray-400 font-semibold hover:text-gray-600 border-transparent'}`}
                >
                  <div className="flex items-center gap-2">
                    <TbFileDescription size={18} />
                    รายการเลขถังรถ
                    {vehicleList.length > 0 && (
                      <span className="bg-gray-100 text-gray-500 rounded text-[10px] px-1.5 py-0.5 ml-1">
                        {vehicleList.length}
                      </span>
                    )}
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
                {activeTab === 'cost' ? (
                  <div className="  ">
                    <CostInformationForm
                      formData={formData} setFormData={setFormData}
                      branches={branches} mockEmployees={mockEmployees}
                      openReceiveModal={() => setModalOpen('receive', true)}
                      setBranchModalOpen={() => setModalOpen('branch', true)}
                      setEmployeeModalOpen={() => setModalOpen('employee', true)}
                      setCreditorModalOpen={() => setModalOpen('creditor', true)}
                      dueDate={dueDate as string}
                      editingId={editingId}
                      userName={userName}
                    />
                  </div>
                ) : (
                  <div className="  ">
                    <CostVehicleForm
                      vehicleList={vehicleList} vatRate={formData.vat_rate}
                      handleVehicleCostChange={(id, val) => setVehicleList(prev => prev.map(v => v.id === id ? { ...v, cost_price: val } : v))}
                      amountBeforeTaxValue={amountBeforeTaxValue}
                      vatAmountValue={vatAmountValue}
                      totalAmountIncTaxValue={totalAmountIncTaxValue}
                    />
                  </div>
                )}
              </div>
            </div>
          </div>
        );
      case 'report_view':
        return (
          <PurchaseTaxReportView
            filters={reportFilters!}
            onBack={() => { setReportView(false); setReportFilters(null); }}
            branchName={branches.find(b => b.id === reportFilters?.branch_id)?.branch_name || 'ทุกสาขา'}
            data={items.filter(item => {
              if (!reportFilters) return false;
              const itemDate = item.tax_invoice_date || item.record_date;
              const inDateRange = (!reportFilters.date_from || itemDate >= reportFilters.date_from) &&
                (!reportFilters.date_to || itemDate <= reportFilters.date_to);
              const matchesBranch = reportFilters.branch_id === 0 || item.branch_id === reportFilters.branch_id;
              const matchesCreditor = !reportFilters.creditor_code || item.supplier_id === reportFilters.creditor_code;
              const isRecorded = item.status === 'recorded';
              return inDateRange && matchesBranch && matchesCreditor && isRecorded;
            })}
          />
        );
      case 'report_setup':
        return (
          <div className="  ">
            <div className="bg-white px-8 py-5 border-b border-gray-100 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <button onClick={() => { setReportFilters(null); setReportView(false); }} className="p-2.5 bg-gray-50 hover:bg-gray-200 text-gray-500 rounded-xl transition-all">
                  <TbArrowLeft size={16} />
                </button>
                <PageHeader icon={TbReceiptTax} title="ตั้งค่ารายงานภาษีซื้อ" breadcrumbs={[{ label: 'Cost' }, { label: 'Report Set up' }]} />
              </div>
            </div>
            <div className="p-8">
              <PurchaseTaxReportSetup
                branches={branches} creditors={creditorOptions}
                onBack={() => { setReportFilters(null); setReportView(false); }}
                onViewReport={(filters) => { setReportFilters(filters); setReportView(true); }}
              />
            </div>
          </div>
        );
      default:
        return (
          <div className="space-y-6 p-8">
            <section className="bg-white rounded-2xl border border-gray-200 shadow-sm p-8 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-64 h-64 bg-orange-50 rounded-full blur-3xl opacity-40 -translate-y-1/2 translate-x-1/2" />

              <div className="relative z-10">
                <div className="flex items-center gap-4 mb-8">
                  <div className="p-3 bg-orange-50 rounded-xl border border-orange-100 text-orange-500 shadow-sm">
                    <TbCurrencyBaht size={32} />
                  </div>
                  <div>
                    <h1 className="text-2xl font-bold text-gray-900 tracking-tight">ระบบบันทึกต้นทุน</h1>
                  </div>
                </div>
                <h3 className="text-xl font-semibold text-gray-800 tracking-tight mb-4 px-1">รายการบันทึกด่วน</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
                  <button onClick={() => handleNew(true)} className="text-left rounded-xl border border-orange-100 bg-gradient-to-br from-orange-50 to-white px-6 py-6 hover:border-orange-300 hover:shadow-md transition-all  group shadow-sm">
                    <div className="flex items-center gap-3 mb-3">
                      <div className="p-2.5 bg-orange-100 text-orange-700 rounded-lg group-hover:bg-orange-500 group-hover:text-white transition-colors shadow-inner border border-orange-200 group-hover:border-orange-600"><FaPlus size={18} /></div>
                      <p className="font-semibold text-gray-800 text-base group-hover:text-orange-700 transition-colors">บันทึกต้นทุนใหม่</p>
                    </div>
                    <p className="text-sm font-semibold text-gray-400 leading-relaxed group-hover:text-gray-500 transition-colors">ลงรายละเอียดราคาทุนรายคัน อ้างอิงจากใบรับสินค้า</p>
                  </button>
                </div>
              </div>
            </section>

            {/* Summary Row */}
            <section className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
              <SummaryCard
                icon={TbCurrencyBaht}
                label="ยอดเงินทุนสะสม"
                value={items.reduce((s, i) => s + (i.status === 'recorded' ? (Number(i.total_amount_inc_tax) || 0) : 0), 0).toLocaleString()}
                unit="บาท"
                color="orange"
                isActive={statusFilter === 'all'}
                onClick={() => setStatusFilter('all')}
              />
              <SummaryCard
                icon={TbFileDescription}
                label="เอกสารค้างบันทึก"
                value={items.filter(i => i.status === 'pending').length}
                unit="บิล"
                color="amber"
                isActive={statusFilter === 'pending'}
                onClick={() => setStatusFilter('pending')}
              />
              <SummaryCard
                icon={TbCurrencyBaht}
                label="บันทึกสำเร็จวันนี้"
                value={items.filter(i => i.status === 'recorded').length}
                unit="บิล"
                color="emerald"
                isActive={statusFilter === 'recorded'}
                onClick={() => setStatusFilter('recorded')}
              />
              <SummaryCard
                icon={TbCurrencyBaht}
                label="ยกเลิกรายการ"
                value={items.filter(i => i.status === 'cancelled').length}
                unit="บิล"
                color="gray"
                isActive={statusFilter === 'cancelled'}
                onClick={() => setStatusFilter('cancelled')}
              />
            </section>

            {/* Main Table Section */}
            <DashboardMainTable
              title="บันทึกข้อมูลต้นทุนสินค้ารับ"
              icon={TbFileDescription}
              headerActions={
                <>
                  <InquiryButton
                    title="สอบถามเอกสารต้นทุน"
                    columns={[{ key: 'cost_code', label: 'เลขที่เอกสาร' }, { key: 'receive_ref_no', label: 'เลขที่ใบรับ' }, { key: 'creditor_name', label: 'ผู้จำหน่าย' }]}
                    data={items} onSelect={handleEdit}
                  />
                  <div className="w-px h-8 bg-gray-800"></div>
                  <SearchBar value={searchTerm} onChange={setSearchTerm} placeholder="ค้นหาบันทึกต้นทุน..." />
                </>
              }
              data={paginatedItems}
              onRowClick={handleEdit}
              columns={[
                {
                  header: 'เลขที่รับ',
                  key: 'receive_ref_no',
                  width: '12%',
                  render: (item: StockCostItem) => <span className={`text-sm font-bold whitespace-nowrap ${item.status === 'cancelled' ? 'text-gray-400' : 'text-orange-600'} tracking-tight`}>{item.receive_ref_no}</span>
                },
                {
                  header: 'ใบกำกับ',
                  key: 'tax_invoice_no',
                  width: '12%',
                  render: (item: StockCostItem) => <span className="text-sm font-semibold text-gray-950 whitespace-nowrap">{item.tax_invoice_no || '-'}</span>
                },
                {
                  header: 'วันที่รับ',
                  key: 'record_date',
                  width: '12%',
                  render: (item: StockCostItem) => <span className="text-sm font-semibold text-gray-950 tabular-nums whitespace-nowrap">{formatDate(item.record_date)}</span>
                },
                { header: 'สาขา', key: 'branch_id', width: '12%', render: (item: StockCostItem) => <span className="text-sm font-semibold text-gray-950">{branches.find(b => b.id === item.branch_id)?.branch_name || '-'}</span> },
                {
                  header: 'เจ้าหนี้',
                  width: '20%',
                  render: (item: StockCostItem) => <span className="text-sm font-bold text-gray-950 uppercase truncate max-w-[300px]" title={item.creditor_name}>{item.creditor_name}</span>
                },
                {
                  header: 'เลขที่ใบส่ง',
                  key: 'delivery_no',
                  width: '12%',
                  render: (item: StockCostItem) => <span className="text-sm font-semibold text-gray-600 whitespace-nowrap">{item.delivery_no || '-'}</span>
                },
                {
                  header: 'จำนวนคัน',
                  align: 'center',
                  width: '8%',
                  render: (item: StockCostItem) => <span className="bg-gray-50 text-gray-700 px-3 py-1.5 rounded-lg text-sm font-bold border border-gray-200 shadow-sm whitespace-nowrap">{(item.vehicles || []).length} คัน</span>
                },
                { header: 'สถานะ', align: 'center', width: '10%', render: (item: StockCostItem) => statusBadge(item.status) },
                {
                  header: 'เครื่องมือ',
                  align: 'right',
                  width: '10%',
                  render: (item: StockCostItem) => {
                    const isCancelled = item.status === 'cancelled';
                    return (
                      <div className="flex justify-end gap-2 transition-all">
                        <button onClick={(e) => { e.stopPropagation(); handleEdit(item); }} className="w-10 h-10 rounded-xl flex items-center justify-center bg-white border-2 border-gray-100 text-blue-600 hover:border-blue-500 hover:bg-blue-50 hover:shadow-lg transition-all group/btn"><FaPencil className="w-4 h-4 group-hover/btn:scale-110 transition-transform" /></button>
                        {!isCancelled && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              Alert.confirm('ยกเลิกรายการ?', 'คุณต้องการยกเลิกบันทึกต้นทุนนี้ใช่หรือไม่?').then((result) => {
                                if (result.isConfirmed) requestCancel(item.id, 'User Cancelled');
                              });
                            }}
                            className="w-10 h-10 rounded-xl flex items-center justify-center bg-white border-2 border-gray-100 text-red-500 hover:border-red-500 hover:bg-red-50 hover:shadow-lg transition-all group/btn"
                          >
                            <FaTrash className="w-4 h-4 group-hover/btn:scale-110 transition-transform" />
                          </button>
                        )}
                      </div>
                    );
                  }
                }
              ]}
              pagination={{
                currentPage,
                totalItems,
                pageSize,
                onPageChange: setCurrentPage,
                onPageSizeChange: setPageSize
              }}
            />
          </div>
        );
    }
  };

  return (
    <div className="space-y-6 relative min-h-0 bg-white">
      {renderContent()}

      <CostLookupModals
        branchModalOpen={modals.branch} onCloseBranch={() => setModalOpen('branch', false)}
        activeBranches={branches.filter(b => b.is_active)} onSelectBranch={(b: any) => { setFormData(p => ({ ...p, branch_id: Number(b.branch_id) })); setModalOpen('branch', false); }}
        employeeModalOpen={modals.employee} onCloseEmployee={() => setModalOpen('employee', false)}
        mockEmployees={mockEmployees} onSelectEmployee={(row: any) => { setFormData(p => ({ ...p, receiver_id: row.emp_code })); setModalOpen('employee', false); }}
        creditorModalOpen={modals.creditor} onCloseCreditor={() => setModalOpen('creditor', false)}
        creditorOptions={creditorOptions} onSelectCreditor={(row: any) => { setFormData(p => ({ ...p, creditor_name: String(row.creditor_name ?? ''), supplier_id: String(row.creditor_code ?? '') })); setModalOpen('creditor', false); }}
        receiveModalOpen={modals.receive} onCloseReceive={() => setModalOpen('receive', false)}
        receiveItems={receiveItems} onSelectReceive={(row: any) => { handleLookupReceive(row.receive_id); setModalOpen('receive', false); }}
      />
      <ScrollToTop />
      <ActionSpeedDial 
        actions={['receipt']}
        onAction={(action) => {
          if (action === 'receipt') {
            Alert.info('กำลังเตรียมใบรับสินค้า...', 'ระบบกำลังประมวลผลเอกสารเพื่อดาวน์โหลด');
          }
        }} 
      />
    </div>
  );
};

export default StockCostPage;
