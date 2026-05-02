import { useState, useMemo, useEffect } from 'react';
import { Alert } from '@/utils/sweetalert';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { FaPlus, FaFloppyDisk, FaArrowLeft, FaMagnifyingGlass } from 'react-icons/fa6';
import { TbCurrencyBaht, TbReceiptTax, TbFileDescription, TbUserCircle, TbCalendarSearch } from 'react-icons/tb';
import {
  SearchBar,
  InquiryButton,
  PageHeader,
  ScrollToTop
} from '../../components';
import CostMainTable from '../components/CostMainTable';
import CostInformationForm from '../components/CostInformationForm';
import CostVehicleForm from '../components/CostVehicleForm';
import CostLookupModals from '../components/CostLookupModals';
import PurchaseTaxReportSetup from '../components/PurchaseTaxReportSetup';
import PurchaseTaxReportView from '../components/PurchaseTaxReportView';
import { useStockCostForm } from '../hooks/useStockCostForm';
import type { PurchaseTaxReportFilter } from '../types';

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
  const account = auth?.account;
  const userName = (account as any)?.display_name || (account as any)?.username || 'User';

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
  const [statusFilter, setStatusFilter] = useState<'all' | 'recorded' | 'pending'>('all');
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

  const formatMetaDate = (dateStr?: string) => {
    if (!dateStr) return '-';
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return dateStr;
    const datePart = d.toLocaleDateString('th-TH', { day: '2-digit', month: '2-digit', year: 'numeric' });
    const timePart = d.toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit', hour12: false });
    return `${datePart} ${timePart}`;
  };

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
              {/* Header Bar (Standardized Idea) */}
              <div className="sticky top-0 z-50 backdrop-blur-md bg-white/95 px-8 py-4 border-b border-gray-100 flex items-center justify-between gap-4 shrink-0 relative">
                <div className="flex-1 flex items-center gap-3">
                  <div className="flex items-center gap-2 pr-4 border-r border-gray-100">
                    <button
                      onClick={() => { resetForm(); setIsFormOpen(false); }}
                      className="p-2.5 bg-gray-100 hover:bg-gray-200 text-gray-600 rounded-xl transition-all "
                    >
                      <FaArrowLeft size={16} />
                    </button>
                    <PageHeader
                      icon={TbCurrencyBaht}
                      title="บันทึกต้นทุนมอเตอร์ไซค์"
                      breadcrumbs={[{ label: 'Stock' }, { label: 'Cost' }, { label: 'Form', active: true }]}
                    />
                  </div>

                  <button
                    type="button"
                    onClick={() => handleNew(false)}
                    className="px-5 py-2 border-2 border-orange-200 rounded-xl bg-orange-50 hover:bg-orange-100 text-sm font-bold text-orange-600 flex items-center gap-2 transition-all  shadow-sm"
                  >
                    <div className="w-5 h-5 rounded-md bg-orange-200 flex items-center justify-center font-bold text-[10px] text-orange-700 shadow-sm">+</div> เริ่มรายการใหม่
                  </button>

                  <InquiryButton
                    title="สอบถามเอกสารต้นทุน"
                    columns={[
                      { key: 'cost_code', label: 'เลขที่ต้นทุน' },
                      { key: 'receive_ref_no', label: 'เลขใบรับ' },
                      { key: 'creditor_name', label: 'ผู้จำหน่าย' },
                    ]}
                    data={items}
                    onSelect={handleEdit}
                    customTrigger={(onClick) => (
                      <button type="button" onClick={onClick} className="px-5 py-2 border-2 border-gray-200 rounded-xl bg-white hover:bg-gray-50 text-sm font-bold text-gray-700 flex items-center gap-2 transition-all  shadow-sm">
                        <div className="w-5 h-5 rounded-md bg-gray-100 flex items-center justify-center font-bold text-[10px] text-gray-500 shadow-sm">?</div> สอบถาม
                      </button>
                    )}
                  />
                </div>

                <div className="hidden xl:flex items-center gap-6 shrink-0 mx-4 px-6 py-2 bg-gray-50/30 rounded-2xl border border-gray-100/50 shadow-inner">
                  <div className="flex items-center gap-3 group/meta">
                    <div className="p-1.5 bg-white rounded-lg border border-gray-100 text-gray-400 group-hover/meta:text-orange-500 transition-colors shadow-sm">
                      <TbUserCircle size={18} />
                    </div>
                    <div className="flex flex-col">
                      <span className="text-[10px] font-bold text-gray-300 uppercase tracking-widest leading-none mb-0.5">ผู้บันทึก</span>
                      <span className="text-[12px] font-bold text-gray-700">{formData.created_by || userName || '-'}</span>
                    </div>
                  </div>

                  <div className="w-px h-6 bg-gray-200/50"></div>

                  <div className="flex items-center gap-3 group/meta">
                    <div className="p-1.5 bg-white rounded-lg border border-gray-100 text-gray-400 group-hover/meta:text-orange-500 transition-colors shadow-sm">
                      <TbCalendarSearch size={18} />
                    </div>
                    <div className="flex flex-col">
                      <span className="text-[10px] font-bold text-gray-300 uppercase tracking-widest leading-none mb-0.5">วันที่บันทึก</span>
                      <span className="text-[12px] font-bold text-gray-700">{formatMetaDate(formData.created_date) || '-'}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <div className="hidden lg:flex flex-col items-end mr-4">
                    <span className="text-[9px] font-bold text-gray-300 uppercase tracking-widest leading-none mb-0.5">Cost ID</span>
                    <span className="text-[14px] font-bold text-gray-900 tracking-tight">{formData.cost_code || '--'}</span>
                  </div>

                  <div className="w-px h-6 bg-gray-200 mx-2"></div>
                  <button type="button" onClick={handleSave} className="px-8 py-2.5 bg-orange-500 hover:bg-orange-600 text-white rounded-xl text-sm font-bold flex items-center gap-2 transition-all  shadow-lg shadow-orange-200/50">
                    <FaFloppyDisk className="w-4 h-4" /> บันทึกข้อมูล
                  </button>
                  <button type="button" onClick={() => setIsFormOpen(false)} className="px-6 py-2.5 border border-gray-200 rounded-xl hover:bg-gray-100 text-sm font-bold text-gray-600 transition-all  bg-white">
                    ออก
                  </button>
                </div>
              </div>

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
                  <span className="px-3 py-1 bg-orange-50 border border-orange-100 rounded-lg text-[10px] font-bold text-orange-600 uppercase tracking-widest italic font-mono">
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
                      handleLookupReceive={handleLookupReceive}
                      setBranchModalOpen={() => setModalOpen('branch', true)}
                      setEmployeeModalOpen={() => setModalOpen('employee', true)}
                      setCreditorModalOpen={() => setModalOpen('creditor', true)}
                      dueDate={dueDate as string}
                      editingId={editingId}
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
                  <FaArrowLeft size={16} />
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
            {/* 🧾 Dashboard Header Container - McLaren Style */}
            <section className="bg-white rounded-2xl border border-gray-200 shadow-sm p-8 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-64 h-64 bg-orange-50 rounded-full blur-3xl opacity-40 -translate-y-1/2 translate-x-1/2" />

              <div className="relative z-10">
                <div className="flex items-center gap-4 mb-8">
                  <div className="p-3 bg-orange-50 rounded-xl border border-orange-100 text-orange-500 shadow-sm">
                    <TbCurrencyBaht size={32} />
                  </div>
                  <div>
                    <h1 className="text-2xl font-bold text-gray-900 tracking-tight">ระบบบันทึกต้นทุนและจัดการพอร์ตภาษีซื้อ</h1>
                    <p className="mt-0.5 text-sm font-medium text-gray-400">Motorcycle Cost Management / Purchase Tax Ledger</p>
                  </div>
                </div>
                <h3 className="text-[11px] font-bold text-gray-400 uppercase tracking-widest mb-4 px-1">รายการบันทึกด่วน (Quick Actions)</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
                  {/* Card 1: บันทึกต้นทุนใหม่ */}
                  <button onClick={() => handleNew(true)} className="text-left rounded-xl border border-orange-100 bg-gradient-to-br from-orange-50 to-white px-6 py-6 hover:border-orange-300 hover:shadow-md transition-all  group shadow-sm">
                    <div className="flex items-center gap-3 mb-3">
                      <div className="p-2.5 bg-orange-100 text-orange-700 rounded-lg group-hover:bg-orange-500 group-hover:text-white transition-colors shadow-inner border border-orange-200 group-hover:border-orange-600"><FaPlus size={18} /></div>
                      <p className="font-bold text-gray-800 text-[15px] group-hover:text-orange-700 transition-colors">บันทึกต้นทุนใหม่</p>
                    </div>
                    <p className="text-[12px] font-medium text-gray-400 leading-relaxed group-hover:text-gray-500 transition-colors">ลงรายละเอียดราคาทุนรายคัน อ้างอิงจากใบรับสินค้า</p>
                  </button>
                </div>
              </div>
            </section>

            {/* Summary Row - Standard V4 Badge Style */}
            <section className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
              {[
                { label: 'ยอดเงินทุนสะสม (ล้าน)', value: (items.reduce((s, i) => s + (i.status === 'recorded' ? (Number(i.total_amount_inc_tax) || 0) : 0), 0) / 1000000).toFixed(2), unit: 'M', color: 'orange', status: 'all', bg: 'bg-orange-50' },
                { label: 'เอกสารค้างบันทึก', value: items.filter(i => i.status === 'pending').length, unit: 'บิล', color: 'amber', status: 'pending', bg: 'bg-amber-50' },
                { label: 'บันทึกสำเร็จวันนี้', value: items.filter(i => i.status === 'recorded').length, unit: 'บิล', color: 'emerald', status: 'recorded', bg: 'bg-emerald-50' },
                { label: 'ยกเลิกรายการ', value: items.filter(i => i.status === 'cancelled').length, unit: 'บิล', color: 'gray', status: 'cancelled', bg: 'bg-gray-50' },
              ].map((card, i) => (
                <button
                  key={i}
                  onClick={() => setStatusFilter(card.status as any)}
                  className={`bg-white rounded-3xl shadow-sm border p-8 flex flex-col justify-center items-center text-center relative overflow-hidden transition-all hover:shadow-xl hover:shadow-gray-200/40 group ${statusFilter === card.status ? `border-orange-300 ring-4 ring-orange-500/10` : `border-gray-100`}`}
                >
                  <div className={`absolute top-0 right-0 w-20 h-20 ${card.bg} rounded-full blur-[40px] opacity-40 -translate-y-1/2 translate-x-1/2 transition-all`} />
                  <p className="text-[11px] font-bold text-gray-400 uppercase tracking-widest relative z-10">{card.label}</p>
                  <p className={`text-3xl font-bold mt-2 tabular-nums relative z-10 tracking-tight ${card.color === 'orange' ? 'text-orange-600' : card.color === 'gray' ? 'text-gray-700' : `text-${card.color}-600`}`}>
                    {card.value}
                    <span className="text-base font-bold text-gray-200 italic ml-1">{card.unit}</span>
                  </p>
                </button>
              ))}
            </section>

            {/* Main Table Section */}
            <section className="bg-white rounded-3xl border border-gray-100 overflow-hidden shadow-sm">
              <div className="bg-gray-950 px-8 py-5 flex flex-col md:flex-row md:items-center justify-between gap-6 border-b-2 border-orange-500">
                <div className="flex items-center gap-4">
                  <div className="p-2.5 bg-gray-900 border border-gray-800 rounded-xl text-orange-500 shadow-inner">
                    <TbFileDescription size={24} />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-white tracking-tight">บันทึกข้อมูลต้นทุนสินค้ารับ (Cost Logs)</h3>
                    <p className="text-[11px] font-medium text-gray-400 mt-0.5 uppercase tracking-widest">ประวัติรายการต้นทุนรายคันและเลขที่อ้างอิงใบกำกับภาษี</p>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <InquiryButton
                    title="สอบถามเอกสารต้นทุน"
                    columns={[{ key: 'cost_code', label: 'เลขที่เอกสาร' }, { key: 'receive_ref_no', label: 'เลขที่ใบรับ' }, { key: 'creditor_name', label: 'ผู้จำหน่าย' }]}
                    data={items} onSelect={handleEdit}
                    customTrigger={(onClick) => (
                      <button onClick={onClick} className="px-5 py-2 border-2 border-gray-700 rounded-xl bg-gray-900 hover:bg-gray-800 text-sm font-bold text-white flex items-center gap-2 transition-all  shadow-lg shadow-black/20">
                        <FaMagnifyingGlass size={16} /> สอบถาม
                      </button>
                    )}
                  />
                  <div className="w-px h-8 bg-gray-800"></div>
                  <SearchBar value={searchTerm} onChange={setSearchTerm} placeholder="ค้นหาบันทึกต้นทุน..." />
                </div>
              </div>
              <div className="p-8 bg-white">

              <CostMainTable
                items={filteredItems} paginatedItems={paginatedItems} onEdit={handleEdit} onDelete={handleDelete}
                onCancelRequest={requestCancel} statusBadge={statusBadge}
                currentPage={currentPage} totalItems={totalItems} pageSize={pageSize}
                onPageChange={setCurrentPage} onPageSizeChange={setPageSize}
              />
              </div>
            </section>
          </div>
        );
    }
  };

  return (
    <div className="space-y-6 relative min-h-0 bg-white">
      {renderContent()}

      <CostLookupModals
        branchModalOpen={modals.branch} onCloseBranch={() => setModalOpen('branch', false)}
        activeBranches={branches.filter(b => b.is_active)} onSelectBranch={(b: any) => { setFormData(p => ({ ...p, branch_id: Number(b.id) })); setModalOpen('branch', false); }}
        employeeModalOpen={modals.employee} onCloseEmployee={() => setModalOpen('employee', false)}
        mockEmployees={mockEmployees} onSelectEmployee={(row: any) => { setFormData(p => ({ ...p, receiver_id: row.emp_code })); setModalOpen('employee', false); }}
        creditorModalOpen={modals.creditor} onCloseCreditor={() => setModalOpen('creditor', false)}
        creditorOptions={creditorOptions} onSelectCreditor={(row: any) => { setFormData(p => ({ ...p, creditor_name: String(row.creditor_name ?? ''), supplier_id: String(row.creditor_code ?? '') })); setModalOpen('creditor', false); }}
      />
      <ScrollToTop />
    </div>
  );
};

export default StockCostPage;
